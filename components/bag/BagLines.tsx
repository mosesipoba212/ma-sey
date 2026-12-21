"use client";

import Image from "next/image";
import Link from "next/link";
import { useBag, MAX_QTY, type BagLine } from "@/lib/bag";
import { getProduct, colourLabel } from "@/data/products";
import { Price } from "@/components/ui/Price";
import { Glyph } from "@/components/ui/Glyph";

export function BagLines({ lines, onNavigate }: { lines: BagLine[]; onNavigate?: () => void }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {lines.map((l) => (
        <BagLineRow key={`${l.slug}-${l.size}`} line={l} onNavigate={onNavigate} />
      ))}
    </ul>
  );
}

function BagLineRow({ line, onNavigate }: { line: BagLine; onNavigate?: () => void }) {
  const setQty = useBag((s) => s.setQty);
  const remove = useBag((s) => s.remove);
  const p = getProduct(line.slug);
  if (!p) return null;
  const label = `${p.name}, ${colourLabel(p.colour)}, size ${line.size}`;

  return (
    <li className="grid grid-cols-[88px_1fr] gap-4 py-5">
      <Link href={`/shop/${p.slug}`} onClick={onNavigate} className="relative block aspect-[3/4] bg-ice" tabIndex={-1} aria-hidden="true">
        <Image src={p.images[0].src} alt="" fill sizes="88px" className="object-cover" quality={70} />
      </Link>
      <div className="flex min-w-0 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={`/shop/${p.slug}`} onClick={onNavigate} className="link-line">{p.name}</Link>
            <p className="caps mt-1 text-mute">{colourLabel(p.colour)} · {line.size}</p>
          </div>
          <Price pence={p.pricePence == null ? null : p.pricePence * line.qty} />
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div className="flex items-center border border-line" role="group" aria-label={`Quantity for ${label}`}>
            <button type="button" className="grid size-11 place-items-center disabled:text-line-strong" onClick={() => setQty(p.slug, line.size, line.qty - 1)} aria-label={line.qty === 1 ? `Remove ${label}` : `Decrease quantity of ${label}`}>
              <Glyph name="minus" size={12} />
            </button>
            <output className="tnum w-6 text-center" aria-live="polite" aria-label="Quantity">{line.qty}</output>
            <button type="button" className="grid size-11 place-items-center disabled:text-line-strong" onClick={() => setQty(p.slug, line.size, line.qty + 1)} disabled={line.qty >= MAX_QTY} aria-label={`Increase quantity of ${label}`}>
              <Glyph name="plus" size={12} />
            </button>
          </div>
          <button type="button" className="caps link-line py-3 text-mute hover:text-ink" onClick={() => remove(p.slug, line.size)} aria-label={`Remove ${label}`}>
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
