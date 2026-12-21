"use client";

import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { TORSO_BASE } from "./geometry";
import { buildLook, type Ball } from "./looks";
import { applyDissolve, dissolveDepth, garmentMaterial, makeDissolve, snapMaterial, steelMaterial, type Dissolve, type Surface } from "./materials";
import { clamp01, easeInOut, easeQuiet } from "./ease";

export interface GarmentProps {
  /** Look id, e.g. "look-01". Also the model file name: /models/<look>.glb */
  look: string;
  active: boolean;
  /** Seconds to wait before draping on. */
  delay: number;
  /** True when /public/models/<look>.glb exists (checked at build time). */
  hasModel: boolean;
  onBall?: (ball: Ball, index: number) => void;
}

/** One look on the form: a supplied .glb if there is one, otherwise the procedural version. */
export function Garment(props: GarmentProps) {
  if (!props.hasModel) return <ProceduralGarment {...props} />;
  return (
    <ModelBoundary fallback={<ProceduralGarment {...props} />}>
      <Suspense fallback={null}>
        <ModelGarment {...props} />
      </Suspense>
    </ModelBoundary>
  );
}

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

type Mode = "hidden" | "in" | "shown" | "out";

/** Drape-on / lift-off transition shared by procedural and model garments. */
function useTransition(active: boolean, delay: number, y0: number, y1: number) {
  const group = useRef<THREE.Group>(null);
  const u = useMemo<Dissolve>(() => makeDissolve(0, 1, 1.2, 2), []);
  const st = useRef({ mode: "hidden" as Mode, start: 0, from: 1.2, pending: true, low: 1.2 });

  useEffect(() => {
    st.current.pending = true;
  }, [active]);

  useFrame((state) => {
    const s = st.current;
    const g = group.current;
    if (!g) return;
    const now = state.clock.elapsedTime;
    if (s.pending) {
      s.pending = false;
      if (active && (s.mode === "hidden" || s.mode === "out")) {
        const wasOut = s.mode === "out";
        s.mode = "in";
        s.start = now + (wasOut ? 0 : delay);
        s.from = s.low;
      } else if (!active && (s.mode === "in" || s.mode === "shown")) {
        s.mode = "out";
        s.start = now;
        s.from = s.low;
      }
    }
    let lift = 0;
    let spread = 0;
    if (s.mode === "in") {
      const k = (now - s.start) / 1.25;
      const e = easeQuiet(clamp01(k));
      s.low = s.from + (-0.25 - s.from) * e;
      lift = 0.07 * (1 - e);
      spread = 0.03 * (1 - e);
      if (k >= 1) s.mode = "shown";
    } else if (s.mode === "out") {
      const k = (now - s.start) / 0.95;
      const e = easeInOut(clamp01(k));
      s.low = s.from + (1.2 - s.from) * e;
      lift = 0.05 * e;
      if (k >= 1) s.mode = "hidden";
    } else if (s.mode === "shown") {
      s.low = -0.25;
    } else {
      s.low = 1.2;
    }
    g.visible = s.low < 1.15;
    g.position.y = lift;
    g.scale.set(1 + spread, 1, 1 + spread);
    u.uLow.value = s.low;
    // cut range follows the garment, in world space
    u.uY0.value = TORSO_BASE + y0 + lift;
    u.uY1.value = TORSO_BASE + y1 + lift;
  });

  return { group, u, state: st };
}

const sphere = new THREE.SphereGeometry(1, 48, 32);
const snapGeo = new THREE.CylinderGeometry(0.0058, 0.0058, 0.0026, 24);
const up = new THREE.Vector3(0, 1, 0);

function ProceduralGarment({ look, active, delay, onBall }: GarmentProps) {
  const built = useMemo(() => buildLook(look), [look]);
  const { group, u, state } = useTransition(active, delay, built.y0, built.y1);
  const gl = useThree((s) => s.gl);

  const materials = useMemo(() => {
    const m = new Map<Surface, THREE.Material>();
    for (const { surface } of built.meshes) if (!m.has(surface)) m.set(surface, garmentMaterial(surface, u));
    return m;
  }, [built, u]);
  const depth = useMemo(() => dissolveDepth(u), [u]);
  const steel = useMemo(() => steelMaterial(), []);
  const snaps = useMemo(() => snapMaterial(u), [u]);

  const balls = useRef<THREE.InstancedMesh>(null);
  const snapMesh = useRef<THREE.InstancedMesh>(null);

  // snaps never move: set once
  useEffect(() => {
    const m = snapMesh.current;
    if (!m) return;
    const o = new THREE.Object3D();
    built.snaps.forEach((s, i) => {
      o.position.copy(s.position);
      o.quaternion.setFromUnitVectors(up, s.normal);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [built]);

  // steel balls appear as the drape passes them
  const tmp = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const m = balls.current;
    if (!m || state.current.mode === "hidden") return;
    const low = u.uLow.value;
    built.balls.forEach((b, i) => {
      const yn = (b.position.y - built.y0) / (built.y1 - built.y0);
      const vis = clamp01((yn - low) / 0.06);
      tmp.position.copy(b.position);
      tmp.scale.setScalar(Math.max(1e-4, b.r * vis));
      tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });

  useEffect(
    () => () => {
      materials.forEach((m) => m.dispose());
      depth.dispose();
      steel.dispose();
      snaps.dispose();
    },
    [materials, depth, steel, snaps],
  );

  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6 || e.instanceId === undefined) return;
    e.stopPropagation();
    onBall?.(built.balls[e.instanceId], e.instanceId);
  };

  return (
    <group ref={group} visible={false}>
      {built.meshes.map((m, i) => (
        <mesh key={i} geometry={m.geo} material={materials.get(m.surface)} customDepthMaterial={depth} castShadow receiveShadow />
      ))}
      {built.balls.length > 0 && (
        <instancedMesh
          ref={balls}
          args={[sphere, steel, built.balls.length]}
          userData={{ ball: true }}
          castShadow
          onClick={click}
          onPointerOver={() => (gl.domElement.style.cursor = "pointer")}
          onPointerOut={() => (gl.domElement.style.cursor = "")}
        />
      )}
      {built.snaps.length > 0 && <instancedMesh ref={snapMesh} args={[snapGeo, snaps, built.snaps.length]} castShadow />}
    </group>
  );
}

/**
 * A supplied garment model. Expected in torso space: metres, origin at the bottom of the torso,
 * +Y up, +Z facing front (the procedural garments use the same space).
 */
function ModelGarment({ look, active, delay }: GarmentProps) {
  const { scene } = useGLTF(`/models/${look}.glb`);
  const box = useMemo(() => new THREE.Box3().setFromObject(scene), [scene]);
  const { group, u } = useTransition(active, delay, box.min.y, box.max.y);
  const obj = useMemo(() => {
    const c = scene.clone(true);
    const depth = dissolveDepth(u);
    c.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const patched = mats.map((m) => applyDissolve(m.clone(), u));
      mesh.material = Array.isArray(mesh.material) ? patched : patched[0];
      mesh.customDepthMaterial = depth;
      mesh.castShadow = mesh.receiveShadow = true;
    });
    return c;
  }, [scene, u]);
  return (
    <group ref={group} visible={false}>
      <primitive object={obj} />
    </group>
  );
}
