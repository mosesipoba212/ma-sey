"use client";

import { useRouter } from "next/navigation";
import { SORTS, hrefFor, type Query } from "@/lib/catalogue";

export function SortSelect({ q }: { q: Query }) {
  const router = useRouter();
  return (
    <label className="caps flex items-center gap-3">
      <span className="text-mute">Sort</span>
      <span className="relative">
        <select
          value={q.sort}
          onChange={(e) => router.push(hrefFor(q, { sort: e.target.value as Query["sort"] }), { scroll: false })}
          className="caps min-h-11 cursor-pointer appearance-none border-0 border-b border-line-strong bg-transparent pr-6 pl-1 focus:border-ink focus:outline-none focus-visible:outline-1 focus-visible:outline-ink"
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <svg className="pointer-events-none absolute top-1/2 right-1 -translate-y-1/2" width="9" height="6" viewBox="0 0 9 6" aria-hidden="true">
          <path d="M.5.5 4.5 4.5 8.5.5" fill="none" stroke="currentColor" />
        </svg>
      </span>
    </label>
  );
}
