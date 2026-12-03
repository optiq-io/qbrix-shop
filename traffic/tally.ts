import { rateFor } from "./odds";
import type { Options } from "./options";

export interface Visit {
  headline?: string;
  added: boolean;
  checkoutLabel?: string;
  ordered: boolean;
}

interface Row {
  visits: number;
  carts: number;
  orders: number;
}

export class Tally {
  private readonly headlines = new Map<string, Row>();
  private readonly labels = new Map<string, Row>();

  record(visit: Visit): void {
    if (visit.headline !== undefined) {
      const row = rowFor(this.headlines, visit.headline);
      row.visits += 1;
      if (visit.added) row.carts += 1;
      if (visit.ordered) row.orders += 1;
    }
    if (visit.checkoutLabel !== undefined) {
      const row = rowFor(this.labels, visit.checkoutLabel);
      row.carts += 1;
      if (visit.ordered) row.orders += 1;
    }
  }

  report(options: Options): string {
    const headlines = [...this.headlines].map(([text, row]) => [
      text,
      percent(rateFor(options.seed, "add", text, options.addRate)),
      String(row.visits),
      String(row.carts),
      String(row.orders),
    ]);
    const labels = [...this.labels].map(([text, row]) => [
      text,
      percent(rateFor(options.seed, "order", text, options.orderRate)),
      String(row.carts),
      String(row.orders),
    ]);
    return [
      table(["headline", "add odds", "visits", "carts", "orders"], headlines),
      table(["checkout label", "order odds", "carts", "orders"], labels),
    ].join("\n\n");
  }
}

function rowFor(rows: Map<string, Row>, key: string): Row {
  let row = rows.get(key);
  if (!row) {
    row = { visits: 0, carts: 0, orders: 0 };
    rows.set(key, row);
  }
  return row;
}

function percent(rate: number): string {
  return `${(rate * 100).toFixed(1)}%`;
}

function table(head: string[], rows: string[][]): string {
  const all = [head, ...rows];
  const widths = head.map((_, column) => Math.max(...all.map((row) => row[column].length)));
  return all
    .map((row) =>
      row
        .map((cell, column) => (column === 0 ? cell.padEnd(widths[column]) : cell.padStart(widths[column])))
        .join("  "),
    )
    .join("\n");
}
