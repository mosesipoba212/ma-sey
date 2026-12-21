import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { DressFormHero } from "@/components/home/DressFormHero";
import { Marquee } from "@/components/home/Marquee";
import { ContactSheet } from "@/components/home/ContactSheet";
import { DetailsBand } from "@/components/home/DetailsBand";
import { ProductCard } from "@/components/shop/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { SignUpForm } from "@/components/ui/SignUpForm";
import { products } from "@/data/products";

/** Garment models supplied by the designer: public/models/<look-id>.glb (read at build time). */
function suppliedModels() {
  try {
    return fs
      .readdirSync(path.join(process.cwd(), "public", "models"))
      .filter((f) => f.endsWith(".glb"))
      .map((f) => f.replace(/\.glb$/, ""));
  } catch {
    return [];
  }
}

export default function Home() {
  const featured = [...products].sort((a, b) => a.order - b.order).slice(0, 4);
  return (
    <>
      <DressFormHero models={suppliedModels()} />
      <Marquee />

      <section aria-labelledby="collection-title" className="gutter py-24 md:py-40">
        <Reveal className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-baseline">
          <h2 id="collection-title" className="text-h1 leading-none tracking-[0.02em]">Collection 01</h2>
          <p className="caps flex gap-6 text-mute">
            <span>Six looks · Studio, London</span>
            <Link href="/lookbook" className="link-line text-ink">Lookbook</Link>
          </p>
        </Reveal>
        <ContactSheet />
      </section>

      <section aria-labelledby="pieces-title" className="gutter pb-24 md:pb-40">
        <Reveal className="mb-8 flex items-baseline justify-between gap-4 border-t border-line pt-6">
          <h2 id="pieces-title" className="caps">The pieces</h2>
          <Link href="/shop" className="caps link-line">Shop all eight →</Link>
        </Reveal>
        <ul className="grid grid-cols-2 gap-x-1 gap-y-10 lg:grid-cols-4">
          {featured.map((p) => (
            <li key={p.slug}><ProductCard product={p} /></li>
          ))}
        </ul>
      </section>

      <DetailsBand />

      <section aria-labelledby="notify-title" className="gutter py-32 text-center md:py-40" id="notify">
        <p className="caps text-mute">Launching soon</p>
        <Reveal as="h2" className="mt-4 mb-10 text-display leading-[0.95] tracking-[0.04em]" id="notify-title">Be the first</Reveal>
        <SignUpForm />
      </section>
    </>
  );
}
