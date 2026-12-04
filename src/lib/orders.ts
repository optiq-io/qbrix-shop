import { product } from "@/lib/product";

export interface Order {
  id: string;
  quantity: number;
  totalCents: number;
  createdAt: string;
}

// orders live in memory and are gone on restart, which is enough for a demo
const store = globalThis as typeof globalThis & { orders?: Map<string, Order> };
const orders = (store.orders ??= new Map<string, Order>());

export function createOrder(quantity: number): Order {
  const order: Order = {
    id: crypto.randomUUID(),
    quantity,
    totalCents: quantity * product.priceCents,
    createdAt: new Date().toISOString(),
  };
  orders.set(order.id, order);
  return order;
}

export function findOrder(id: string): Order | undefined {
  return orders.get(id);
}
