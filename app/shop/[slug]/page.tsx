import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { products, getProduct, getLook, colourLabel, shipping, type Product } from "@/data/products";
import { Gallery } from "@/components/product/Gallery";
import { Purchase } from "@/components/product/Purchase";
import { Accordion } from "@/components/product/Accordion";
import { SizeGuideTable } from "@/components/product/SizeGuideTable";
import { ProductCard } from "@/components/shop/ProductCard";
import { Price } from "@/components/ui/Price";
import { SITE } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  const title = `${p.name}, ${colourLabel(p.colour).toLowerCase()}`;
  return {
    title,
    description: p.summary,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { title: `${title} · MA SEY`, description: p.summary, images: [{ url: p.images[0].src, alt: p.images[0].alt }] },
  };
}

function completeTheLook(p: Product): Product[] {
  const slugs = new Set<string>();
  for (const id of p.looks) getLook(id)?.productSlugs.forEach((s) => s !== p.slug && slugs.add(s));
  return [...slugs].map((s) => getProduct(s)).filter((x): x is Product => Boolean(x));
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const others = completeTheLook(p);
  const firstLook = getLook(p.looks[0]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${p.name}, ${colourLabel(p.colour)}`,
    description: p.summary,
    brand: { "@type": "Brand", name: "MA SEY" },
    color: colourLabel(p.colour),
    image: p.images.map((i) => `${SITE.url}${i.src}`),
    // offers added once prices are confirmed
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="gutter caps py-4 text-mute">
        <ol className="flex flex-wrap gap-2">
          <li><Link href="/shop" className="link-line hover:text-ink">Shop</Link> /</li>
          <li><Link href={`/shop?category=${p.category}`} className="link-line hover:text-ink">{p.category}</Link> /</li>
          <li aria-current="page" className="text-ink">{p.name}</li>
        </ol>
      </nav>

      <div className="md:gutter grid gap-10 md:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)] md:gap-12 lg:gap-20">
        <Gallery images={p.images} name={p.name} />

        <div className="gutter md:px-0">
          <div className="md:sticky md:top-[calc(var(--header-h)+32px)]">
            <p className="caps text-mute">Collection 01</p>
            <h1 className="mt-3 text-h2 leading-tight">{p.name}</h1>
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <p className="caps flex items-center gap-2">
                <span className="inline-block size-2.5 rounded-full ring-1 ring-line-strong" style={{ background: `var(--color-swatch-${p.colour})` }} aria-hidden="true" />
                {colourLabel(p.colour)}
              </p>
              <Price pence={p.pricePence} className="text-lead" />
            </div>
            <p className="mt-8 max-w-[44ch]">{p.summary}</p>

            <div className="mt-10">
              <Purchase product={p} sizeGuide={<SizeGuideTable />} />
            </div>

            <div className="mt-10">
              <Accordion
                items={[
                  {
                    title: "Details",
                    open: true,
                    content: (
                      <ul className="space-y-1">
                        {p.details.map((d) => (
                          <li key={d} className="flex gap-3"><span className="steel mt-[9px] w-1.5 self-start" aria-hidden="true" />{d}</li>
                        ))}
                      </ul>
                    ),
                  },
                  { title: "Fabric & composition", content: <p className="text-mute">{p.composition}</p> },
                  { title: "Care", content: <p className="text-mute">{p.care}</p> },
                  {
                    title: "Shipping & returns",
                    content: (
                      <p className="text-mute">
                        {shipping.note} <Link href="/shipping-returns" className="link-line text-ink">Read more</Link>
                      </p>
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </div>

      {others.length > 0 && (
        <section aria-labelledby="ctl-title" className="gutter mt-24 pb-24 md:mt-40 md:pb-40">
          <div className="mb-8 flex items-baseline justify-between gap-4 border-t border-line pt-6">
            <h2 id="ctl-title" className="caps">Complete the look</h2>
            {firstLook && (
              <Link href={`/lookbook/${firstLook.id}`} className="caps link-line">Look {firstLook.number} →</Link>
            )}
          </div>
          <ul className="grid grid-cols-2 gap-x-1 gap-y-10 md:grid-cols-4">
            {others.map((o) => (
              <li key={o.slug}><ProductCard product={o} sizes="(min-width: 760px) 25vw, 50vw" /></li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
