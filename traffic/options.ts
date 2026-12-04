import { parseArgs } from "node:util";

export interface Options {
  url: string;
  visitors: number;
  perSecond: number;
  concurrency: number;
  seed: string;
  addRate: number;
  orderRate: number;
}

export const USAGE = `usage: pnpm traffic [flags]

  --url <url>          the shop (http://localhost:3000)
  --visitors <n>       how many visitors in all (100)
  --rate <n/s|n/m>     how many arrive per second or minute (1/s)
  --concurrency <n>    most visitors in the shop at once (20)
  --seed <text>        decides every odd and every choice (shop)
  --add-rate <0..1>    base chance a visitor adds to cart (0.25)
  --order-rate <0..1>  base chance a visitor with a cart orders (0.4)
  --help               show this`;

const RATE = /^(\d+(?:\.\d+)?)\/(s|m)$/;

export function parseRate(value: string): number {
  const match = RATE.exec(value);
  const amount = match ? Number(match[1]) : 0;
  if (!match || amount <= 0) throw new Error(`--rate takes a form like 1/s or 30/m, not "${value}"`);
  return match[2] === "m" ? amount / 60 : amount;
}

function count(flag: string, value: string): number {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) {
    throw new Error(`--${flag} takes a whole number above 0, not "${value}"`);
  }
  return number;
}

function probability(flag: string, value: string): number {
  const number = Number(value);
  if (value.trim() === "" || !(number >= 0 && number <= 1)) {
    throw new Error(`--${flag} takes a number from 0 to 1, not "${value}"`);
  }
  return number;
}

/** null when help was asked for */
export function parseOptions(argv: string[]): Options | null {
  const { values } = parseArgs({
    // pnpm passes a bare "--" through to the script
    args: argv.filter((arg) => arg !== "--"),
    options: {
      url: { type: "string", default: "http://localhost:3000" },
      visitors: { type: "string", default: "100" },
      rate: { type: "string", default: "1/s" },
      concurrency: { type: "string", default: "20" },
      seed: { type: "string", default: "shop" },
      "add-rate": { type: "string", default: "0.25" },
      "order-rate": { type: "string", default: "0.4" },
      help: { type: "boolean", default: false },
    },
  });
  if (values.help) return null;

  return {
    url: new URL(values.url).origin,
    visitors: count("visitors", values.visitors),
    perSecond: parseRate(values.rate),
    concurrency: count("concurrency", values.concurrency),
    seed: values.seed,
    addRate: probability("add-rate", values["add-rate"]),
    orderRate: probability("order-rate", values["order-rate"]),
  };
}
