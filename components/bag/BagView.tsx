"use client";

import Link from "next/link";
import { useBag, useBagHydrated, countOf } from "@/lib/bag";
import { BagLines } from "./BagLines";
import { BagSummary } from "./BagSummary";
import { CheckoutButton } from "./CheckoutButton";

export function BagView({ notice }: { notice?: string }) {
  const lines = useBag((s) => s.lines);
  const hydrated = useBagHydrated();
  const count = countOf(lines);

  return (
    <div className="gutter pt-12 pb-24 md:pt-20 md:pb-40">
      <h1 className="text-h1 leading-none tracking-[0.02em]">Bag</h1>
      {notice && <p role="status" className="caps mt-6 text-mute">{notice}</p>}

      {!hydrated ? (
        <div className="mt-12 h-40" aria-busy="true" />
      ) : count === 0 ? (
        <div className="mt-12 flex flex-col items-start gap-8 border-t border-line pt-12">
          <p className="text-lead">Your bag is empty.</p>
          <Link href="/shop" className="btn btn-secondary">Shop Collection 01</Link>
        </div>
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-20">
          <section aria-label="Items">
            <p className="caps tnum mb-4 text-mute">{count} {count === 1 ? "piece" : "pieces"}</p>
            <BagLines lines={lines} />
          </section>
          <aside aria-label="Summary" className="lg:pt-10">
            <div className="space-y-6 border-t border-ink pt-6 lg:sticky lg:top-[calc(var(--header-h)+32px)]">
              <BagSummary lines={lines} />
              <CheckoutButton />
              <p className="text-small text-mute">
                You will enter your delivery address and payment on the next step, a secure Stripe page.
              </p>
              <Link href="/shop" className="caps link-line">← Continue shopping</Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
