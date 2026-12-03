import { createHash } from "node:crypto";

/** a number in [0, 1) that depends only on its parts */
export function draw(...parts: (string | number)[]): number {
  const digest = createHash("sha256").update(JSON.stringify(parts)).digest();
  return digest.readUInt32BE(0) / 2 ** 32;
}

/** what a visitor who reads `text` does it with: between half and one and a half times `base` */
export function rateFor(seed: string, step: "add" | "order", text: string, base: number): number {
  return Math.min(1, base * (0.5 + draw(seed, step, text)));
}
