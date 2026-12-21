"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Img } from "@/data/products";
import { Dialog } from "@/components/ui/Dialog";
import { Glyph } from "@/components/ui/Glyph";

/**
 * Product gallery.
 * Mobile: swipeable scroll-snap strip with a counter. Desktop: two-column editorial stack.
 * Click / Enter on any image opens a full-screen zoom: pans with the pointer on desktop,
 * scrolls freely on touch; arrows and ←/→ move between images.
 */
export function Gallery({ images, name }: { images: Img[]; name: string }) {
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const strip = useRef<HTMLUListElement>(null);

  // track the visible slide on mobile
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const on = () => setIndex(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);

  const go = (i: number) => {
    const el = strip.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  return (
    <div>
      {/* mobile strip */}
      <div className="relative md:hidden">
        <ul ref={strip} className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label={`${name}, images`}>
          {images.map((im, i) => (
            <li key={im.src} className="relative aspect-[3/4] w-full shrink-0 snap-center bg-ice" aria-roledescription="slide" aria-label={`${i + 1} of ${images.length}`}>
              <button type="button" className="absolute inset-0" onClick={() => setZoom(i)} aria-label={`Zoom image ${i + 1}: ${im.alt}`}>
                <Image src={im.src} alt={im.alt} fill sizes="100vw" quality={80} className="object-cover" preload={i === 0} loading={i === 0 ? "eager" : "lazy"} />
              </button>
            </li>
          ))}
        </ul>
        {images.length > 1 && (
          <div className="flex items-center justify-between px-[var(--gutter)] pt-3">
            <p className="caps tnum text-mute" aria-live="polite">{index + 1} / {images.length}</p>
            <div className="flex gap-1">
              {images.map((_, i) => (
                <button key={i} type="button" onClick={() => go(i)} className="grid size-8 place-items-center" aria-label={`Show image ${i + 1}`} aria-current={i === index ? "true" : undefined}>
                  <span className={`block size-1.5 rounded-full ${i === index ? "bg-ink" : "bg-line-strong"}`} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* desktop stack */}
      <ul className="hidden grid-cols-2 gap-1 md:grid">
        {images.map((im, i) => (
          <li key={im.src} className={`relative aspect-[3/4] bg-ice ${i === 0 ? "col-span-2" : ""}`}>
            <button type="button" className="absolute inset-0 cursor-zoom-in" onClick={() => setZoom(i)} aria-label={`Zoom image ${i + 1}: ${im.alt}`}>
              <Image src={im.src} alt={im.alt} fill quality={80} sizes={i === 0 ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 30vw, 50vw"} className="object-cover" preload={i === 0} loading={i === 0 ? "eager" : "lazy"} />
            </button>
          </li>
        ))}
      </ul>

      <ZoomDialog images={images} index={zoom} onIndex={setZoom} />
    </div>
  );
}

function ZoomDialog({ images, index, onIndex }: { images: Img[]; index: number | null; onIndex: (i: number | null) => void }) {
  const pane = useRef<HTMLDivElement>(null);
  const open = index !== null;
  const i = index ?? 0;
  const im = images[i];

  const step = useCallback((d: number) => onIndex((i + d + images.length) % images.length), [i, images.length, onIndex]);

  // centre the scroll position whenever the image changes
  useEffect(() => {
    const el = pane.current;
    if (!open || !el) return;
    requestAnimationFrame(() => {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 3;
    });
  }, [open, i]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open, step]);

  // desktop: pan with the pointer
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = pane.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.scrollLeft = ((e.clientX - r.left) / r.width) * (el.scrollWidth - el.clientWidth);
    el.scrollTop = ((e.clientY - r.top) / r.height) * (el.scrollHeight - el.clientHeight);
  };

  return (
    <Dialog open={open} onClose={() => onIndex(null)} labelledBy="zoom-title" variant="sheet">
      {open && (
        <div className="relative h-full w-full">
          <h2 id="zoom-title" className="sr-only">Image {i + 1} of {images.length}: {im.alt}</h2>
          <div ref={pane} onPointerMove={onMove} className="h-full w-full overflow-auto overscroll-contain bg-paper [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="relative mx-auto aspect-[3/4] w-[200vw] md:w-[min(140vw,2000px)]">
              <Image src={im.src} alt={im.alt} fill sizes="(min-width: 760px) 140vw, 200vw" quality={80} className="object-cover" />
            </div>
          </div>
          <div className="caps pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-[var(--gutter)] pt-[max(12px,env(safe-area-inset-top))]">
            <span className="tnum pointer-events-auto bg-paper px-2 py-1">{i + 1} / {images.length}</span>
            <button type="button" onClick={() => onIndex(null)} className="pointer-events-auto flex min-h-11 items-center gap-2 bg-paper px-3" autoFocus>
              Close <Glyph name="close" size={12} />
            </button>
          </div>
          {images.length > 1 && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-between px-[var(--gutter)] pb-[max(16px,env(safe-area-inset-bottom))]">
              <button type="button" onClick={() => step(-1)} className="pointer-events-auto grid size-12 place-items-center bg-paper" aria-label="Previous image"><Glyph name="arrow-left" size={18} /></button>
              <button type="button" onClick={() => step(1)} className="pointer-events-auto grid size-12 place-items-center bg-paper" aria-label="Next image"><Glyph name="arrow-right" size={18} /></button>
            </div>
          )}
        </div>
      )}
    </Dialog>
  );
}
