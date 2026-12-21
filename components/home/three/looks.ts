/**
 * Procedural garments for the six looks, built as shells slightly larger than the form.
 * Shapes follow the product details in data/products.ts (no invented features).
 */
import * as THREE from "three";
import {
  WAIST_Y, buildCuff, buildEdge, buildSeam, buildShell, buildSweep, gather, shellNormal, shellPoint,
  sleeveCurve, type ShellOptions,
} from "./geometry";
import type { Surface } from "./materials";

export interface BuiltMesh { geo: THREE.BufferGeometry; surface: Surface }
export interface Ball { position: THREE.Vector3; normal: THREE.Vector3; r: number; title: string; caption: string }
export interface BuiltLook { meshes: BuiltMesh[]; balls: Ball[]; snaps: { position: THREE.Vector3; normal: THREE.Vector3 }[]; y0: number; y1: number }

const NECK_EDGE = 0.737;

// ----- pieces -----

const vNeck = (depth: number) => (theta: number): number => {
  const a = Math.abs(theta);
  const tv = 0.62;
  return a < tv ? depth + (NECK_EDGE - depth) * (a / tv) ** 0.9 : NECK_EDGE;
};

function jacket(top: (t: number) => number, hem: number, off = 0.012): ShellOptions {
  return { fit: "jacket", off, range: (t) => [hem, top(t)] };
}

function pencil(off: number, opts: { slit?: boolean; extra?: ShellOptions["extra"]; hem?: number } = {}): ShellOptions {
  const hem = opts.hem ?? -0.3;
  return {
    fit: "skirt",
    off,
    extra: opts.extra,
    range: (t) => {
      let y0 = hem;
      if (opts.slit) {
        const d = Math.abs(Math.abs(t) - Math.PI);
        y0 += 0.13 * Math.max(0, 1 - d / 0.045);
      }
      return [y0, WAIST_Y + 0.005];
    },
  };
}

function belt(off: number, y = WAIST_Y): ShellOptions {
  return { fit: "body", off, range: () => [y - 0.014, y + 0.014], segV: 6 };
}

const funnel: ShellOptions = {
  off: 0.012,
  p: 2,
  wd: (y) => {
    const t = (y - 0.722) / 0.11;
    return [0.086 - 0.01 * t, 0.075 - 0.008 * t];
  },
  range: () => [0.722, 0.832],
  segV: 24,
};

function knit(): ShellOptions {
  return { fit: "body", off: 0.004, range: () => [0.24, 0.742] };
}

// ----- builders -----

function shell(out: BuiltMesh[], surface: Surface, o: ShellOptions, edges: { top?: number; bottom?: number } = {}) {
  out.push({ geo: buildShell(o), surface });
  if (edges.top) out.push({ geo: buildEdge(o, "top", edges.top), surface });
  if (edges.bottom) out.push({ geo: buildEdge(o, "bottom", edges.bottom), surface });
}

function sleeves(out: BuiltMesh[], surface: Surface, r0: number, r1: number, opts: { end?: number; spread?: number; cuff?: number } = {}) {
  const curves = ([1, -1] as const).map((s) => sleeveCurve(s, opts.end, opts.spread));
  for (const c of curves) {
    out.push({ geo: buildSweep(c, (t) => r0 + (r1 - r0) * t ** 0.8), surface });
    if (opts.cuff) out.push({ geo: buildCuff(c, r1, opts.cuff), surface });
  }
  return curves;
}

function on(o: ShellOptions, theta: number, y: number, r: number, title: string, caption: string): Ball {
  const n = shellNormal(o, theta, y);
  const position = shellPoint(o, theta, y).addScaledVector(n, r * 0.6);
  return { position, normal: n, r, title, caption };
}

