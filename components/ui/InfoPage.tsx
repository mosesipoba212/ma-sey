import type { ReactNode } from "react";

export function InfoPage({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="gutter pt-12 pb-24 md:pt-20 md:pb-40">
      <div className="grid gap-10 md:grid-cols-12">
        <div className="md:col-span-4">
          {eyebrow && <p className="caps text-mute">{eyebrow}</p>}
          <h1 className="mt-4 text-h1 leading-none tracking-[0.02em]">{title}</h1>
        </div>
        <div className="prose-tbc min-w-0 max-w-[62ch] md:col-span-7 md:col-start-6 md:pt-14">
          {intro && <div className="mb-10 text-lead">{intro}</div>}
          {children}
        </div>
      </div>
    </div>
  );
}
