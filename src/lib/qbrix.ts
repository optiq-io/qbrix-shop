import "server-only";
import { cookies } from "next/headers";
import { Qbrix } from "@optiqio/qbrix";
import { VISITOR_COOKIE } from "@/lib/visitor";

/** the loops this shop asks, each with the option it shows when qbrix can't answer */
export const LOOPS = {
  productHeadline: {
    key: "product-headline",
    offline: { key: "current", config: { headline: "Better coffee, one cup at a time" } },
  },
  checkoutLabel: {
    key: "checkout-label",
    offline: { key: "current", config: { label: "Checkout" } },
  },
} as const;

type Loop = (typeof LOOPS)[keyof typeof LOOPS];

// select sits on the page's request path: answer quickly or fall back
const TIMEOUT_MS = 300;

// no key means no qbrix, as in CI or a fresh checkout: every loop shows its offline option
const qbrix = process.env.QBRIX_API_KEY ? new Qbrix({ timeout: TIMEOUT_MS }) : null;

export interface Choice<Config> {
  config: Config;
  /** null when the decision can't learn, such as a fallback */
  requestId: string | null;
}

/** asks a loop what this visitor sees; never throws */
export async function choose<L extends Loop>(loop: L): Promise<Choice<L["offline"]["config"]>> {
  const offline = { config: loop.offline.config, requestId: null };
  // read first, always: it makes the page render per visitor, even when built without a key
  const unit = (await cookies()).get(VISITOR_COOKIE)?.value;
  if (!qbrix || !unit) return offline;

  try {
    const decision = await qbrix.select(loop.key, { unit }, { offline: { ...loop.offline } });
    const config = { ...loop.offline.config, ...decision.option?.config } as L["offline"]["config"];
    return { config, requestId: decision.requestId };
  } catch (error) {
    console.error(`qbrix select ${loop.key} failed`, error);
    return offline;
  }
}

/** tells qbrix a decision converted; never throws */
export async function converted(requestId: string, id?: string): Promise<void> {
  if (!qbrix) return;
  try {
    await qbrix.outcome(requestId, 1, { id });
  } catch (error) {
    console.error("qbrix outcome failed", error);
  }
}
