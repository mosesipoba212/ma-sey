import { products, CATEGORIES, COLOURS, type Category, type Colour, type Product } from "@/data/products";

export const SORTS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "name", label: "A–Z" },
] as const;
export type Sort = (typeof SORTS)[number]["value"];

export interface Query {
  category?: Category;
  colour?: Colour;
  sort: Sort;
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseQuery(sp: Record<string, string | string[] | undefined>): Query {
  const c = one(sp.category);
  const col = one(sp.colour);
  const s = one(sp.sort);
  return {
    category: CATEGORIES.some((x) => x.value === c) ? (c as Category) : undefined,
    colour: COLOURS.some((x) => x.value === col) ? (col as Colour) : undefined,
    sort: SORTS.some((x) => x.value === s) ? (s as Sort) : "featured",
  };
}

export function hrefFor(q: Query, patch: Partial<Query>): string {
  const next = { ...q, ...patch };
  const p = new URLSearchParams();
  if (next.category) p.set("category", next.category);
  if (next.colour) p.set("colour", next.colour);
  if (next.sort && next.sort !== "featured") p.set("sort", next.sort);
  const s = p.toString();
  return s ? `/shop?${s}` : "/shop";
}

/** Null prices (not yet set) always sort last, keeping featured order among themselves. */
export function applyQuery(q: Query): Product[] {
  const list = products.filter((p) => (!q.category || p.category === q.category) && (!q.colour || p.colour === q.colour));
  const byOrder = (a: Product, b: Product) => a.order - b.order;
  const byPrice = (dir: 1 | -1) => (a: Product, b: Product) => {
    if (a.pricePence == null && b.pricePence == null) return byOrder(a, b);
    if (a.pricePence == null) return 1;
    if (b.pricePence == null) return -1;
    return (a.pricePence - b.pricePence) * dir || byOrder(a, b);
  };
  const sorters: Record<Sort, (a: Product, b: Product) => number> = {
    featured: byOrder,
    "price-asc": byPrice(1),
    "price-desc": byPrice(-1),
    name: (a, b) => a.name.localeCompare(b.name) || a.colour.localeCompare(b.colour),
  };
  return [...list].sort(sorters[q.sort]);
}
