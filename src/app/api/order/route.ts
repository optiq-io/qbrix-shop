import { NextResponse } from "next/server";
import { after } from "next/server";
import { createOrder } from "@/lib/orders";
import { MAX_QUANTITY } from "@/lib/product";
import { product } from "@/lib/product";
import { converted } from "@/lib/qbrix";

interface OrderRequest {
  productId?: unknown;
  quantity?: unknown;
  /** the checkout-label decision the visitor saw, when there was one */
  requestId?: unknown;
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

  // credits the checkout label the visitor saw (qbrix:checkout-label); the order id keeps it once
  const requestId = body.requestId;
  if (typeof requestId === "string" && requestId.length > 0 && requestId.length <= 512) {
    after(() => converted(requestId, `order-${order.id}`));
  }
  return NextResponse.json({ id: order.id }, { status: 201 });
}
