"use client";

import type { BagLine } from "@/lib/bag";
import { getProduct, shipping } from "@/data/products";
import { formatPrice } from "@/lib/format";

/** Subtotal is null while any price in the bag is still a placeholder. */
export function subtotalOf(lines: BagLine[]): number | null {
  let sum = 0;
  for (const l of lines) {
    const p = getProduct(l.slug);
    if (!p || p.pricePence == null) return null;
    sum += p.pricePence * l.qty;
  }
  return sum;
}

export function BagSummary({ lines }: { lines: BagLine[] }) {
  const subtotal = subtotalOf(lines);
  const threshold = shipping.freeShippingThresholdPence;
  return (
    <dl className="space-y-3">
      <div className="flex justify-between">
        <dt className="caps">Subtotal</dt>
        <dd className={`tnum ${subtotal == null ? "text-mute" : ""}`}>{formatPrice(subtotal)}</dd>
      </div>
      <div className="flex justify-between text-small text-mute">
        <dt>Shipping</dt>
        <dd>Calculated at checkout</dd>
      </div>
      <p className="text-small text-mute">
        {threshold == null
          ? "Free UK shipping over £— (threshold TBC)."
          : subtotal != null && subtotal >= threshold
            ? "Your order ships free."
            : `Free UK shipping over ${formatPrice(threshold)}.`}
      </p>
    </dl>
  );
}
