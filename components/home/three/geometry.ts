/**
 * Procedural geometry for the 3D dress form and its garments.
 * Units are metres. Torso space: y = 0 at the bottom of the torso, +z is the front.
 */
import * as THREE from "three";

type Keys = readonly (readonly [number, number])[];

/** Smooth (Hermite / Catmull-Rom) interpolation through keyed values. */
function curve(keys: Keys) {
  const n = keys.length;
  return (y: number) => {
    if (y <= keys[0][0]) return keys[0][1];
    if (y >= keys[n - 1][0]) return keys[n - 1][1];
    let i = 0;
    while (y > keys[i + 1][0]) i++;
    const [x1, v1] = keys[i];
    const [x2, v2] = keys[i + 1];
    const h = x2 - x1;
    const [x0, v0] = i > 0 ? keys[i - 1] : [x1 - h, v1];
    const [x3, v3] = i + 2 < n ? keys[i + 2] : [x2 + h, v2];
    const m1 = ((v2 - v0) / (x2 - x0)) * h;
    const m2 = ((v3 - v1) / (x3 - x1)) * h;
    const t = (y - x1) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * v1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * v2 + (t3 - t2) * m2;
  };
}

export const HIP_Y = 0.13;
export const WAIST_Y = 0.33;
export const BUST_Y = 0.52;
export const NECK_TOP = 0.82;
/** Height of the torso bottom above the floor. */
export const TORSO_BASE = 0.92;

// Half-width (x) and half-depth (z) of the torso cross-section.
// Hip 90 / waist 64 / bust 84 cm circumference, matching formMeasurements.
const W = curve([
  [0.0, 0.128], [0.03, 0.145], [HIP_Y, 0.155], [0.23, 0.136], [WAIST_Y, 0.112], [0.43, 0.128],
  [BUST_Y, 0.146], [0.6, 0.158], [0.655, 0.176], [0.69, 0.164], [0.715, 0.118], [0.735, 0.072],
  [0.752, 0.053], [NECK_TOP, 0.048],
]);
const D = curve([
  [0.0, 0.1], [0.03, 0.115], [HIP_Y, 0.125], [0.23, 0.108], [WAIST_Y, 0.09], [0.43, 0.102],
  [BUST_Y, 0.112], [0.6, 0.108], [0.655, 0.097], [0.69, 0.088], [0.715, 0.072], [0.735, 0.06],
  [0.752, 0.05], [NECK_TOP, 0.046],
]);
// Superellipse exponent: squarer through the shoulders.
const P = curve([[0, 2], [0.5, 2.05], [0.62, 2.5], [0.69, 2.6], [0.73, 2.1], [NECK_TOP, 2]]);

function bust(theta: number, y: number) {
  const c = Math.cos(theta);
  if (c <= 0) return 0;
  const vertical = Math.exp(-(((y - 0.515) / 0.07) ** 2));
  const cleavage = 1 - 0.3 * Math.exp(-((theta / 0.16) ** 2));
  return 0.016 * vertical * c ** 1.6 * cleavage;
}

export type Fit = "body" | "jacket" | "skirt";

/** Width and depth of the surface at height y for a given fit. */
export function sectionWD(y: number, fit: Fit): [number, number] {
  if (fit === "skirt" && y < HIP_Y) {
    const t = HIP_Y - y;
    return [W(HIP_Y) - t * 0.075, D(HIP_Y) - t * 0.045];
  }
  if (fit === "jacket" && y < BUST_Y && y > HIP_Y) {
    // a jacket skims the waist rather than following it
    const k = (BUST_Y - y) / (BUST_Y - HIP_Y);
    const lw = W(BUST_Y) + (W(HIP_Y) - W(BUST_Y)) * k;
    const ld = D(BUST_Y) + (D(HIP_Y) - D(BUST_Y)) * k;
    return [W(y) + Math.max(0, lw - W(y)) * 0.55, D(y) + Math.max(0, ld - D(y)) * 0.55];
  }
  return [W(y), D(y)];
}

