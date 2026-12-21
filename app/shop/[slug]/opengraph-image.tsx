import { ogCard, OG_SIZE } from "@/lib/og";
import { getProduct, products, colourLabel } from "@/data/products";

export const alt = "MA SEY product";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProduct((await params).slug)!;
  return ogCard({ photo: p.images[0].src, eyebrow: colourLabel(p.colour), title: p.name });
}
