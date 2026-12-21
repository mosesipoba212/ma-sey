"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { WovenLabel } from "./WovenLabel";
import { NAV_ALL, NAV_LEFT, NAV_RIGHT } from "./nav";
import { useBag, useBagHydrated, countOf } from "@/lib/bag";
import { Dialog } from "@/components/ui/Dialog";
import { Glyph } from "@/components/ui/Glyph";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const hydrated = useBagHydrated();
  const lines = useBag((s) => s.lines);
  const openDrawer = useBag((s) => s.openDrawer);
  const count = hydrated ? countOf(lines) : 0;

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // close the menu on navigation
  useEffect(() => setMenu(false), [pathname]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 bg-paper transition-[border-color] duration-500 border-b ${scrolled ? "border-line" : "border-transparent"}`}
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <div className="gutter grid h-[var(--header-h)] grid-cols-[1fr_auto_1fr] items-center">
          <nav aria-label="Primary" className="caps flex items-center gap-7">
            <button type="button" className="-ml-2 flex min-h-11 min-w-11 items-center gap-2 px-2 md:hidden" onClick={() => setMenu(true)} aria-haspopup="dialog" aria-expanded={menu}>
              <Glyph name="menu" size={16} />
              <span>Menu</span>
            </button>
            {NAV_LEFT.map((n) => (
              <Link key={n.href} href={n.href} className="link-line hidden py-3 md:inline-block" aria-current={isActive(n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>

          <Link href="/" aria-label="MA SEY, home" className="flex min-h-11 items-start pt-1">
            <WovenLabel sway />
          </Link>

          <nav aria-label="Account" className="caps flex items-center justify-end gap-7">
            {NAV_RIGHT.map((n) => (
              <Link key={n.href} href={n.href} className="link-line hidden py-3 md:inline-block" aria-current={isActive(n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
            <button type="button" onClick={openDrawer} className="link-line -mr-2 min-h-11 px-2 md:mr-0 md:px-0" aria-haspopup="dialog">
              Bag <span className="tnum">({count})</span>
              <span className="sr-only">{count === 1 ? " item" : " items"}</span>
            </button>
          </nav>
        </div>
      </header>
      <div aria-hidden="true" style={{ height: "calc(var(--header-h) + env(safe-area-inset-top, 0px))" }} />

      <Dialog open={menu} onClose={() => setMenu(false)} labelledBy="menu-title" variant="sheet">
        <div className="gutter flex h-full flex-col">
          <div className="flex h-[var(--header-h)] items-center justify-between">
            <h2 id="menu-title" className="caps">Menu</h2>
            <button type="button" onClick={() => setMenu(false)} className="caps -mr-2 flex min-h-11 items-center gap-2 px-2">
              Close <Glyph name="close" size={12} />
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-12 flex flex-col gap-2">
            <Link href="/" className="py-2 text-h2">Home</Link>
            {NAV_ALL.map((n) => (
              <Link key={n.href} href={n.href} className="py-2 text-h2" aria-current={isActive(n.href) ? "page" : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <p className="caps mt-auto pb-8 text-mute">London · Collection 01</p>
        </div>
      </Dialog>
    </>
  );
}
