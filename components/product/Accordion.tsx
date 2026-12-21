import type { ReactNode } from "react";

export function Accordion({ items }: { items: { title: string; content: ReactNode; open?: boolean }[] }) {
  return (
    <div className="border-t border-line">
      {items.map((it) => (
        <details key={it.title} className="group border-b border-line" open={it.open}>
          <summary className="caps flex min-h-14 items-center justify-between gap-4 py-4">
            {it.title}
            <span className="relative size-3" aria-hidden="true">
              <span className="absolute top-1/2 left-0 h-px w-3 bg-ink" />
              <span className="absolute top-0 left-1/2 h-3 w-px bg-ink transition-transform duration-[400ms] ease-quiet group-open:scale-y-0" />
            </span>
          </summary>
          <div className="pb-6 text-small">{it.content}</div>
        </details>
      ))}
    </div>
  );
}
