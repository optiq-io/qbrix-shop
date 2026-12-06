import { NextResponse } from "next/server";
import { after } from "next/server";
import { createOrder } from "@/lib/orders";
import { MAX_QUANTITY } from "@/lib/product";
import { product } from "@/lib/product";
import { trackOrder } from "@/lib/qbrix";

interface OrderRequest {
  productId?: unknown;
  quantity?: unknown;
  /** the decisions token the visitor carried from the cart, when there was one */
  decisions?: unknown;
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as OrderRequest | null;
  const quantity = body?.quantity;

  if (
    body?.productId !== product.id ||
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY
  ) {
    return NextResponse.json({ error: "invalid cart" }, { status: 400 });
  }

  const order = createOrder(quantity);

  // credits the decisions the visitor carried in, such as their checkout label (qbrix:checkout-label)
  const decisions = body.decisions;
  if (typeof decisions === "string" && decisions.length > 0 && decisions.length <= 2048) {
    after(() => trackOrder(decisions, order.id));
  }
  return NextResponse.json({ id: order.id }, { status: 201 });
}
