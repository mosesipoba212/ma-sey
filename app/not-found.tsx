import Link from "next/link";
import { WovenLabel } from "@/components/layout/WovenLabel";

export default function NotFound() {
  return (
    <div className="gutter relative grid min-h-[70svh] place-items-center overflow-hidden py-24 text-center">
      <p className="pointer-events-none absolute inset-0 grid place-items-center text-[length:clamp(160px,34vw,520px)] leading-none font-light text-ink/[0.05] select-none" aria-hidden="true">404</p>
      <div className="relative">
        <WovenLabel size={10} />
        <h1 className="mt-10 text-h2">This page is not in the collection.</h1>
        <p className="mt-4 text-mute">It may have moved, or the address may be mistyped.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/shop" className="btn btn-primary">Shop</Link>
          <Link href="/" className="btn btn-secondary">Home</Link>
        </div>
      </div>
    </div>
  );
}
