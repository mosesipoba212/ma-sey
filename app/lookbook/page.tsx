import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { looks, productsForLook } from "@/data/products";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Lookbook",
  description: "Collection 01 in six looks, photographed in the studio in London.",
  alternates: { canonical: "/lookbook" },
};

export default function Lookbook() {
  return (
    <>
      <header className="gutter pt-12 pb-16 md:pt-20 md:pb-24">
        <p className="caps text-mute">Collection 01</p>
        <h1 className="mt-4 text-display leading-[0.95] tracking-[0.02em]">Lookbook</h1>
        <nav aria-label="Looks" className="mt-10">
          <ul className="caps flex flex-wrap gap-x-6 gap-y-1">
            {looks.map((l) => (
              <li key={l.id}><a href={`#${l.id}`} className="link-line py-2">Look {l.number}</a></li>
            ))}
          </ul>
        </nav>
      </header>

      {looks.map((l, i) => {
        const pieces = productsForLook(l);
        const flip = i % 2 === 1;
        const [a, b] = l.images;
        return (
          <article key={l.id} id={l.id} aria-labelledby={`${l.id}-title`} className="mb-24 md:mb-40">
            <div className="grid gap-1 md:grid-cols-2">
              <div className={`relative aspect-[3/4] bg-ice ${flip ? "md:order-2" : ""}`}>
                <Image src={a.src} alt={a.alt} fill quality={80} sizes="(min-width: 760px) 50vw, 100vw" className="object-cover" preload={i === 0} loading={i === 0 ? "eager" : "lazy"} />
              </div>
              {b && (
                <div className={`relative hidden aspect-[3/4] bg-ice md:block ${flip ? "md:order-1" : ""}`}>
                  <Image src={b.src} alt={b.alt} fill quality={80} sizes="50vw" className="object-cover" />
                </div>
              )}
            </div>
            <Reveal className="gutter mt-8 grid gap-6 md:mt-10 md:grid-cols-12">
              <p className="caps text-mute md:col-span-2">Look {l.number}</p>
              <div className="md:col-span-5">
                <h2 id={`${l.id}-title`} className="serif text-h2 leading-tight">{l.name}</h2>
                <p className="mt-3 max-w-[40ch] text-mute">{l.caption}</p>
              </div>
              <div className="md:col-span-4 md:col-start-9">
                <p className="caps-sm mb-2 text-mute">In this look</p>
                <ul className="mb-6">
                  {pieces.map((p) => (
                    <li key={p.slug}><Link href={`/shop/${p.slug}`} className="link-line py-1">{p.name}</Link></li>
                  ))}
                </ul>
                <Link href={`/lookbook/${l.id}`} className="btn btn-secondary w-full md:w-auto">Shop this look</Link>
              </div>
            </Reveal>
          </article>
        );
      })}
    </>
  );
}
