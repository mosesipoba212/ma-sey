import type { Metadata } from "next";
import Link from "next/link";
import { FilterBar } from "@/components/shop/FilterBar";
import { SortSelect } from "@/components/shop/SortSelect";
import { ProductCard } from "@/components/shop/ProductCard";
import { applyQuery, parseQuery } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Shop",
  description: "Collection 01: jackets, skirts, a knit and a belt in ice, ivory and black leather.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage({ searchParams }: PageProps<"/shop">) {
  const q = parseQuery(await searchParams);
  const list = applyQuery(q);
  const prices = list.some((p) => p.pricePence == null);

  return (
    <div className="gutter pt-12 pb-24 md:pt-20 md:pb-40">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6 md:mb-14">
        <h1 className="text-h1 leading-none tracking-[0.02em]">Collection 01</h1>
        <div className="flex items-center gap-8 pb-1">
          <p className="caps tnum hidden text-mute md:block">{list.length} {list.length === 1 ? "piece" : "pieces"}</p>
          <SortSelect q={q} />
        </div>
      </div>

      <FilterBar q={q} count={list.length} />

      {list.length === 0 ? (
        <div className="flex flex-col items-start gap-6 py-24">
          <p className="text-lead">Nothing in this combination.</p>
          <Link href="/shop" className="btn btn-secondary">Clear filters</Link>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-x-1 gap-y-12 md:mt-10 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p, i) => (
            <li key={p.slug}>
              <ProductCard product={p} eager={i < 4} />
            </li>
          ))}
        </ul>
      )}

      {prices && q.sort.startsWith("price") && (
        <p className="mt-12 text-small text-mute">Prices are still to be confirmed, so price sorting has no effect yet.</p>
      )}
    </div>
  );
}
