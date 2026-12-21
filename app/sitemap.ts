import type { MetadataRoute } from "next";
import { products, looks } from "@/data/products";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/shop", "/lookbook", "/atelier", "/contact", "/size-guide", "/shipping-returns", "/privacy", "/terms"];
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}` })),
    ...products.map((p) => ({ url: `${SITE.url}/shop/${p.slug}` })),
    ...looks.map((l) => ({ url: `${SITE.url}/lookbook/${l.id}` })),
  ];
}
