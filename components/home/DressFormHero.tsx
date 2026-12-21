"use client";

/* eslint-disable @next/next/no-img-element -- giant SVG wordmark: vector, decorative */
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { looks } from "@/data/products";
import { DressFormSvg } from "./DressForm";

const AUTO_MS = 6000;

// The 3D scene loads after first paint, on the home page only. The SVG form stays as the fallback.
const HeroCanvas = dynamic(() => import("./three/HeroCanvas"), { ssr: false });

type Mode = "svg" | "loading" | "3d";

/** Cheap pre-check only; the scene itself falls back if its context fails or has no real GPU. */
function canUse3d() {
  return typeof WebGLRenderingContext !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function DressFormHero({ models = [] }: { models?: string[] }) {
  const [active, setActive] = useState(0);
  const [measure, setMeasure] = useState(false);
  const [mode, setMode] = useState<Mode>("svg");
  const heroRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const stopped = useRef(false); // set permanently after the visitor interacts
  const visible = useRef(true);

  const on3dReady = useCallback(() => setMode("3d"), []);
  const on3dFail = useCallback(() => setMode("svg"), []);

  const stopAuto = useCallback(() => {
    stopped.current = true;
  }, []);

  // auto-rotation: off for reduced motion, stops on interaction, pauses off-screen / hidden tab
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const hero = heroRef.current;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.2 });
    if (hero) io.observe(hero);
    const t = window.setInterval(() => {
      if (stopped.current || !visible.current || document.hidden) return;
      setActive((i) => (i + 1) % looks.length);
    }, AUTO_MS);
    return () => {
      window.clearInterval(t);
      io.disconnect();
    };
  }, []);

  // start the 3D scene once the page is idle
  useEffect(() => {
    if (!canUse3d()) return;
    let cancelled = false;
    const start = () => !cancelled && setMode((m) => (m === "svg" ? "loading" : m));
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const kick = () => idle(start, { timeout: 2500 });
    if (document.readyState === "complete") kick();
    else window.addEventListener("load", kick, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", kick);
    };
  }, []);

  // turn with the pointer (fine pointers only, not for reduced motion)
  useEffect(() => {
    const hero = heroRef.current;
    const form = formRef.current;
    if (!hero || !form) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        form.style.transform = `rotateY(${(x * 28).toFixed(2)}deg) rotateX(${(-y * 6).toFixed(2)}deg)`;
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      form.style.transform = "";
    };
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(raf);
    };
  }, []);

  const look = looks[active];
  const choose = (i: number) => {
    stopAuto();
    setActive(i);
  };

  return (
    <section
      ref={heroRef}
      aria-labelledby="hero-title"
      className="ms-hero relative grid min-h-[max(600px,calc(100svh-var(--header-h)))] place-items-center overflow-hidden"
      onPointerEnter={stopAuto}
      onFocusCapture={stopAuto}
      data-measure={measure ? "on" : undefined}
      data-scene={mode === "3d" ? "3d" : undefined}
    >
      <h1 id="hero-title" className="sr-only">MA SEY, London womenswear. Collection 01.</h1>
      <div className="ms-brick pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute top-1/2 left-1/2 w-[min(118vw,1500px)] -translate-x-1/2 -translate-y-[58%] select-none opacity-[0.06]" aria-hidden="true">
        <img src="/logo/ma-sey-logo-tight.svg" alt="" className="h-auto w-full" width={1500} height={195} />
      </div>

      {mode !== "svg" && (
        <div className={`absolute inset-0 z-10 transition-opacity duration-1000 ${mode === "3d" ? "opacity-100" : "opacity-0"}`}>
          <HeroCanvas
            active={active}
            measure={measure}
            models={models}
            label={`Dress form wearing look ${look.number}: ${look.caption}`}
            onReady={on3dReady}
            onFail={on3dFail}
          />
        </div>
      )}

      <div
        className={`ms-stage relative z-10 mt-4 mb-40 aspect-[300/620] w-[min(300px,62vw)] transition-opacity duration-700 md:mb-6 md:w-[min(340px,34vw,46svh)] ${mode === "3d" ? "pointer-events-none opacity-0" : ""}`}
        aria-hidden={mode === "3d" || undefined}
      >
        <div ref={formRef} className="ms-form h-full w-full">
          <DressFormSvg active={active} label={`Dress form wearing look ${look.number}: ${look.caption}`} />
        </div>
      </div>

      {/* bottom-left meta */}
      <div className="caps absolute bottom-7 left-[var(--gutter)] z-20 hidden leading-loose md:block">
        London
        <br />
        Womenswear
        <br />
        <span className="text-mute">Collection 01</span>
        <br />
        <button type="button" className="link-line mt-2 text-mute hover:text-ink" aria-pressed={measure} onClick={() => setMeasure((v) => !v)}>
          {measure ? "Hide measurements" : "Show measurements"}
        </button>
      </div>

      {/* look switcher: vertical on desktop */}
      <div className="absolute right-[var(--gutter)] bottom-7 z-20 hidden text-right md:block">
        <p id="looks-label" className="caps-sm mb-3 text-mute">Looks</p>
        <ul aria-labelledby="looks-label">
          {looks.map((l, i) => (
            <li key={l.id}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => choose(i)}
                className={`caps group flex w-full items-center justify-end gap-3 py-1.5 transition-[color,transform] duration-[400ms] ease-quiet ${i === active ? "-translate-x-2 text-ink" : "text-mute hover:text-ink"}`}
              >
                <span className={`steel w-1.5 transition-opacity duration-[400ms] ${i === active ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
                {l.number}
                <span className="serif text-[15px]">{l.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <Link href={`/lookbook/${look.id}`} className="caps link-line mt-4 inline-block py-2">
          Shop look {look.number} →
        </Link>
      </div>

      {/* look switcher: row on mobile */}
      <div className="absolute inset-x-0 bottom-0 z-20 px-[var(--gutter)] pb-6 md:hidden">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <p className="min-w-0">
            <span className="caps mr-2">{look.number}</span>
            <span className="serif text-lg">{look.name}</span>
          </p>
          <button type="button" className="caps shrink-0 py-2 text-mute" aria-pressed={measure} onClick={() => setMeasure((v) => !v)}>
            {measure ? "Hide sizes" : "Measure"}
          </button>
        </div>
        <div className="flex items-center justify-between border-t border-line pt-1">
          <ul className="flex" aria-label="Looks">
            {looks.map((l, i) => (
              <li key={l.id}>
                <button
                  type="button"
                  aria-pressed={i === active}
                  aria-label={`Look ${l.number}, ${l.name}`}
                  onClick={() => choose(i)}
                  className={`caps grid h-11 w-10 place-items-center ${i === active ? "text-ink" : "text-mute"}`}
                >
                  <span className={i === active ? "border-b border-ink" : ""}>{l.number}</span>
                </button>
              </li>
            ))}
          </ul>
          <Link href={`/lookbook/${look.id}`} className="caps py-3">
            Shop →
          </Link>
        </div>
      </div>
    </section>
  );
}
