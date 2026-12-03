export const product = {
  id: "pour-over-set",
  name: "Pour-over set",
  description:
    "A stoneware dripper, a glass server and a pack of filters. Makes two cups, fits on any counter.",
  priceCents: 4800,
} as const;

export const MAX_QUANTITY = 99;

export function formatPrice(cents: number): string {
  return new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(cents / 100);
}
