import type { Metadata } from "next";
import { BagView } from "@/components/bag/BagView";

export const metadata: Metadata = { title: "Checkout cancelled", robots: { index: false, follow: false } };

export default function Cancelled() {
  return <BagView notice="Checkout cancelled. Your bag is saved." />;
}
