"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useEffect, useState } from "react";

export interface BagLine {
  slug: string;
  size: string;
  qty: number;
}

export { MAX_QTY } from "./bag-limits";
import { MAX_QTY } from "./bag-limits";

interface BagState {
  lines: BagLine[];
  drawerOpen: boolean;
  add: (slug: string, size: string) => void;
  setQty: (slug: string, size: string, qty: number) => void;
  remove: (slug: string, size: string) => void;
  clear: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
}

const same = (l: BagLine, slug: string, size: string) => l.slug === slug && l.size === size;

export const useBag = create<BagState>()(
  persist(
    (set) => ({
      lines: [],
      drawerOpen: false,
      add: (slug, size) =>
        set((s) => {
          const hit = s.lines.find((l) => same(l, slug, size));
          const lines = hit
            ? s.lines.map((l) => (same(l, slug, size) ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l))
            : [...s.lines, { slug, size, qty: 1 }];
          return { lines };
        }),
      setQty: (slug, size, qty) =>
        set((s) => ({
          lines: s.lines
            .map((l) => (same(l, slug, size) ? { ...l, qty: Math.max(0, Math.min(MAX_QTY, qty)) } : l))
            .filter((l) => l.qty > 0),
        })),
      remove: (slug, size) => set((s) => ({ lines: s.lines.filter((l) => !same(l, slug, size)) })),
      clear: () => set({ lines: [] }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
    }),
    {
      name: "ma-sey-bag-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ lines: s.lines }),
    },
  ),
);

/** True once persisted state has loaded on the client; avoids hydration mismatch. */
export function useBagHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const done = () => setHydrated(true);
    const unsub = useBag.persist.onFinishHydration(done);
    if (useBag.persist.hasHydrated()) done();
    return unsub;
  }, []);
  return hydrated;
}

export const countOf = (lines: BagLine[]) => lines.reduce((n, l) => n + l.qty, 0);
