"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, PerformanceMonitor } from "@react-three/drei";
import { EffectComposer, Noise, ToneMapping } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { formMeasurements, looks } from "@/data/products";
import { BUST_Y, HIP_Y, NECK_TOP, TORSO_BASE, WAIST_Y, ringPoints, torsoGeometry } from "./geometry";
import { Garment } from "./Garment";
import { buildLook, type Ball } from "./looks";
import { dissolveDepth, garmentMaterial, linenMaterial, makeDissolve, snapMaterial, steelMaterial, woodMaterial, type Dissolve } from "./materials";
import { clamp01, damp, easeQuiet } from "./ease";

export interface Controls {
  /** Pointer position in the window, -1..1. */
  px: number;
  py: number;
  dragging: boolean;
  /** Extra spin from dragging, rad/s. */
  spin: number;
  dragDelta: number;
  /** Scroll progress through the hero, 0..1. */
  scroll: number;
}

export interface FocusTarget { look: number; index: number; ball: Ball; position: THREE.Vector3; normal: THREE.Vector3 }

export interface SceneApi { focusBall: (index: number) => void }

interface SceneProps {
  active: number;
  measure: boolean;
  models: string[];
  effects: boolean;
  focus: FocusTarget | null;
  controls: MutableRefObject<Controls>;
  api: MutableRefObject<SceneApi | null>;
  onFocus: (f: FocusTarget | null) => void;
  onReady: () => void;
  onDecline: () => void;
  /** HTML labels for the measurement rings, positioned here each frame. */
  labels: MutableRefObject<(HTMLDivElement | null)[]>;
  /** Called once every shader is compiled (in parallel where the browser supports it). */
  onCompiled: () => void;
  compiled: boolean;
}

/** Frames used to bring in the floor shadow and then the grain pass, each compiling its own shaders. */
const STAGES = 2;
const FORM_TOP = TORSO_BASE + NECK_TOP + 0.06;
const AUTO_SPIN = (Math.PI * 2) / 40; // one turn every 40s
const FOV = 26;
const K = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

