import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { looks, getLook, productsForLook } from "@/data/products";
import { Gallery } from "@/components/product/Gallery";
import { LookPiece } from "@/components/product/LookPiece";

export const dynamicParams = false;

export function generateStaticParams() {
  return looks.map((l) => ({ look: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/lookbook/[look]">): Promise<Metadata> {
  const l = getLook((await params).look);
  if (!l) return {};
  return {
    title: `Look ${l.number}, ${l.name}`,
    description: l.caption,
    alternates: { canonical: `/lookbook/${l.id}` },
  };
}

export default async function LookPage({ params }: PageProps<"/lookbook/[look]">) {
  const l = getLook((await params).look);
  if (!l) notFound();
  const pieces = productsForLook(l);
  const idx = looks.indexOf(l);
  const prev = looks[(idx - 1 + looks.length) % looks.length];
  const next = looks[(idx + 1) % looks.length];

  return (
    <>
      <nav aria-label="Breadcrumb" className="gutter caps py-4 text-mute">
        <ol className="flex flex-wrap gap-2">
          <li><Link href="/lookbook" className="link-line hover:text-ink">Lookbook</Link> /</li>
          <li aria-current="page" className="text-ink">Look {l.number}</li>
        </ol>
      </nav>
      <div className="md:gutter grid gap-10 md:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)] md:gap-12 lg:gap-20">
        <Gallery images={l.images} name={`Look ${l.number}`} />
        <div className="gutter md:px-0">
          <div className="md:sticky md:top-[calc(var(--header-h)+32px)]">
            <p className="caps text-mute">Look {l.number}</p>
            <h1 className="serif mt-3 text-h2 leading-tight">{l.name}</h1>
            <p className="mt-3 text-mute">{l.caption}</p>
            <h2 className="caps mt-12 border-b border-line pb-3">Shop this look · {pieces.length} pieces</h2>
            <ul>
              {pieces.map((p) => <LookPiece key={p.slug} product={p} />)}
            </ul>
            <div className="caps mt-10 flex justify-between">
              <Link href={`/lookbook/${prev.id}`} className="link-line py-2">← Look {prev.number}</Link>
              <Link href={`/lookbook/${next.id}`} className="link-line py-2">Look {next.number} →</Link>
            </div>
          </div>
        </div>
      </div>
      <div className="pb-24 md:pb-40" />
    </>
  );
}
