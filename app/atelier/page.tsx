import type { Metadata } from "next";
import Image from "next/image";
import { InfoPage } from "@/components/ui/InfoPage";
import { Tbc } from "@/components/ui/Tbc";
import { detailImages } from "@/data/products";

export const metadata: Metadata = {
  title: "Atelier",
  description: "MA SEY is a London womenswear label. Collection 01: leather, steel and knit.",
  alternates: { canonical: "/atelier" },
};

export default function Atelier() {
  return (
    <>
      <InfoPage eyebrow="About" title="Atelier" intro={<p>MA SEY is a London womenswear label, founded by a London College of Fashion graduate.</p>}>
        <Tbc>The designer&apos;s story: training, what led to the label, and the idea behind Collection 01.</Tbc>
        <h2>The steel ball</h2>
        <Tbc>Why the steel ball became the signature fastening, and where the hardware comes from.</Tbc>
        <h2>Materials</h2>
        <Tbc>Leather and knit: sourcing, finishing and who makes the pieces. Do not publish material claims until confirmed.</Tbc>
        <h2>The studio</h2>
        <Tbc>Where the work happens in London, and whether visits or appointments are offered.</Tbc>
      </InfoPage>
      <div className="grid grid-cols-2 gap-1 pb-24 md:pb-40">
        {[detailImages.label, detailImages.form].map((im) => (
          <div key={im.src} className="relative aspect-[3/4] bg-ice">
            <Image src={im.src} alt={im.alt} fill sizes="50vw" quality={80} className="object-cover" />
          </div>
        ))}
      </div>
    </>
  );
}