const BUILDERS: Record<string, () => BuiltLook> = {
  // 01: ice collarless V-neck jacket, ice pencil skirt
  "look-01": () => {
    const m: BuiltMesh[] = [];
    const j = jacket(vNeck(0.45), 0.17);
    shell(m, "leather-ice", pencil(0.008, { slit: true }), { top: 0.003 });
    shell(m, "leather-ice", j, { top: 0.0028, bottom: 0.0025 });
    m.push({ geo: buildSeam(j, 0, 0.17, 0.45, 0.0016), surface: "leather-ice" });
    sleeves(m, "leather-ice", 0.052, 0.04, { cuff: 0.0025 });
    return {
      meshes: m,
      balls: [on(j, 0, 0.425, 0.011, "Single steel-ball button", "Collarless V-neck jacket, ice leather")],
      snaps: [],
      y0: -0.3,
      y1: 0.75,
    };
  },

  // 02: ice funnel-collar jacket, steel-ball belt, ice pencil skirt
  "look-02": () => {
    const m: BuiltMesh[] = [];
    const j = jacket(() => NECK_EDGE, 0.17);
    shell(m, "leather-ice", pencil(0.008, { slit: true }), { top: 0.003 });
    shell(m, "leather-ice", j, { bottom: 0.0025 });
    shell(m, "leather-ice", funnel, { top: 0.003 });
    m.push({ geo: buildSeam(j, 0, 0.17, 0.73, 0.0016), surface: "leather-ice" });
    m.push({ geo: buildSeam(funnel, 0, 0.722, 0.832, 0.0016), surface: "leather-ice" });
    const b = belt(0.022);
    shell(m, "leather-ivory", b, { top: 0.0015, bottom: 0.0015 });
    const curves = sleeves(m, "leather-ice", 0.052, 0.04, { cuff: 0.0025 });
    const cuffBalls = curves.map((c, i) => {
      const end = c.getPointAt(1);
      const n = new THREE.Vector3(i === 0 ? 1 : -1, 0, 0.35).normalize();
      return {
        position: end.clone().add(new THREE.Vector3(0, 0.02, 0)).addScaledVector(n, 0.043),
        normal: n,
        r: 0.0065,
        title: "Steel-ball cuff fastening",
        caption: "Funnel-collar jacket, ice leather",
      };
    });
    return {
      meshes: m,
      balls: [
        on(b, -0.2, WAIST_Y, 0.0072, "Steel-ball stud fastening", "Steel-ball belt, ivory leather"),
        on(b, -0.09, WAIST_Y, 0.0056, "Steel-ball stud fastening", "Steel-ball belt, ivory leather"),
        ...cuffBalls,
      ],
      snaps: [],
      y0: -0.3,
      y1: 0.84,
    };
  },

  // 03: marl knit top, ice pencil skirt, steel-ball belt
  "look-03": () => {
    const m: BuiltMesh[] = [];
    const k = knit();
    shell(m, "knit", k, { top: 0.0055 });
    sleeves(m, "knit", 0.044, 0.03, { end: 0.06, spread: 0.205, cuff: 0.004 });
    shell(m, "leather-ice", pencil(0.009, { slit: true }), { top: 0.003 });
    const b = belt(0.016, WAIST_Y - 0.008);
    shell(m, "leather-ivory", b, { top: 0.0015, bottom: 0.0015 });
    return {
      meshes: m,
      balls: [
        on(b, -0.2, WAIST_Y - 0.008, 0.0072, "Steel-ball stud fastening", "Steel-ball belt, ivory leather"),
        on(b, -0.09, WAIST_Y - 0.008, 0.0056, "Steel-ball stud fastening", "Steel-ball belt, ivory leather"),
      ],
      snaps: [],
      y0: -0.3,
      y1: 0.75,
    };
  },

  // 04: marl knit top, black pencil skirt gathered at the back with a steel stud
  "look-04": () => {
    const m: BuiltMesh[] = [];
    const k = knit();
    shell(m, "knit", k, { top: 0.0055 });
    sleeves(m, "knit", 0.044, 0.03, { end: 0.06, spread: 0.205, cuff: 0.004 });
    const s = pencil(0.009, { extra: gather(Math.PI, 0.02, 0.009, 7, 0.13) });
    shell(m, "leather-black", s, { top: 0.003 });
    return {
      meshes: m,
      balls: [on(s, Math.PI, 0.02, 0.0095, "Back gathered with a steel stud", "Pencil skirt, black leather")],
      snaps: [],
      y0: -0.3,
      y1: 0.75,
    };
  },

  // 05: black leather collarless jacket with a snap front, black pencil skirt
  "look-05": () => {
    const m: BuiltMesh[] = [];
    const s = pencil(0.008, { extra: gather(Math.PI, 0.02, 0.009, 7, 0.13) });
    shell(m, "leather-black", s, { top: 0.003 });
    const scoop = (t: number) => NECK_EDGE - 0.032 * Math.exp(-((t / 0.55) ** 2));
    const j = jacket(scoop, 0.14, 0.013);
    shell(m, "leather-black", j, { top: 0.003, bottom: 0.0028 });
    m.push({ geo: buildSeam(j, 0, 0.14, 0.705, 0.0016), surface: "leather-black" });
    sleeves(m, "leather-black", 0.053, 0.041, { cuff: 0.0028 });
    const snaps = [0.64, 0.53, 0.42, 0.31, 0.2].map((y) => {
      const n = shellNormal(j, 0, y);
      return { position: shellPoint(j, 0, y).addScaledVector(n, 0.002), normal: n };
    });
    return {
      meshes: m,
      balls: [on(s, Math.PI, 0.02, 0.0095, "Back gathered with a steel stud", "Pencil skirt, black leather")],
      snaps,
      y0: -0.3,
      y1: 0.75,
    };
  },

  // 06: ivory collarless jacket, ivory skirt gathered at the front to a steel ball
  // TODO(designer): confirm whether the jacket is the ice V-neck jacket or an ivory variant (see data/products.ts).
  "look-06": () => {
    const m: BuiltMesh[] = [];
    const gy = 0.07;
    const s: ShellOptions = {
      ...pencil(0.009, { extra: gather(0, gy, 0.014, 9, 0.17), hem: -0.27 }),
    };
    const baseRange = s.range;
    s.range = (t) => {
      const [y0, y1] = baseRange(t);
      return [y0 + 0.035 * Math.exp(-((t / 0.5) ** 2)), y1];
    };
    shell(m, "leather-ivory", s, { top: 0.003 });
    const j = jacket(vNeck(0.47), 0.19);
    shell(m, "leather-ivory", j, { top: 0.0028, bottom: 0.0025 });
    m.push({ geo: buildSeam(j, 0, 0.19, 0.47, 0.0016), surface: "leather-ivory" });
    sleeves(m, "leather-ivory", 0.052, 0.04, { cuff: 0.0025 });
    return {
      meshes: m,
      balls: [
        on(j, 0, 0.44, 0.011, "Single steel-ball button", "Collarless jacket, ivory leather"),
        on(s, 0, gy, 0.014, "Front gathered to a steel ball", "Gathered skirt, ivory leather"),
      ],
      snaps: [],
      y0: -0.27,
      y1: 0.75,
    };
  },
};

const built = new Map<string, BuiltLook>();
export function buildLook(id: string): BuiltLook {
  let l = built.get(id);
  if (!l) {
    l = (BUILDERS[id] ?? BUILDERS["look-01"])();
    built.set(id, l);
  }
  return l;
}

