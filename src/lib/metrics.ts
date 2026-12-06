/** the qbrix metrics this shop sends, by the name qbrix knows them */
export const METRICS = {
  /** a visitor adds to cart; credits qbrix:product-headline, sent from the browser */
  addToCart: "add_to_cart",
  /** a visitor places an order; credits qbrix:checkout-label, sent from the order route */
  orderPlaced: "order_placed",
} as const;
