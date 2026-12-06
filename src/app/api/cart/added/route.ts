import { NextResponse } from "next/server";
import { after } from "next/server";
import { converted } from "@/lib/qbrix";

/** the product page's add to cart: credits the headline the visitor saw (qbrix:product-headline) */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { requestId?: unknown } | null;
  const requestId = body?.requestId;
  if (typeof requestId !== "string" || requestId.length === 0 || requestId.length > 512) {
    return NextResponse.json({ error: "invalid request id" }, { status: 400 });
  }

  // a conversion counts once, so a second add to cart changes nothing
  after(() => converted(requestId));
  return new NextResponse(null, { status: 204 });
}