export interface ShellOptions {
  fit?: Fit;
  /** Offset from the form surface, metres. */
  off: number;
  /** Bottom and top of the shell for a given angle (theta = 0 is centre front). */
  range: (theta: number) => [number, number];
  /** Extra outward displacement (folds, gathers). */
  extra?: (theta: number, y: number) => number;
  /** Override width/depth (collars). */
  wd?: (y: number) => [number, number];
  /** Override superellipse exponent. */
  p?: number;
  segU?: number;
  segV?: number;
}

/** Point on a shell around the form. */
export function shellPoint(o: ShellOptions, theta: number, y: number, out = new THREE.Vector3()) {
  const [w0, d0] = o.wd ? o.wd(y) : sectionWD(y, o.fit ?? "body");
  const ex = o.off + (o.extra ? o.extra(theta, y) : 0);
  const w = w0 + ex;
  const d = d0 + ex;
  const e = 2 / (o.p ?? P(y));
  const s = Math.sin(theta);
  const c = Math.cos(theta);
  out.set(w * Math.sign(s) * Math.abs(s) ** e, y, d * Math.sign(c) * Math.abs(c) ** e + (o.wd ? 0 : bust(theta, y)));
  return out;
}

/** Outward normal at a shell point (finite differences). */
export function shellNormal(o: ShellOptions, theta: number, y: number, out = new THREE.Vector3()) {
  const a = shellPoint(o, theta - 0.002, y);
  const b = shellPoint(o, theta + 0.002, y);
  const c = shellPoint(o, theta, y - 0.002);
  const d = shellPoint(o, theta, y + 0.002);
  const du = b.sub(a);
  const dv = d.sub(c);
  return out.crossVectors(du, dv).normalize();
}

/** Average the normals along a duplicated seam so it doesn't show. */
function fixSeam(geo: THREE.BufferGeometry, rows: number, cols: number, colMajorRings: boolean) {
  const n = geo.getAttribute("normal") as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let r = 0; r <= rows; r++) {
    const a = colMajorRings ? r * (cols + 1) : r;
    const b = colMajorRings ? r * (cols + 1) + cols : cols * (rows + 1) + r;
    v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, v.x, v.y, v.z);
    n.setXYZ(b, v.x, v.y, v.z);
  }
  n.needsUpdate = true;
}

/** Shell surface around the form, seam at the centre back. UVs are in metres. */
export function buildShell(o: ShellOptions) {
  const segU = o.segU ?? 160;
  const segV = o.segV ?? 90;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= segU; i++) {
    const theta = -Math.PI + (i / segU) * Math.PI * 2;
    const [y0, y1] = o.range(theta);
    for (let j = 0; j <= segV; j++) {
      const y = y0 + ((y1 - y0) * j) / segV;
      shellPoint(o, theta, y, p);
      pos.push(p.x, p.y, p.z);
      uv.push((i / segU) * 0.9, y);
    }
  }
  const col = segV + 1;
  for (let i = 0; i < segU; i++) {
    for (let j = 0; j < segV; j++) {
      const a = i * col + j;
      const b = (i + 1) * col + j;
      const c = (i + 1) * col + j + 1;
      const d = i * col + j + 1;
      idx.push(a, b, c, a, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  fixSeam(geo, segV, segU, false);
  return geo;
}

/** A thin tube along the top or bottom edge of a shell (bindings, hems, necklines). */
export function buildEdge(o: ShellOptions, which: "top" | "bottom", radius: number, out = 0.0015) {
  const pts: THREE.Vector3[] = [];
  const steps = 220;
  for (let i = 0; i < steps; i++) {
    const theta = -Math.PI + (i / steps) * Math.PI * 2;
    const [y0, y1] = o.range(theta);
    const y = which === "top" ? y1 : y0;
    pts.push(shellPoint({ ...o, off: o.off + out }, theta, y));
  }
  const curveLoop = new THREE.CatmullRomCurve3(pts, true, "centripetal");
  return new THREE.TubeGeometry(curveLoop, 360, radius, 6, true);
}

/** A tube along a vertical line on a shell (centre-front seams). */
export function buildSeam(o: ShellOptions, theta: number, y0: number, y1: number, radius: number) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) pts.push(shellPoint({ ...o, off: o.off + 0.001 }, theta, y0 + ((y1 - y0) * i) / 24));
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, radius, 5, false);
}

