import type { Metadata, Viewport } from "next";
import { Jost, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SkipLink } from "@/components/layout/SkipLink";
import { BagDrawer } from "@/components/bag/BagDrawer";
import { LAUNCHED, SITE } from "@/lib/site";

const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["300"], style: ["italic"], variable: "--font-cormorant", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: "MA SEY · London", template: "%s · MA SEY" },
  description: SITE.description,
  applicationName: "MA SEY",
  // Unpublished until the designer signs off. See lib/site.ts.
  robots: LAUNCHED ? { index: true, follow: true } : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  openGraph: { type: "website", siteName: "MA SEY", locale: "en_GB", title: "MA SEY · London", description: SITE.description },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#fbfbfa",
  colorScheme: "light",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${jost.variable} ${cormorant.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <SkipLink />
        <Header />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <Footer />
        <BagDrawer />
      </body>
    </html>
  );
}
