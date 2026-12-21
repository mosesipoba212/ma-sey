/**
 * Materials and small procedural textures (generated once in memory, nothing to download),
 * plus the dissolve patch used for look changes.
 */
import * as THREE from "three";

// ---------- procedural textures ----------

function rand(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Tileable value noise, periods in cells across the tile. */
function valueNoise(size: number, px: number, py: number, seed: number) {
  const r = rand(seed);
  const grid = Float32Array.from({ length: px * py }, r);
  const out = new Float32Array(size * size);
  const sm = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * py;
    const iy = Math.floor(fy);
    const ty = sm(fy - iy);
    const y0 = iy % py;
    const y1 = (iy + 1) % py;
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * px;
      const ix = Math.floor(fx);
      const tx = sm(fx - ix);
      const x0 = ix % px;
      const x1 = (ix + 1) % px;
      const a = grid[y0 * px + x0] + (grid[y0 * px + x1] - grid[y0 * px + x0]) * tx;
      const b = grid[y1 * px + x0] + (grid[y1 * px + x1] - grid[y1 * px + x0]) * tx;
      out[y * size + x] = a + (b - a) * ty;
    }
  }
  return out;
}

/** Tileable Voronoi crease height (pebbled leather). */
function pebble(size: number, cells: number, seed: number) {
  const r = rand(seed);
  const pts = Array.from({ length: cells * cells }, () => [r(), r()]);
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells;
      const fy = (y / size) * cells;
      const cx = Math.floor(fx);
      const cy = Math.floor(fy);
      let f1 = 9;
      let f2 = 9;
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          const gx = cx + ox;
          const gy = cy + oy;
          const pt = pts[(((gy % cells) + cells) % cells) * cells + (((gx % cells) + cells) % cells)];
          const d = Math.hypot(gx + pt[0] - fx, gy + pt[1] - fy);
          if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
        }
      }
      const edge = Math.min(1, (f2 - f1) / 0.22);
      out[y * size + x] = Math.sqrt(edge) * (1 - f1 * 0.25);
    }
  }
  return out;
}

function dataTexture(bytes: Uint8Array, size: number, srgb: boolean) {
  const t = new THREE.DataTexture(bytes, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

function normalFromHeight(h: Float32Array, size: number, strength: number) {
  const bytes = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const ny = (at(x, y + 1) - at(x, y - 1)) * strength;
      const l = Math.hypot(nx, ny, 1);
      const i = (y * size + x) * 4;
      bytes[i] = ((nx / l) * 0.5 + 0.5) * 255;
      bytes[i + 1] = ((ny / l) * 0.5 + 0.5) * 255;
      bytes[i + 2] = ((1 / l) * 0.5 + 0.5) * 255;
      bytes[i + 3] = 255;
    }
  }
  return dataTexture(bytes, size, false);
}

function colourTexture(size: number, fn: (x: number, y: number) => [number, number, number]) {
  const bytes = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const [r, g, b] = fn(x, y);
      const i = (y * size + x) * 4;
      bytes[i] = r;
      bytes[i + 1] = g;
      bytes[i + 2] = b;
      bytes[i + 3] = 255;
    }
  }
  return dataTexture(bytes, size, true);
}

const S = 256;

const knitHeight = once(() => {
  const h = new Float32Array(S * S);
  const kn = valueNoise(S, 64, 64, 11);
  const cols = 32;
  const rows = 40;
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const u = (x / S) * cols;
      const fu = u - Math.floor(u);
      const q = ((y / S) * rows + Math.abs(fu - 0.5) * 1.1) % 1;
      h[y * S + x] = Math.sin(Math.PI * q) ** 0.8 * Math.sin(Math.PI * fu) ** 0.5 * 0.9 + kn[y * S + x] * 0.1;
    }
  }
  return h;
});

const woodHeight = once(() => {
  const w1 = valueNoise(S, 6, 2, 31);
  const w2 = valueNoise(S, 40, 4, 32);
  const h = new Float32Array(S * S);
  for (let i = 0; i < S * S; i++) {
    const x = i % S;
    h[i] = Math.sin(((x / S) * 14 + w1[i] * 3.2) * Math.PI * 2) * 0.5 + 0.5 + w2[i] * 0.25;
  }
  return h;
});