/** Tapered tube swept along a curve (sleeves). Optional flattening across the binormal. */
export function buildSweep(curve3: THREE.Curve<THREE.Vector3>, radius: (t: number) => number, flat = 0.82, segs = 64, radial = 28) {
  const frames = curve3.computeFrenetFrames(segs, false);
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const len = curve3.getLength();
  const p = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    curve3.getPointAt(t, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const r = radius(t);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const cx = Math.cos(a) * r;
      const sy = Math.sin(a) * r * flat;
      pos.push(p.x + N.x * cx + B.x * sy, p.y + N.y * cx + B.y * sy, p.z + N.z * cx + B.z * sy);
      uv.push((j / radial) * 2 * Math.PI * r, t * len);
    }
  }
  const col = radial + 1;
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * col + j;
      const b = i * col + j + 1;
      const c = (i + 1) * col + j + 1;
      const d = (i + 1) * col + j;
      idx.push(a, b, c, a, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  fixSeam(geo, segs, radial, true);
  return geo;
}

/** Cuff ring at the end of a sweep. */
export function buildCuff(curve3: THREE.Curve<THREE.Vector3>, r: number, tube: number, flat = 0.82) {
  const frames = curve3.computeFrenetFrames(64, false);
  const p = curve3.getPointAt(1);
  const N = frames.normals[64];
  const B = frames.binormals[64];
  const pts: THREE.Vector3[] = [];
  for (let j = 0; j < 48; j++) {
    const a = (j / 48) * Math.PI * 2;
    pts.push(p.clone().addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r * flat));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, tube, 6, true);
}

/** Hanging sleeve path from the shoulder, mirrored for the left side. */
export function sleeveCurve(side: 1 | -1, end = 0.08, spread = 0.215) {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.14 * side, 0.668, -0.004),
    new THREE.Vector3(0.19 * side, 0.61, 0.0),
    new THREE.Vector3((spread - 0.002) * side, 0.46, 0.01),
    new THREE.Vector3(spread * side, 0.28, 0.018),
    new THREE.Vector3((spread - 0.004) * side, end, 0.024),
  ]);
}

/** Wrap an angle difference into [-pi, pi]. */
export function wrap(a: number) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/** Radiating folds drawn into a point (gathers). */
export function gather(theta0: number, y0: number, amp: number, folds: number, reach = 0.16) {
  return (theta: number, y: number) => {
    const du = wrap(theta - theta0) * 0.16;
    const dv = y - y0;
    const d = Math.hypot(du, dv);
    const ang = Math.atan2(dv, du);
    const fade = Math.exp(-d / reach);
    const near = Math.min(1, d / 0.035);
    return amp * Math.sin(ang * folds) * fade * near + amp * 0.9 * Math.exp(-((d / 0.028) ** 2));
  };
}

/** Superellipse ring around the form at height y (measurement rings). */
export function ringPoints(y: number, off: number, n = 160) {
  const o: ShellOptions = { off, range: () => [0, 1] };
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) pts.push(shellPoint(o, -Math.PI + (i / n) * Math.PI * 2, y));
  return pts;
}

let torso: THREE.BufferGeometry | null = null;
/** The bare form (built once). */
export const torsoGeometry = () => (torso ??= buildShell({ fit: "body", off: 0, range: () => [0, NECK_TOP], segU: 128, segV: 110 }));
