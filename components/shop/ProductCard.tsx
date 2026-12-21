import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/data/products";
import { colourLabel } from "@/data/products";
import { Price } from "@/components/ui/Price";

export function ProductCard({ product: p, sizes = "(min-width: 1024px) 25vw, (min-width: 760px) 33vw, 50vw", eager = false }: { product: Product; sizes?: string; eager?: boolean }) {
  return (
    <Link href={`/shop/${p.slug}`} className="ms-frame group block">
      <span className="relative block aspect-[3/4] overflow-hidden bg-ice">
        <Image src={p.images[0].src} alt={p.images[0].alt} fill quality={70} sizes={sizes} className="ms-frame-a object-cover" loading={eager ? "eager" : "lazy"} />
        {p.images[1] && <Image src={p.images[1].src} alt="" fill quality={70} sizes={sizes} className="ms-frame-b object-cover" />}
      </span>
      <span className="mt-3 flex items-baseline justify-between gap-3 px-0.5">
        <span className="min-w-0">
          <span className="block truncate">{p.name}</span>
          <span className="caps block text-mute">{colourLabel(p.colour)}</span>
        </span>
        <Price pence={p.pricePence} className="shrink-0 whitespace-nowrap" />
      </span>
    </Link>
  );
}
