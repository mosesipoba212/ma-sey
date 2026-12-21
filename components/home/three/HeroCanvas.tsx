"use client";

import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import { formMeasurements, looks } from "@/data/products";
import { prepare } from "./prepare";
import { RINGS, Scene, getBalls, type Controls, type FocusTarget, type SceneApi } from "./Scene";

export interface HeroCanvasProps {
  active: number;
  measure: boolean;
  /** Look ids that have a supplied model in /public/models. */
  models: string[];
  label: string;
  onReady: () => void;
  onFail: () => void;
}

const QUIET = [0.2, 0.7, 0.2, 1] as const;

/** Any runtime failure in the scene hands back to the SVG form. */
class Boundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function HeroCanvas({ active, measure, models, label, onReady, onFail }: HeroCanvasProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls>({ px: 0, py: 0, dragging: false, spin: 0, dragDelta: 0, scroll: 0 });
  const api = useRef<SceneApi | null>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const [mobile] = useState(() => window.matchMedia("(max-width: 759px), (pointer: coarse)").matches);
  const [low, setLow] = useState(mobile);
  const [inView, setInView] = useState(true);
  const [focus, setFocus] = useState<FocusTarget | null>(null);
  const [prepared, setPrepared] = useState(false);
  const [compiled, setCompiled] = useState(false);
  const [firstLook] = useState(active);
  const current = focus && focus.look === active ? focus : null;

  // pointer parallax, drag to turn, scroll progress, visibility
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const c = controls.current;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let lastX = 0;
    let lastT = 0;
    let downX = 0;

    const move = (e: PointerEvent) => {
      if (fine) {
        c.px = (e.clientX / window.innerWidth) * 2 - 1;
        c.py = (e.clientY / window.innerHeight) * 2 - 1;
      }
      if (!c.dragging) return;
      const dx = e.clientX - lastX;
      const now = performance.now();
      const rad = dx * 0.009;
      c.dragDelta += rad;
      const dt = Math.max(1, now - lastT) / 1000;
      c.spin = THREE.MathUtils.clamp(rad / dt, -6, 6);
      lastX = e.clientX;
      lastT = now;
      if (Math.abs(e.clientX - downX) > 4) el.style.cursor = "grabbing";
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      c.dragging = true;
      lastX = downX = e.clientX;
      lastT = performance.now();
      c.spin = 0;
    };
    const up = () => {
      if (!c.dragging) return;
      c.dragging = false;
      if (performance.now() - lastT > 80) c.spin = 0; // released after holding still
      el.style.cursor = "";
    };
    const hero = el.closest("section") ?? el;
    const scroll = () => {
      const r = hero.getBoundingClientRect();
      c.scroll = THREE.MathUtils.clamp(-r.top / Math.max(1, r.height), 0, 1);
    };
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => {
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      window.removeEventListener("scroll", scroll);
    };
  }, []);

  // build textures and geometry in small steps before the canvas mounts
  useEffect(() => {
    let live = true;
    const id = looks[firstLook].id;
    prepare(id, models.includes(id)).then(() => live && setPrepared(true), onFail);
    return () => {
      live = false;
    };
  }, [firstLook, models, onFail]);

  // Esc leaves a close-up
  useEffect(() => {
    if (!current) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setFocus(null);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [current]);

  const markCompiled = useCallback(() => setCompiled(true), []);
  const balls = prepared ? getBalls(looks[active].id, models) : [];

  return (
    <div ref={wrap} className="absolute inset-0 touch-pan-y select-none">
      <div className="absolute inset-0" role="img" aria-label={label}>
        <Boundary onFail={onFail}>
        {prepared && <Canvas
          shadows="percentage"
          dpr={low ? 1 : [1, 2]}
          frameloop={inView && compiled ? "always" : "never"}
          camera={{ fov: 26, near: 0.1, far: 40, position: [0, 1.2, 6] }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
          onCreated={({ gl }) => {
            // software renderers (no GPU) cannot run the scene smoothly: keep the SVG form
            const ctx = gl.getContext();
            const info = ctx.getExtension("WEBGL_debug_renderer_info");
            const renderer = info ? String(ctx.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
            if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) {
              onFail();
              return;
            }
            gl.setClearColor(0x000000, 0);
            // shader error queries force the page to wait for every compile; only useful while developing
            gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
            gl.domElement.addEventListener("webglcontextlost", onFail, { once: true });
          }}
          onPointerMissed={() => setFocus(null)}
        >
          <Scene
            active={active}
            measure={measure}
            models={models}
            effects={!low}
            focus={current}
            controls={controls}
            api={api}
            onFocus={setFocus}
            onReady={onReady}
            onDecline={() => setLow(true)}
            labels={labels}
            compiled={compiled}
            onCompiled={markCompiled}
          />
        </Canvas>}
        </Boundary>
      </div>

      {/* measurement labels (positioned by the scene) */}
      <div className="pointer-events-none absolute inset-0 z-[15] overflow-hidden" aria-hidden="true">
        {RINGS.map((r, i) => (
          <div
            key={r.label}
            ref={(d) => {
              labels.current[i] = d;
            }}
            className="caps-sm absolute top-0 left-0 whitespace-nowrap text-mute"
            style={{ opacity: 0 }}
          >
            <span className="mr-2 inline-block h-px w-6 bg-mute/60 align-middle" />
            {r.label}
            {i === RINGS.length - 1 && (
              <span className="mt-1 block pl-8 opacity-80">
                {formMeasurements.unit.toUpperCase()} · {formMeasurements.note}
              </span>
            )}
          </div>
        ))}
      </div>

      {/* keyboard route to the close-ups */}
      {balls.length > 0 && (
        <ul className="absolute top-4 left-[var(--gutter)] z-30 flex flex-col gap-1" aria-label="Details">
          {balls.map((b, i) => (
            <li key={i}>
              <button
                type="button"
                className="caps sr-only bg-paper px-3 py-2 focus:not-sr-only focus:block"
                onClick={() => api.current?.focusBall(i)}
              >
                Close-up: {b.title}
              </button>
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {current && (
          <motion.div
            key={`${current.look}-${current.index}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.6, ease: QUIET }}
            className="absolute top-6 left-[var(--gutter)] z-30 max-w-[16rem] border border-line bg-paper px-5 py-4 md:top-auto md:bottom-28 md:left-1/2 md:-translate-x-1/2 md:text-center"
            role="status"
          >
            <p className="caps-sm text-mute">Detail</p>
            <p className="serif mt-1 text-[19px] leading-snug">{current.ball.title}</p>
            <p className="caps mt-2 text-mute">{current.ball.caption}</p>
            <button type="button" className="caps link-line mt-3 py-1" onClick={() => setFocus(null)}>
              Back <span className="text-mute">(Esc)</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