export function Scene(props: SceneProps) {
  const { active, measure, models, effects, focus, controls, api, onFocus, onReady, onDecline, labels, onCompiled, compiled } = props;
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const labelOp = useRef(0);
  const proj = useMemo(() => new THREE.Vector3(), []);
  const turn = useRef<THREE.Group>(null);
  const slide = useRef<THREE.Group>(null);
  const formU = useMemo<Dissolve>(() => makeDissolve(0, FORM_TOP, -1, -0.2), []);
  const [hover, setHover] = useState(false);
  const t0 = useRef(-1);
  const [stage, setStage] = useState(0);
  const frames = useRef(0);
  const [introLook] = useState(active);
  const [shown, setShown] = useState<number[]>([active]);
  if (!shown.includes(active)) setShown([...shown, active]);

  const cam = useRef({
    pos: new THREE.Vector3(0, 1.2, 6),
    target: new THREE.Vector3(0, 0.9, 0),
    wantPos: new THREE.Vector3(),
    wantTarget: new THREE.Vector3(),
    slide: 0,
  });
  const { camera } = useThree();

  // studio environment (light panels, no HDR download), in place before anything compiles
  useLayoutEffect(() => {
    const env = studioEnvironment(gl);
    scene.environment = env;
    scene.environmentIntensity = 0.75;
    return () => {
      scene.environment = null;
      env.dispose();
    };
  }, [gl, scene]);

  // compile every material before the first frame, so nothing stalls the page or a later look change
  useEffect(() => {
    let live = true;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => live && onCompiled());
    return () => {
      live = false;
    };
  }, [gl, scene, camera, onCompiled]);

  const focusFrom = (index: number, ball: Ball) => {
    const t = turn.current;
    if (!t) return;
    t.updateMatrixWorld();
    onFocus({
      look: active,
      index,
      ball,
      position: t.localToWorld(ball.position.clone()),
      normal: ball.normal.clone().transformDirection(t.matrixWorld),
    });
  };
  const focusRef = useRef(focusFrom);
  useEffect(() => {
    focusRef.current = focusFrom;
  });
  useEffect(() => {
    api.current = {
      focusBall: (i) => {
        const b = getBalls(looks[active].id, models)[i];
        if (b) focusRef.current(i, b);
      },
    };
  }, [api, active, models]);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const now = state.clock.elapsedTime;
    frames.current++;
    // bring heavy systems in one per frame (each compiles its own shaders), then start the intro
    if (stage < STAGES) {
      setStage(stage + 1);
      return;
    }
    if (t0.current < 0) {
      t0.current = now;
      onReady();
    }
    const t = now - t0.current;
    const c = controls.current;

    // intro: the form rises out of its floor shadow
    formU.uHigh.value = -0.2 + 1.45 * easeQuiet(clamp01((t - 0.3) / 1.8));

    // rotation: slow auto-turn plus drag, frozen during a close-up
    if (turn.current && !focus) {
      if (!c.dragging) c.spin = damp(c.spin, 0, 2.2, dt);
      turn.current.rotation.y += (c.dragging ? 0 : AUTO_SPIN + c.spin) * dt + c.dragDelta;
    }
    c.dragDelta = 0;

    // camera framing: fit the whole form, leave room for the switcher on portrait screens
    const aspect = state.size.width / state.size.height;
    const portrait = aspect < 0.9;
    let dist = portrait ? Math.max(5.1, 1.12 / (aspect * K)) : 4.15;
    const vH = K * dist;
    const ty = portrait ? FORM_TOP + 0.04 * vH - vH / 2 : 0.9;
    const intro = 1 - easeQuiet(clamp01(t / 2.8));
    dist *= 1 + 0.3 * intro + 0.38 * c.scroll;

    const targetSlide = -0.55 * c.scroll * (portrait ? 0.4 : 1);
    cam.current.slide = damp(cam.current.slide, targetSlide, 6, dt);
    if (slide.current) slide.current.position.x = cam.current.slide;

    const { wantPos, wantTarget } = cam.current;
    let lambda = 2.6;
    if (focus) {
      wantTarget.copy(focus.position);
      wantPos.copy(focus.position).addScaledVector(focus.normal, 0.34);
      wantPos.y += 0.03;
      lambda = 3.2;
    } else {
      wantTarget.set(c.px * 0.03, ty, 0);
      wantPos.set(c.px * 0.22, ty + 0.2 - c.py * 0.08, dist);
    }
    const k = 1 - Math.exp(-lambda * dt);
    if (t === 0) {
      cam.current.pos.copy(wantPos);
      cam.current.target.copy(wantTarget);
    }
    cam.current.pos.lerp(wantPos, k);
    cam.current.target.lerp(wantTarget, k);
    camera.position.copy(cam.current.pos);
    camera.lookAt(cam.current.target);
    camera.updateMatrixWorld();

    // measurement labels follow the rings on screen
    labelOp.current = damp(labelOp.current, (measure || hover) && !focus ? 1 : 0, 6, dt);
    RINGS.forEach((r, i) => {
      const el = labels.current[i];
      if (!el) return;
      el.style.opacity = labelOp.current.toFixed(3);
      if (labelOp.current < 0.01) return;
      proj.set(cam.current.slide + 0.3, TORSO_BASE + r.y, 0).project(camera);
      const x = Math.min(((proj.x + 1) / 2) * state.size.width, state.size.width - el.offsetWidth - 12);
      el.style.transform = `translate(${x}px, ${((1 - proj.y) / 2) * state.size.height}px) translateY(-50%)`;
    });
  });

  const hoverOn = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHover(true);
  };
  const missClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6 || e.intersections.some((i) => i.object.userData.ball)) return;
    if (focus) onFocus(null);
  };

  return (
    <>
      <PerformanceMonitor onDecline={onDecline} flipflops={2} onFallback={onDecline} />
      <Lights />
      {!compiled && <Precompile />}

      <group ref={slide}>
        <Stand u={formU} />
        {stage >= 1 && <ContactShadows position={[0, 0.001, 0]} scale={2.6} blur={2.6} far={0.7} opacity={0.42} resolution={512} color="#2a2c2e" frames={1} />}

        <group ref={turn} position={[0, TORSO_BASE, 0]}>
          <Torso u={formU} />
          {shown.map((i) => (
            <Garment
              key={looks[i].id}
              look={looks[i].id}
              active={i === active}
              delay={i === introLook && shown.length === 1 ? 1.7 : 0.35}
              hasModel={models.includes(looks[i].id)}
              onBall={(b, index) => focusFrom(index, b)}
            />
          ))}
          {/* invisible proxy for hover (cheap to raycast) */}
          <mesh position={[0, 0.3, 0]} onPointerOver={hoverOn} onPointerOut={() => setHover(false)} onClick={missClick}>
            <cylinderGeometry args={[0.2, 0.17, 1.15, 12]} />
            <meshBasicMaterial visible={false} />
          </mesh>
          <MeasureRings show={(measure || hover) && !focus} />
        </group>
      </group>


      {effects && stage >= 2 && (
        <EffectComposer multisampling={4}>
          <ToneMapping mode={ToneMappingMode.NEUTRAL} />
          <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.045} premultiply />
        </EffectComposer>
      )}
    </>
  );
}

