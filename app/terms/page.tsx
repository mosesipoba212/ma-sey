import type { Metadata } from "next";
import { InfoPage } from "@/components/ui/InfoPage";
import { Tbc } from "@/components/ui/Tbc";

export const metadata: Metadata = { title: "Terms", alternates: { canonical: "/terms" } };

export default function Terms() {
  return (
    <InfoPage eyebrow="Legal · TBC" title="Terms">
      <Tbc>Placeholder. Terms of sale must be written or reviewed before launch.</Tbc>
      <h2>To include</h2>
      <Tbc>Seller details, how a contract is formed, prices and payment, delivery, cancellation and returns, faulty goods, liability, governing law (England and Wales).</Tbc>
    </InfoPage>
  );
}
