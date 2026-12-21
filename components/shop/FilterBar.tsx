import Link from "next/link";
import { CATEGORIES, COLOURS } from "@/data/products";
import { hrefFor, type Query } from "@/lib/catalogue";

function Option({ href, active, children, swatch }: { href: string; active: boolean; children: React.ReactNode; swatch?: string }) {
  return (
    <li>
      <Link
        href={href}
        scroll={false}
        aria-current={active ? "true" : undefined}
        className={`caps flex min-h-11 items-center gap-2 whitespace-nowrap transition-colors duration-200 ${active ? "text-ink" : "text-mute hover:text-ink"}`}
      >
        {swatch && <span className="inline-block size-2.5 rounded-full ring-1 ring-line-strong" style={{ background: `var(--color-swatch-${swatch})` }} aria-hidden="true" />}
        <span className={active ? "border-b border-ink" : ""}>{children}</span>
      </Link>
    </li>
  );
}

export function FilterBar({ q, count }: { q: Query; count: number }) {
  return (
    <div className="border-y border-line">
      <div className="grid gap-x-10 gap-y-1 py-3 lg:grid-cols-[auto_1fr]">
        <nav aria-label="Filter by category" className="flex items-center gap-5">
          <span className="caps-sm w-16 shrink-0 text-mute">Category</span>
          <ul className="-mr-[var(--gutter)] flex gap-5 overflow-x-auto pr-[var(--gutter)] [scrollbar-width:none] lg:mr-0 lg:pr-0">
            <Option href={hrefFor(q, { category: undefined })} active={!q.category}>All</Option>
            {CATEGORIES.map((c) => (
              <Option key={c.value} href={hrefFor(q, { category: c.value })} active={q.category === c.value}>{c.label}</Option>
            ))}
          </ul>
        </nav>
        <nav aria-label="Filter by colour" className="flex items-center gap-5">
          <span className="caps-sm w-16 shrink-0 text-mute">Colour</span>
          <ul className="-mr-[var(--gutter)] flex gap-5 overflow-x-auto pr-[var(--gutter)] [scrollbar-width:none] lg:mr-0 lg:pr-0">
            <Option href={hrefFor(q, { colour: undefined })} active={!q.colour}>All</Option>
            {COLOURS.map((c) => (
              <Option key={c.value} href={hrefFor(q, { colour: c.value })} active={q.colour === c.value} swatch={c.value}>{c.label}</Option>
            ))}
          </ul>
        </nav>
      </div>
      <p className="caps sr-only" role="status">{count} {count === 1 ? "piece" : "pieces"}</p>
    </div>
  );
}
