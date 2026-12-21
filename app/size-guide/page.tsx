import type { Metadata } from "next";
import { InfoPage } from "@/components/ui/InfoPage";
import { SizeGuideTable } from "@/components/product/SizeGuideTable";

export const metadata: Metadata = { title: "Size guide", description: "MA SEY size guide.", alternates: { canonical: "/size-guide" } };

export default function SizeGuide() {
  return (
    <InfoPage eyebrow="Fit" title="Size guide" intro={<p>Pieces are cut close to the body. If you are between sizes, contact us before ordering.</p>}>
      <SizeGuideTable />
    </InfoPage>
  );
}