/** Each texture is generated the first time it is needed (see prepare.ts). */
const MAKERS = {
  // pebbled leather grain with a little low-frequency variation
  leather: () => {
    const peb = pebble(S, 36, 7);
    const lv = valueNoise(S, 16, 16, 3);
    return normalFromHeight(peb.map((v, i) => v * 0.85 + lv[i] * 0.15), S, 1.4);
  },
  // knit: columns of V stitches
  knit: () => normalFromHeight(knitHeight(), S, 3.0),
  // marl colour: light and dark fibres, stretched along the courses
  marl: () => {
    const kh = knitHeight();
    const m1 = valueNoise(S, 96, 12, 21);
    const m2 = valueNoise(S, 160, 24, 22);
    return colourTexture(S, (x, y) => {
      const i = y * S + x;
      const k = Math.min(1, Math.max(0, (m1[i] * 0.6 + m2[i] * 0.4 - 0.3) / 0.4));
      const c = (128 + k * 74) * (0.88 + kh[i] * 0.12);
      return [c, c + 1, c + 3];
    });
  },
  // linen weave for the form cover
  linen: () => {
    const ln = valueNoise(S, 32, 32, 5);
    const h = new Float32Array(S * S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const a = Math.sin((x / S) * Math.PI * 2 * 48);
        const b = Math.sin((y / S) * Math.PI * 2 * 48);
        h[y * S + x] = (a * (b > 0 ? 1 : 0.4) + b * (a > 0 ? 0.4 : 1)) * 0.35 + ln[y * S + x] * 0.3;
      }
    }
    return normalFromHeight(h, S, 0.8);
  },
  // wood: long grain running along v
  wood: () => {
    const h = woodHeight();
    return colourTexture(S, (x, y) => {
      const k = Math.min(1, Math.max(0, h[y * S + x] / 1.25));
      return [176 + k * 30, 140 + k * 26, 104 + k * 20];
    });
  },
  woodNormal: () => normalFromHeight(woodHeight(), S, 0.9),
};

export type TextureName = keyof typeof MAKERS;
const cache = new Map<TextureName, THREE.DataTexture>();
export function tex(name: TextureName) {
  let t = cache.get(name);
  if (!t) {
    t = MAKERS[name]();
    cache.set(name, t);
  }
  return t;
}

function once<T>(fn: () => T) {
  let v: T | undefined;
  return () => (v ??= fn());
}

// ---------- dissolve ----------

export interface Dissolve {
  /** Normalised height (0 bottom, 1 top) below which the surface is cut away. */
  uLow: { value: number };
  /** Normalised height above which the surface is cut away. */
  uHigh: { value: number };
  /** World-space bottom and top of the object, for normalising. */
  uY0: { value: number };
  uY1: { value: number };
}

export const makeDissolve = (y0: number, y1: number, low = -1, high = 2): Dissolve => ({
  uLow: { value: low },
  uHigh: { value: high },
  uY0: { value: y0 },
  uY1: { value: y1 },
});

const GLSL_HEAD = /* glsl */ `
uniform float uLow;
uniform float uHigh;
uniform float uY0;
uniform float uY1;
varying vec3 vDWorld;
float dHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float dNoise(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dHash(i), dHash(i + vec3(1,0,0)), f.x), mix(dHash(i + vec3(0,1,0)), dHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(dHash(i + vec3(0,0,1)), dHash(i + vec3(1,0,1)), f.x), mix(dHash(i + vec3(0,1,1)), dHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}
`;

const GLSL_CUT = /* glsl */ `
  float dN = dNoise(vDWorld * 24.0) * 0.65 + dNoise(vDWorld * 70.0) * 0.35;
  float dK = (vDWorld.y - uY0) / (uY1 - uY0) + (dN - 0.5) * 0.16;
  if (dK < uLow || dK > uHigh) discard;
  float dEdge = 1.0 - smoothstep(0.0, 0.018, min(dK - uLow, uHigh - dK));
`;

