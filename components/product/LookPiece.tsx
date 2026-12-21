"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { colourLabel, type Product } from "@/data/products";
import { useBag } from "@/lib/bag";
import { Price } from "@/components/ui/Price";

/** Compact piece row for "Shop this look": choose a size and add without leaving the look. */
export function LookPiece({ product: p }: { product: Product }) {
  const id = useId();
  const [size, setSize] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const add = useBag((s) => s.add);
  const openDrawer = useBag((s) => s.openDrawer);

  return (
    <li className="grid grid-cols-[96px_1fr] gap-5 border-b border-line py-6 sm:grid-cols-[120px_1fr]">
      <Link href={`/shop/${p.slug}`} className="relative block aspect-[3/4] bg-ice" tabIndex={-1} aria-hidden="true">
        <Image src={p.images[0].src} alt="" fill sizes="120px" quality={70} className="object-cover" />
      </Link>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <Link href={`/shop/${p.slug}`} className="link-line">{p.name}</Link>
            <p className="caps text-mute">{colourLabel(p.colour)}</p>
          </div>
          <Price pence={p.pricePence} />
        </div>
        <fieldset className="mt-4" aria-describedby={error ? `${id}-err` : undefined}>
          <legend className="sr-only">Size for {p.name}</legend>
          <div className="flex flex-wrap gap-1">
            {p.sizes.map((s) => (
              <label key={s.label} className="cursor-pointer">
                <input type="radio" name={`${id}-size`} value={s.label} checked={size === s.label} disabled={!s.available}
                  onChange={() => { setSize(s.label); setError(false); }} className="peer sr-only" />
                <span className="caps tnum grid h-11 min-w-11 place-items-center border border-line px-2 peer-checked:border-ink peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-disabled:line-through hover:border-line-strong">
                  {s.label.replace("UK ", "")}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <p id={`${id}-err`} role="alert" className="mt-1 min-h-5 text-small text-error">{error ? "Please choose a size." : ""}</p>
        <button
          type="button"
          className="btn btn-secondary mt-1 min-h-11 w-full sm:w-auto"
          onClick={() => {
            if (!size) return setError(true);
            add(p.slug, size);
            openDrawer();
          }}
        >
          Add to bag<span className="sr-only">: {p.name}</span>
        </button>
      </div>
    </li>
  );
}
