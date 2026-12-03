import { setTimeout as sleep } from "node:timers/promises";
import { chromium } from "playwright";
import type { Browser } from "playwright";
import { parseOptions } from "./options";
import { USAGE } from "./options";
import type { Options } from "./options";
import { Tally } from "./tally";
import type { Visit } from "./tally";
import { visit } from "./visitor";

const PROGRESS_MS = 30_000;

async function run(options: Options): Promise<number> {
  const reachable = await fetch(options.url).then(
    (response) => response.ok,
    () => false,
  );
  if (!reachable) {
    console.error(`no shop at ${options.url}: start it with "pnpm build && pnpm start"`);
    return 1;
  }

  const stop = new AbortController();
  process.on("SIGINT", () => {
    if (stop.signal.aborted) process.exit(130);
    console.log("\nstopping: waiting for visitors in the shop (ctrl-c again to quit now)");
    stop.abort();
  });

  const launch = () => chromium.launch({ handleSIGINT: false });
  let browser: Promise<Browser> = launch();
  const connected = async () => {
    const current = browser;
    const running = await current.catch(() => null);
    // only the first visitor to find it gone launches the next one
    if (!running?.isConnected() && browser === current) browser = launch();
    return browser;
  };

  const tally = new Tally();
  const inShop = new Set<Promise<void>>();
  let started = 0;
  let finished = 0;
  let failed = 0;
  const progress = setInterval(() => {
    console.log(`${finished}/${options.visitors} visitors, ${inShop.size} in the shop, ${failed} failed`);
  }, PROGRESS_MS);

  const startedAt = Date.now();
  while (started < options.visitors && !stop.signal.aborted) {
    const wait = startedAt + (started * 1000) / options.perSecond - Date.now();
    if (wait > 0) await sleep(wait, undefined, { signal: stop.signal }).catch(() => {});
    while (inShop.size >= options.concurrency) await Promise.race(inShop);
    if (stop.signal.aborted) break;

    const index = started++;
    const seen: Visit = { added: false, ordered: false };
    const visiting: Promise<void> = connected()
      .then((running) => visit(running, options, index, seen))
      .catch((error: unknown) => {
        failed += 1;
        const reason = error instanceof Error ? error.message.split("\n")[0] : String(error);
        console.error(`visitor ${index + 1} failed: ${reason}`);
      })
      .finally(() => {
        // what a failed visitor saw and did before failing still reached the shop
        tally.record(seen);
        finished += 1;
        inShop.delete(visiting);
      });
    inShop.add(visiting);
  }

  await Promise.all(inShop);
  clearInterval(progress);
  await (await browser).close();

  const minutes = (Date.now() - startedAt) / 60_000;
  console.log(`\n${finished} visitors in ${minutes.toFixed(1)} minutes, ${failed} failed\n`);
  console.log(tally.report(options));
  return failed === finished && finished > 0 ? 1 : 0;
}

let options: Options | null;
try {
  options = parseOptions(process.argv.slice(2));
} catch (error) {
  console.error(`${(error as Error).message}\n\n${USAGE}`);
  process.exit(2);
}

if (options) process.exitCode = await run(options);
else console.log(USAGE);