/** Patch a built-in material so it dissolves with the given uniforms. */
export function applyDissolve<M extends THREE.Material>(mat: M, u: Dissolve, edgeTint = true): M {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, u);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vDWorld;")
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
  vec4 dW = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    dW = instanceMatrix * dW;
  #endif
  vDWorld = (modelMatrix * dW).xyz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${GLSL_HEAD}`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${GLSL_CUT}`);
    if (edgeTint) {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        "#include <color_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.955, 0.945), dEdge * 0.85);",
      );
    }
  };
  mat.customProgramCacheKey = () => (edgeTint ? "ms-dissolve-tint" : "ms-dissolve");
  return mat;
}

/** Depth material that respects the dissolve, so shadows match what is visible. */
export function dissolveDepth(u: Dissolve) {
  return applyDissolve(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), u, false);
}

// ---------- palette ----------

export const COLOURS = {
  ice: "#dfe7e6",
  ivory: "#eeebe3",
  black: "#141414",
  marl: "#ffffff", // tinted by the marl map
  linen: "#ece8df",
  steel: "#e4e7ea",
} as const;

export type Surface = "leather-ice" | "leather-ivory" | "leather-black" | "knit";

export function garmentMaterial(kind: Surface, u: Dissolve) {
  if (kind === "knit") {
    const m = new THREE.MeshPhysicalMaterial({
      color: COLOURS.marl,
      map: tex("marl"),
      roughness: 0.94,
      sheen: 1,
      sheenRoughness: 0.55,
      sheenColor: new THREE.Color("#d8dadc"),
      normalMap: tex("knit"),
      normalScale: new THREE.Vector2(0.7, 0.7),
      side: THREE.DoubleSide,
    });
    setRepeat(m, 1 / 0.05);
    return applyDissolve(m, u);
  }
  const colour = kind === "leather-ice" ? COLOURS.ice : kind === "leather-ivory" ? COLOURS.ivory : COLOURS.black;
  const m = new THREE.MeshPhysicalMaterial({
    color: colour,
    roughness: kind === "leather-black" ? 0.42 : 0.46,
    clearcoat: 0.3,
    clearcoatRoughness: 0.42,
    sheen: kind === "leather-black" ? 0.15 : 0.25,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color("#ffffff"),
    normalMap: tex("leather"),
    normalScale: new THREE.Vector2(0.16, 0.16),
    side: THREE.DoubleSide,
  });
  setRepeat(m, 1 / 0.075);
  return applyDissolve(m, u);
}

function setRepeat(m: THREE.MeshPhysicalMaterial, r: number) {
  // textures are shared, so clone with their own repeat per material
  if (m.map) { m.map = m.map.clone(); m.map.repeat.set(r, r); m.map.needsUpdate = true; }
  if (m.normalMap) { m.normalMap = m.normalMap.clone(); m.normalMap.repeat.set(r, r); m.normalMap.needsUpdate = true; }
}

export function linenMaterial(u: Dissolve) {
  const m = new THREE.MeshPhysicalMaterial({
    color: COLOURS.linen,
    roughness: 0.9,
    sheen: 0.6,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color("#ffffff"),
    normalMap: tex("linen"),
    normalScale: new THREE.Vector2(0.35, 0.35),
  });
  setRepeat(m, 1 / 0.05);
  return applyDissolve(m, u, false);
}

export function woodMaterial(u: Dissolve) {
  const m = new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    map: tex("wood"),
    normalMap: tex("woodNormal"),
    normalScale: new THREE.Vector2(0.3, 0.3),
    roughness: 0.62,
    clearcoat: 0.18,
    clearcoatRoughness: 0.5,
  });
  return applyDissolve(m, u, false);
}

export function steelMaterial() {
  return new THREE.MeshPhysicalMaterial({ color: COLOURS.steel, metalness: 1, roughness: 0.05, envMapIntensity: 1.25 });
}

export function snapMaterial(u: Dissolve) {
  return applyDissolve(new THREE.MeshPhysicalMaterial({ color: "#2a2a2a", metalness: 0.85, roughness: 0.32 }), u, false);
}
