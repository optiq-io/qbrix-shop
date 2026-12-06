import { AddToCart } from "@/components/add-to-cart";
import { formatPrice } from "@/lib/product";
import { product } from "@/lib/product";
import { LOOPS } from "@/lib/qbrix";
import { choose } from "@/lib/qbrix";

export default async function ProductPage() {
  const { config, requestId } = await choose(LOOPS.productHeadline);

  return (
    <article className="space-y-6">
      <h1 className="text-4xl font-semibold tracking-tight">{config.headline}</h1>
      <p className="text-lg text-stone-600">{product.description}</p>
      <p className="text-2xl">{formatPrice(product.priceCents)}</p>
      <AddToCart requestId={requestId} />
    </article>
  );
}
