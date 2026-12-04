import { Cart } from "@/components/cart";

export default function CartPage() {
  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight">Your cart</h1>
      <Cart />
    </section>
  );
}
