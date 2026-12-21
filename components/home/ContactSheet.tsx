import Image from "next/image";
import Link from "next/link";
import { looks } from "@/data/products";
import { Reveal } from "@/components/ui/Reveal";

/** Contact-sheet lookbook grid. Second photo crossfades in on hover. */
export function ContactSheet() {
  return (
    <ul className="grid grid-cols-2 gap-1 md:grid-cols-3">
      {looks.map((l, i) => (
        <Reveal as="li" key={l.id} delay={(i % 3) * 80} className={i % 3 === 1 ? "md:mt-[60px] md:-mb-[60px]" : ""}>
          <Link href={`/lookbook/${l.id}`} className="ms-frame group relative block aspect-[3/4] overflow-hidden bg-ice">
            <Image src={l.images[0].src} alt={l.images[0].alt} fill quality={70} sizes="(min-width: 760px) 33vw, 50vw" className="ms-frame-a object-cover" />
            {l.images[1] && (
              <Image src={l.images[1].src} alt="" fill quality={70} sizes="(min-width: 760px) 33vw, 50vw" className="ms-frame-b object-cover" />
            )}
            <span className="ms-cap absolute inset-x-3 bottom-3 flex items-baseline justify-between gap-2 bg-paper/0">
              <span className="caps bg-paper px-1.5">Look {l.number}</span>
              <span className="serif hidden bg-paper px-1.5 text-[15px] sm:inline">{l.name}</span>
            </span>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}
