import type { NextConfig } from "next";
import { LAUNCHED } from "./lib/site";

const nextConfig: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    qualities: [70, 80],
    formats: ["image/avif", "image/webp"],
    localPatterns: [{ pathname: "/images/**" }],
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
  async headers() {
    // Unpublished until the designer signs off (lib/site.ts → LAUNCHED).
    if (LAUNCHED) return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