/** Procedural balls for a look (empty when a supplied model replaces it). */
export function getBalls(lookId: string, models: string[]): Ball[] {
  return models.includes(lookId) ? [] : buildLook(lookId).balls;
}

/** Soft studio: key softbox, fill, rim strip, ceiling and a dim floor, prefiltered once for reflections. */
function studioEnvironment(gl: THREE.WebGLRenderer) {
  const env = new THREE.Scene();
  env.background = new THREE.Color("#a3a8ac");
  const panel = (colour: string, intensity: number, pos: [number, number, number], scale: [number, number], target?: [number, number, number], rotX?: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(intensity), side: THREE.DoubleSide, toneMapped: false }),
    );
    m.position.set(...pos);
    m.scale.set(scale[0], scale[1], 1);
    if (target) m.lookAt(...target);
    if (rotX !== undefined) m.rotation.x = rotX;
    env.add(m);
  };
  panel("#ffffff", 3.2, [-3, 2.6, 3], [3.6, 2.6], [0, 1.2, 0]); // key softbox, front left
  panel("#ffffff", 1.3, [3.4, 1.4, 2.2], [2.6, 3], [0, 1.2, 0]); // fill, front right
  panel("#ffffff", 2.4, [1.8, 2.2, -3.4], [0.6, 4], [0, 1.2, 0]); // rim strip behind
  panel("#ffffff", 1.6, [0, 5, 0.5], [5, 3], undefined, Math.PI / 2); // ceiling
  panel("#5c6064", 0.6, [0, -2, 0], [8, 8], undefined, -Math.PI / 2); // floor
  const pmrem = new THREE.PMREMGenerator(gl);
  const rt = pmrem.fromScene(env, 0.02);
  pmrem.dispose();
  env.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  });
  return rt.texture;
}

function Lights() {
  return (
    <>
      <directionalLight
        position={[-2.4, 3.8, 3.0]}
        intensity={1.5}
        color="#fff8ef"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-1.2}
        shadow-camera-right={1.2}
        shadow-camera-top={1.2}
        shadow-camera-bottom={-1.2}
        shadow-camera-near={1}
        shadow-camera-far={12}
      />
      <directionalLight position={[2.6, 2.4, -3.2]} intensity={1.0} color="#f4f6f8" />
    </>
  );
}

/** One hidden swatch of every material a look can use, present only while compiling. */
function Precompile() {
  const mats = useMemo(() => {
    const u = makeDissolve(0, 1);
    return [
      garmentMaterial("leather-ice", u),
      garmentMaterial("knit", u),
      steelMaterial(),
      snapMaterial(u),
    ];
  }, []);
  return (
    <group position={[0, TORSO_BASE + 0.4, 0]} scale={0.001}>
      {mats.map((m, i) => (
        <mesh key={i} material={m} customDepthMaterial={dissolveDepth(makeDissolve(0, 1))} castShadow receiveShadow>
          <sphereGeometry args={[1, 8, 6]} />
        </mesh>
      ))}
      <instancedMesh args={[undefined, mats[2], 1]}>
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
      <instancedMesh args={[undefined, mats[3], 1]}>
        <sphereGeometry args={[1, 8, 6]} />
      </instancedMesh>
    </group>
  );
}

