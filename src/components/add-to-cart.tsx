"use client";

import Link from "next/link";
import { useState } from "react";
import { addToCart } from "@/lib/cart";

export function AddToCart({ requestId }: { requestId: string | null }) {
  const [added, setAdded] = useState(false);

  function handleClick() {
    addToCart();
    setAdded(true);
    if (requestId) {
      // credits the headline the visitor saw; keepalive lets it finish if they leave
      void fetch("/api/cart/added", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ requestId }),
        keepalive: true,
      }).catch(() => {});
    }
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
