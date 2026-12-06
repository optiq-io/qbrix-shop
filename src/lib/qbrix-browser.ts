import { Qbrix } from "@optiqio/qbrix";
import { METRICS } from "@/lib/metrics";

// a key in a page reaches only select, outcome and track; orders are still credited on the server
const apiKey = process.env.NEXT_PUBLIC_QBRIX_API_KEY;
const baseUrl = process.env.NEXT_PUBLIC_QBRIX_BASE_URL;

let client: Qbrix | null | undefined;

function qbrix(): Qbrix | null {
  // decisions come from the server and are passed in, so nothing is kept on the device
  client ??= apiKey && baseUrl ? new Qbrix({ apiKey, baseUrl, storage: "none" }) : null;
  return client;
}

/** credits the decisions the product page was served; never throws */
export function trackAddToCart(decisions: string | null): void {
  const client = qbrix();
  if (!client || !decisions) return;
  // queued and sent together within a second, or at once when the page goes away
  client.track(METRICS.addToCart, 1, { decisions }).catch((error: unknown) => {
    console.error("qbrix track add_to_cart failed", error);
  });
}
