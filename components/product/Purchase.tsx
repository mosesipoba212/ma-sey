"use client";

import Link from "next/link";
import { useId, useState } from "react";
import type { Product } from "@/data/products";
import { useBag } from "@/lib/bag";
import { Dialog } from "@/components/ui/Dialog";
import { Glyph } from "@/components/ui/Glyph";

export function Purchase({ product: p, sizeGuide }: { product: Product; sizeGuide: React.ReactNode }) {
  const id = useId();
  const [size, setSize] = useState<string | null>(p.sizes.length === 1 ? p.sizes[0].label : null);
  const [error, setError] = useState(false);
  const [guide, setGuide] = useState(false);
  const add = useBag((s) => s.add);
  const openDrawer = useBag((s) => s.openDrawer);

  function onAdd() {
    if (!size) {
      setError(true);
      document.getElementById(`${id}-sizes`)?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus();
      return;
    }
    add(p.slug, size);
    openDrawer();
  }

  return (
    <div>
      <fieldset id={`${id}-sizes`} aria-describedby={error ? `${id}-err` : undefined}>
        <div className="mb-3 flex items-baseline justify-between">
          <legend className="caps float-left">Size {size && <span className="text-mute">· {size}</span>}</legend>
          <button type="button" className="caps link-line py-2 text-mute hover:text-ink" onClick={() => setGuide(true)} aria-haspopup="dialog">
            Size guide
          </button>
        </div>
        <div className="clear-both flex flex-wrap gap-1">
          {p.sizes.map((s) => (
            <label key={s.label} className={`relative ${s.available ? "cursor-pointer" : "cursor-not-allowed"}`}>
              <input
                type="radio"
                name={`${id}-size`}
                value={s.label}
                checked={size === s.label}
                disabled={!s.available}
                onChange={() => { setSize(s.label); setError(false); }}
                className="peer sr-only"
              />
              <span className="caps tnum grid h-12 min-w-14 place-items-center border border-line px-3 transition-colors duration-200 peer-checked:border-ink peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ink peer-disabled:text-line-strong peer-disabled:line-through hover:border-line-strong">
                {s.label.replace("UK ", "")}
              </span>
              {size === s.label && <span className="steel absolute -top-1 left-1/2 w-1.5 -translate-x-1/2" aria-hidden="true" />}
              {!s.available && <span className="sr-only"> (sold out)</span>}
            </label>
          ))}
        </div>
        {p.sizes[0]?.label.startsWith("UK") && <p className="caps-sm mt-3 text-mute">UK sizing · TBC</p>}
      </fieldset>
      <p id={`${id}-err`} role="alert" className="mt-2 min-h-5 text-small text-error">{error ? "Please choose a size." : ""}</p>

      <button type="button" className="btn btn-primary mt-3 w-full" onClick={onAdd}>
        Add to bag
      </button>
      <p className="mt-4 text-small text-mute">
        Free UK shipping threshold and delivery times TBC. <Link href="/shipping-returns" className="link-line text-ink">Shipping &amp; returns</Link>
      </p>

      <Dialog open={guide} onClose={() => setGuide(false)} labelledBy={`${id}-guide`} variant="modal">
        <div className="flex items-center justify-between border-b border-line px-6 py-3">
          <h2 id={`${id}-guide`} className="caps">Size guide</h2>
          <button type="button" onClick={() => setGuide(false)} className="caps -mr-2 flex min-h-11 items-center gap-2 px-2" autoFocus>
            Close <Glyph name="close" size={12} />
          </button>
        </div>
        <div className="max-h-[calc(100dvh-120px)] overflow-y-auto p-6">{sizeGuide}</div>
      </Dialog>
    </div>
  );
}
