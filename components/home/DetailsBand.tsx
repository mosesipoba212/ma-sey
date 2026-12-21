"use client";

import { useEffect, useRef } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { Tbc } from "@/components/ui/Tbc";

/** Steel-ball details band. The highlight follows the pointer; small balls drift slightly. */
export function DetailsBand() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const nx = e.clientX / window.innerWidth;
        const ny = e.clientY / window.innerHeight;
        el.style.setProperty("--hx", `${20 + nx * 30}%`);
        el.style.setProperty("--hy", `${15 + ny * 30}%`);
        el.style.setProperty("--dx", `${(nx - 0.5) * 14}px`);
        el.style.setProperty("--dy", `${(ny - 0.5) * 14}px`);
      });
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section aria-labelledby="details-title" className="gutter grid items-center gap-8 bg-ice py-24 md:grid-cols-[1.1fr_1fr] md:gap-16 md:py-40">
      <div ref={box} className="relative grid aspect-square place-items-center" aria-hidden="true">
        <span className="steel w-[46%] shadow-[0_40px_50px_-30px_rgb(0_0_0/0.45)]" />
        <span className="ms-drift steel absolute top-[18%] left-[12%] w-[12%]" />
        <span className="ms-drift steel absolute right-[14%] bottom-[20%] w-[9%]" />
        <span className="ms-drift steel absolute top-[14%] right-[22%] w-[6%]" />
      </div>
      <Reveal>
        <h2 id="details-title" className="caps mb-6 text-mute">The details</h2>
        <p className="max-w-[30ch] text-lead">Steel-ball fastenings, narrow belts and a woven grey label. Leather cut close to the body.</p>
        <Tbc className="mt-6 max-w-[40ch] text-small">A paragraph in the designer&apos;s words about the steel ball, the hardware and how the pieces are made.</Tbc>
      </Reveal>
    </section>
  );
}
