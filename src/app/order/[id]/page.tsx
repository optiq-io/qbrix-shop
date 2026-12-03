import { notFound } from "next/navigation";
import { findOrder } from "@/lib/orders";
import { formatPrice } from "@/lib/product";
import { product } from "@/lib/product";

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = findOrder(id);
  if (!order) notFound();

  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-semibold tracking-tight">Order confirmed</h1>
      <p>
        {product.name} × {order.quantity}, {formatPrice(order.totalCents)}.
      </p>
      <p className="text-sm text-stone-500">Order {order.id}</p>
    </section>
  );
}
