import type { Metadata } from "next";
import { BagView } from "@/components/bag/BagView";

export const metadata: Metadata = { title: "Bag", robots: { index: false, follow: false } };

export default function BagPage() {
  return <BagView />;
}
