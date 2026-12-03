import type { Browser } from "playwright";
import type { Page } from "playwright";
import { draw } from "./odds";
import { rateFor } from "./odds";
import type { Options } from "./options";
import type { Visit } from "./tally";

const TIMEOUT_MS = 15_000;
const LINGER_MS = 300;

async function open(page: Page, url: string): Promise<void> {
  // waits for quiet, so copy that arrives after the first paint has settled
  const response = await page.goto(url, { waitUntil: "networkidle" });
  if (!response?.ok()) throw new Error(`${url} answered ${response?.status()}`);
}

async function read(page: Page, selector: string): Promise<string> {
  return (await page.locator(selector).first().innerText()).replace(/\s+/g, " ").trim();
}

/** one visitor in a browser context of its own, so nothing it stores is seen by another */
export async function visit(browser: Browser, options: Options, index: number, seen: Visit) {
  const context = await browser.newContext();
  try {
    context.setDefaultTimeout(TIMEOUT_MS);
    const page = await context.newPage();

    await open(page, `${options.url}/`);
    seen.headline = await read(page, "h1");
    const addRate = rateFor(options.seed, "add", seen.headline, options.addRate);

    if (draw(options.seed, index, "add") < addRate) {
      await page.getByTestId("add-to-cart").click();
      await page.getByTestId("added").waitFor();
      seen.added = true;

      await open(page, `${options.url}/cart`);
      seen.checkoutLabel = await read(page, '[data-testid="checkout"]');
      const orderRate = rateFor(options.seed, "order", seen.checkoutLabel, options.orderRate);

      if (draw(options.seed, index, "order") < orderRate) {
        await page.getByTestId("checkout").click();
        await page.waitForURL("**/order/**");
        seen.ordered = true;
      }
    }

    // leaving the page lets it send what it still holds before the context goes
    await page.goto("about:blank");
    await page.waitForTimeout(LINGER_MS);
  } finally {
    await context.close();
  }
}
