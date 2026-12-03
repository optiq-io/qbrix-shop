"use client";

import { useSyncExternalStore } from "react";
import { MAX_QUANTITY } from "@/lib/product";

const KEY = "cart:quantity";
const CHANGED = "cart:changed";

function read(): number {
  const quantity = Number(window.localStorage.getItem(KEY));
  return Number.isInteger(quantity) && quantity > 0 ? Math.min(quantity, MAX_QUANTITY) : 0;
}

function write(quantity: number): void {
  window.localStorage.setItem(KEY, String(quantity));
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function addToCart(): void {
  write(Math.min(read() + 1, MAX_QUANTITY));
}

export function emptyCart(): void {
  write(0);
}

/** null until the browser has been read */
export function useCartQuantity(): number | null {
  return useSyncExternalStore<number | null>(subscribe, read, () => null);
}
