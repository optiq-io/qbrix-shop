"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/lib/cart";
import { trackAddToCart } from "@/lib/qbrix-browser";

export function AddToCart({ decisions }: { decisions: string | null }) {
  const [added, setAdded] = useState(false);

  function handleClick() {
    addToCart();
    setAdded(true);
    trackAddToCart(decisions);
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button
        type="button"
        data-testid="add-to-cart"
        onClick={handleClick}
        className="rounded-full bg-stone-900 px-6 py-3 font-medium text-white hover:bg-stone-700"
      >
        Add to cart
      </button>
      {added && (
        <p role="status" data-testid="added">
          Added.{" "}
          <Link href="/cart" className="underline">
            View cart
          </Link>
        </p>
      )}
    </div>
  );
}
