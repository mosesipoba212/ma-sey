"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useBag, useBagHydrated, countOf } from "@/lib/bag";
import { Dialog } from "@/components/ui/Dialog";
import { Glyph } from "@/components/ui/Glyph";
import { BagLines } from "./BagLines";
import { BagSummary } from "./BagSummary";
import { CheckoutButton } from "./CheckoutButton";

export function BagDrawer() {
  const open = useBag((s) => s.drawerOpen);
  const close = useBag((s) => s.closeDrawer);
  const lines = useBag((s) => s.lines);
  const hydrated = useBagHydrated();
  const pathname = usePathname();

  useEffect(() => close(), [pathname, close]);

  const count = hydrated ? countOf(lines) : 0;

  return (
    <Dialog open={open} onClose={close} labelledBy="bag-title" variant="drawer">
      <div className="flex h-full flex-col">
        <div className="flex h-[var(--header-h)] shrink-0 items-center justify-between border-b border-line px-6">
          <h2 id="bag-title" className="caps" tabIndex={-1}>
            Bag <span className="tnum">({count})</span>
          </h2>
          <button type="button" onClick={close} className="caps -mr-2 flex min-h-11 items-center gap-2 px-2" autoFocus>
            Close <Glyph name="close" size={12} />
          </button>
        </div>

        {count === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-8 px-6 text-center">
            <span className="steel w-3" aria-hidden="true" />
            <p className="text-lead">Your bag is empty.</p>
            <Link href="/shop" className="btn btn-secondary" onClick={close}>Shop Collection 01</Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6">
              <BagLines lines={lines} onNavigate={close} />
            </div>
            <div className="shrink-0 space-y-5 border-t border-line px-6 pt-5 pb-[max(20px,env(safe-area-inset-bottom))]">
              <BagSummary lines={lines} />
              <CheckoutButton />
              <Link href="/bag" onClick={close} className="caps link-line mx-auto block w-max py-1">View bag</Link>
            </div>
          </>
        )}
      </div>
    </Dialog>
  );
}
