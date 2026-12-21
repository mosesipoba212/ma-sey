import type { Metadata } from "next";
import { InfoPage } from "@/components/ui/InfoPage";
import { Tbc } from "@/components/ui/Tbc";

export const metadata: Metadata = { title: "Shipping & returns", alternates: { canonical: "/shipping-returns" } };

export default function ShippingReturns() {
  return (
    <InfoPage eyebrow="Help" title="Shipping & returns">
      <h2>Shipping</h2>
      <Tbc>UK delivery rates and times. International shipping: which countries, rates, duties and taxes.</Tbc>
      <Tbc>Free shipping threshold.</Tbc>
      <h2>Made to order</h2>
      <Tbc>Whether any pieces are made to order, and the lead time.</Tbc>
      <h2>Returns</h2>
      <Tbc>Returns window, condition of items, how to start a return, who pays return postage, refund timing. UK consumer law gives a 14-day cancellation right for online orders; final wording to be checked.</Tbc>
      <h2>Exchanges</h2>
      <Tbc>Whether exchanges for a different size are offered.</Tbc>
    </InfoPage>
  );
}
