import { NextResponse } from "next/server";
import { createOrder } from "@/lib/orders";
import { MAX_QUANTITY } from "@/lib/product";
import { product } from "@/lib/product";

interface OrderRequest {
  productId?: unknown;
  quantity?: unknown;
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
  return NextResponse.json({ id: order.id }, { status: 201 });
}
