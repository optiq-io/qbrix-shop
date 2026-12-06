"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { emptyCart } from "@/lib/cart";
import { useCartQuantity } from "@/lib/cart";
import { formatPrice } from "@/lib/product";
import { product } from "@/lib/product";

interface CartProps {
  checkoutLabel: string;
  /** the decisions this visitor was served here, carried into the order so it credits them */
  decisions: string | null;
}

export function Cart({ checkoutLabel, decisions }: CartProps) {
  const router = useRouter();
  const quantity = useCartQuantity();
  const [placing, setPlacing] = useState(false);
  const [failed, setFailed] = useState(false);

  async function checkout() {
    setPlacing(true);
    setFailed(false);
    try {
      const response = await fetch("/api/order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity, decisions }),
      });
      if (!response.ok) throw new Error(`order failed with ${response.status}`);
      const { id } = (await response.json()) as { id: string };
      router.push(`/order/${id}`);
      emptyCart();
    } catch {
      setFailed(true);
      setPlacing(false);
    }
  }

  if (quantity === null) return null;

  if (quantity === 0) {
    // the order page is on its way
    if (placing) return null;
    return (
      <p>
        Your cart is empty.{" "}
        <Link href="/" className="underline">
          Back to the shop
        </Link>
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between border-y border-stone-200 py-4">
        <span>
          {product.name} × {quantity}
        </span>
        <span>{formatPrice(quantity * product.priceCents)}</span>
      </div>
      <button
        type="button"
        data-testid="checkout"
        onClick={checkout}
        disabled={placing}
        className="rounded-full bg-stone-900 px-6 py-3 font-medium text-white hover:bg-stone-700 disabled:opacity-50"
      >
        {checkoutLabel}
      </button>
      {failed && (
        <p role="alert" className="text-red-700">
          The order didn&apos;t go through. Try again.
        </p>
      )}
    </div>
  );
}