function Torso({ u }: { u: Dissolve }) {
  const { geo, cap, mat, wood, depth } = useMemo(() => {
    const capPts = [
      [0.0, 0], [0.056, 0], [0.059, 0.005], [0.054, 0.013], [0.032, 0.019], [0.015, 0.026],
      [0.017, 0.034], [0.012, 0.045], [0.0, 0.05],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return {
      geo: torsoGeometry(),
      cap: new THREE.LatheGeometry(capPts, 48),
      mat: linenMaterial(u),
      wood: woodMaterial(u),
      depth: dissolveDepth(u),
    };
  }, [u]);
  return (
    <>
      <mesh geometry={geo} material={mat} customDepthMaterial={depth} castShadow receiveShadow />
      <mesh geometry={cap} material={wood} position={[0, NECK_TOP - 0.002, 0]} customDepthMaterial={depth} castShadow />
    </>
  );
}

function Stand({ u }: { u: Dissolve }) {
  const parts = useMemo(() => {
    const wood = woodMaterial(u);
    const depth = dissolveDepth(u);
    const legs = [0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const foot = new THREE.Vector3(Math.sin(a) * 0.3, 0.012, Math.cos(a) * 0.3);
      const hub = new THREE.Vector3(Math.sin(a) * 0.018, 0.33, Math.cos(a) * 0.018);
      const mid = hub.clone().add(foot).multiplyScalar(0.5);
      const len = hub.distanceTo(foot);
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), hub.clone().sub(foot).normalize());
      return { mid, len, q, foot };
    });
    return { wood, depth, legs };
  }, [u]);
  const { wood, depth, legs } = parts;
  return (
    <group>
      {/* pole */}
      <mesh material={wood} customDepthMaterial={depth} position={[0, 0.63, 0]} castShadow>
        <cylinderGeometry args={[0.0125, 0.015, 0.62, 24]} />
      </mesh>
      {/* height collar */}
      <mesh material={wood} customDepthMaterial={depth} position={[0, 0.68, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.034, 32]} />
      </mesh>
      {/* hub */}
      <mesh material={wood} customDepthMaterial={depth} position={[0, 0.33, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.032, 0.06, 32]} />
      </mesh>
      {legs.map((l, i) => (
        <group key={i}>
          <mesh material={wood} customDepthMaterial={depth} position={l.mid} quaternion={l.q} castShadow>
            <cylinderGeometry args={[0.011, 0.0085, l.len, 16]} />
          </mesh>
          <mesh material={wood} position={l.foot} castShadow>
            <sphereGeometry args={[0.012, 16, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export const RINGS = [
  { y: BUST_Y, label: `BUST ${formMeasurements.bust}` },
  { y: WAIST_Y, label: `WAIST ${formMeasurements.waist}` },
  { y: HIP_Y, label: `HIP ${formMeasurements.hip}` },
];

function MeasureRings({ show }: { show: boolean }) {
  const op = useRef(0);
  const { lines, mat } = useMemo(() => {
    const m = new THREE.LineDashedMaterial({ color: "#626669", dashSize: 0.007, gapSize: 0.005, transparent: true, opacity: 0, depthWrite: false });
    const l = RINGS.map((r) => {
      const line = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(ringPoints(r.y, 0.062)), m);
      line.computeLineDistances();
      line.visible = false;
      return line;
    });
    return { lines: l, mat: m };
  }, []);
  useFrame((_, dt) => {
    op.current = damp(op.current, show ? 1 : 0, 6, Math.min(dt, 0.05));
    mat.opacity = op.current * 0.9;
    for (const l of lines) l.visible = op.current > 0.01;
  });
  return (
    <>
      {lines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
    </>
  );
}
