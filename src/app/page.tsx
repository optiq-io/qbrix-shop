import { AddToCart } from "@/components/add-to-cart";
import { formatPrice } from "@/lib/product";
import { product } from "@/lib/product";

export default function ProductPage() {
  return (
    <article className="space-y-6">
      <h1 className="text-4xl font-semibold tracking-tight">Better coffee, one cup at a time</h1>
      <p className="text-lg text-stone-600">{product.description}</p>
      <p className="text-2xl">{formatPrice(product.priceCents)}</p>
      <AddToCart />
    </article>
  );
}
