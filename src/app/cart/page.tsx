import { Cart } from "@/components/cart";
import { LOOPS } from "@/lib/qbrix";
import { choose } from "@/lib/qbrix";

export default async function CartPage() {
  const { config, requestId } = await choose(LOOPS.checkoutLabel);

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Your cart</h1>
      <Cart checkoutLabel={config.label} requestId={requestId} />
    </section>
  );
}
