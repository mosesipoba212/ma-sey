import { ogCard, OG_SIZE } from "@/lib/og";
import { getLook, looks } from "@/data/products";

export const alt = "MA SEY look";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return looks.map((l) => ({ look: l.id }));
}

export default async function Image({ params }: { params: Promise<{ look: string }> }) {
  const l = getLook((await params).look)!;
  return ogCard({ photo: l.images[0].src, eyebrow: `Look ${l.number}`, title: l.name });
}
