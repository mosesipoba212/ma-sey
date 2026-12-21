import { ogCard, OG_SIZE } from "@/lib/og";

export const alt = "MA SEY, London womenswear. Collection 01.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ photo: "/images/look-02-ice-funnel-belted-suit/01.jpg", eyebrow: "London womenswear", title: "Collection 01" });
}
