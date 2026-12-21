import Link from "next/link";
import { FooterSignUp } from "./FooterSignUp";
import { NAV_INFO } from "./nav";
import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="gutter mt-auto border-t border-line pt-16 pb-8">
      <div className="grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <FooterSignUp />
        </div>
        <nav aria-label="Information" className="md:col-span-4 md:col-start-7">
          <ul className="caps grid grid-cols-2 gap-x-6 gap-y-1">
            {NAV_INFO.map((n) => (
              <li key={n.href}><Link href={n.href} className="link-line py-2">{n.label}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="caps flex flex-col gap-1 md:col-span-2 md:items-end">
          <a href={`mailto:${SITE.email}`} className="link-line py-2 normal-case tracking-[0.08em]">{SITE.email}</a>
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer" className="link-line py-2">Instagram<span className="sr-only"> (opens in a new tab)</span></a>
          <a href={SITE.designerInstagram} target="_blank" rel="noopener noreferrer" className="link-line py-2">Designer<span className="sr-only"> (opens in a new tab)</span></a>
        </div>
      </div>
      <div className="caps mt-16 flex flex-wrap justify-between gap-4 text-mute">
        <span>© {new Date().getFullYear()} MA SEY · London</span>
        <span>Collection 01 · Preview</span>
      </div>
    </footer>
  );
}
