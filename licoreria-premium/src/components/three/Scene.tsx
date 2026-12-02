"use client";

import { useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  PerformanceMonitor,
  Sparkles,
} from "@react-three/drei";
import type { Product } from "@/config/products";
import { Bottle, isFlat } from "./Bottle";

/** Estado de interacción compartido con la capa DOM (arrastre, zoom, autorrotación). */
export interface StageControls {
  rotVel: number;
  dragging: boolean;
  zoom: number;
  autoRotate: boolean;
  reduced: boolean;
}

export interface SceneProps {
  products: Product[];
  active: number;
  onSelect: (i: number) => void;
  controls: MutableRefObject<StageControls>;
  hq: boolean;
  running: boolean;
}

const damp = THREE.MathUtils.damp;

function circularOffset(i: number, active: number, n: number) {
  let d = (((i - active) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

function useRadialTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.3, "rgba(255,255,255,0.4)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

/* ------------------------------------------------------------------ */
/* Carrusel 3D: una sola escena para todas las botellas               */
/* ------------------------------------------------------------------ */
function Carousel({ products, active, onSelect, controls, hq }: Omit<SceneProps, "running">) {
  const outer = useRef<(THREE.Group | null)[]>([]);
  const inner = useRef<(THREE.Group | null)[]>([]);
  const { size } = useThree();
  const narrow = size.width / size.height < 0.8;
  const spacing = narrow ? 1.85 : 2.7;
  const n = products.length;

  useFrame((state, dt) => {
    const c = controls.current;
    const t = state.clock.elapsedTime;
    const lambda = c.reduced ? 14 : 4.2;
    for (let i = 0; i < n; i++) {
      const g = outer.current[i];
      const b = inner.current[i];
      if (!g || !b) continue;
      const off = circularOffset(i, active, n);
      const abs = Math.abs(off);
      const tx = off * spacing * (abs > 1 ? 0.9 : 1);
      const tz = -abs * 1.8;
      const ts = off === 0 ? 1 : abs === 1 ? 0.6 : 0.42;
      // Al pasar de un extremo al otro, reubicar sin barrido visible.
      if (Math.abs(g.position.x - tx) > spacing * 2.5) g.position.x = tx;
      g.position.x = damp(g.position.x, tx, lambda, dt);
      g.position.z = damp(g.position.z, tz, lambda, dt);
      g.scale.setScalar(damp(g.scale.x, ts, lambda, dt));
      g.visible = abs <= 2;

      const float = c.reduced ? 0 : Math.sin(t * 1.1 + i) * 0.05;
      g.position.y = damp(g.position.y, (off === 0 ? 0.12 : 0.45) + float, 6, dt);

      const flat = isFlat(products[i]);
      if (flat) {
        // Póster: inclinación limitada (±35°) y vaivén suave; nunca simula un giro completo.
        if (off === 0 && c.dragging) {
          b.rotation.y = THREE.MathUtils.clamp(b.rotation.y + c.rotVel, -0.6, 0.6);
        } else {
          const sway = off === 0 && c.autoRotate && !c.reduced ? Math.sin(t * 0.6) * 0.22 : -off * 0.3;
          b.rotation.y = damp(b.rotation.y, sway, 3, dt);
          if (off === 0) c.rotVel = damp(c.rotVel, 0, 3, dt);
        }
        b.rotation.z = damp(b.rotation.z, 0, 6, dt);
      } else if (off === 0) {
        const auto = c.autoRotate && !c.dragging ? 0.55 * dt : 0;
        b.rotation.y += auto + c.rotVel;
        if (!c.dragging) c.rotVel = damp(c.rotVel, 0, 3, dt);
        b.rotation.z = damp(b.rotation.z, THREE.MathUtils.clamp(-c.rotVel * 0.8, -0.08, 0.08), 6, dt);
      } else {
        if (!c.reduced) b.rotation.y += 0.12 * dt;
        b.rotation.z = damp(b.rotation.z, 0, 6, dt);
      }
    }
  });

  const handleClick = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 8) return;
    e.stopPropagation();
    if (i !== active) onSelect(i);
  };

  return (
    <>
      {products.map((p, i) => (
        <group
          key={p.id}
          ref={(el) => {
            outer.current[i] = el;
          }}
          onClick={handleClick(i)}
          onPointerOver={() => {
            if (i !== active) document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => (document.body.style.cursor = "")}
        >
          <group
            ref={(el) => {
              inner.current[i] = el;
            }}
          >
            <Bottle product={p} hq={hq} />
          </group>
        </group>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Pedestal escalonado iluminado + piso + halo                        */
/* ------------------------------------------------------------------ */
function Pedestal({ color, hq }: { color: THREE.Color; hq: boolean }) {
  const rings = useRef<THREE.MeshBasicMaterial[]>([]);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const halo = useRef<THREE.MeshBasicMaterial>(null);
  const tex = useRadialTexture();

  useFrame(() => {
    rings.current.forEach((m) => m?.color.copy(color));
    glow.current?.color.copy(color);
    halo.current?.color.copy(color);
  });

  const steps = [
    { r: 1.55, h: 0.16, y: -0.5 },
    { r: 1.25, h: 0.14, y: -0.35 },
    { r: 1.0, h: 0.12, y: -0.22 },
  ];

  return (
    <group>
      {steps.map((s, i) => (
        <group key={i} position={[0, s.y, 0]}>
          <mesh receiveShadow>
            <cylinderGeometry args={[s.r, s.r * 1.01, s.h, 96]} />
            <meshPhysicalMaterial color="#0d0d0f" metalness={0.6} roughness={0.28} clearcoat={1} clearcoatRoughness={0.15} envMapIntensity={0.9} />
          </mesh>
          <mesh position={[0, s.h / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[s.r - 0.004, 0.006, 8, 160]} />
            <meshBasicMaterial
              ref={(m) => {
                if (m) rings.current[i] = m;
              }}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      {/* luz de suelo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.579, 0]}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial ref={glow} map={tex} transparent opacity={0.22} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {/* halo posterior */}
      <mesh position={[0, 1.4, -3.5]}>
        <planeGeometry args={[9, 9]} />
        <meshBasicMaterial ref={halo} map={tex} transparent opacity={0.16} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {hq && (
        <ContactShadows position={[0, -0.159, 0]} scale={1.4} blur={2} far={1.2} opacity={0.6} resolution={256} frames={Infinity} />
      )}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Luces que cambian según el producto                                */
/* ------------------------------------------------------------------ */
function Lighting({ product, hq }: { product: Product; hq: boolean }) {
  const key = useRef<THREE.SpotLight>(null);
  const rimL = useRef<THREE.PointLight>(null);
  const rimR = useRef<THREE.PointLight>(null);
  const keyColor = useMemo(() => new THREE.Color(), []);
  const rimColor = useMemo(() => new THREE.Color(), []);
  const target = useMemo(() => new THREE.Color(product.ambience.key), [product.ambience.key]);
  const rimTarget = useMemo(() => new THREE.Color(product.ambience.rim), [product.ambience.rim]);
  const [ambience] = useState(() => new THREE.Color(product.ambience.key));
  const bgTarget = useMemo(() => new THREE.Color(product.ambience.bg), [product.ambience.bg]);
  const scene = useThree((s) => s.scene);

  useFrame((_, dt) => {
    const k = 1 - Math.exp(-3 * dt);
    keyColor.lerp(target, k);
    rimColor.lerp(rimTarget, k);
    ambience.copy(keyColor);
    key.current?.color.copy(keyColor);
    rimL.current?.color.copy(rimColor);
    rimR.current?.color.copy(keyColor);
    if (!(scene.background instanceof THREE.Color)) scene.background = bgTarget.clone();
    (scene.background as THREE.Color).lerp(bgTarget, k);
  });

  return (
    <>
      <ambientLight intensity={0.12} />
      <spotLight
        ref={key}
        position={[0, 6.5, 2.2]}
        angle={0.42}
        penumbra={0.9}
        intensity={hq ? 90 : 70}
        decay={2}
        castShadow={false}
      />
      <pointLight ref={rimL} position={[-3, 2.6, -2]} intensity={18} decay={2} />
      <pointLight ref={rimR} position={[3, 1.6, -2.2]} intensity={14} decay={2} />
      <Pedestal color={ambience} hq={hq} />
      <Sparkles
        count={hq ? 70 : 30}
        scale={[7, 4.5, 4]}
        position={[0, 1.6, -0.5]}
        size={hq ? 2.2 : 1.6}
        speed={0.25}
        opacity={0.55}
        color={product.ambience.rim}
      />
    </>
  );
}

/* Entorno de estudio sin archivos externos: tiras de luz para reflejos verticales en el vidrio. */
function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} position={[-4, 2, 2]} scale={[1, 8, 1]} rotation-y={Math.PI / 2.4} />
      <Lightformer form="rect" intensity={3} position={[4, 2, 2]} scale={[1, 8, 1]} rotation-y={-Math.PI / 2.4} />
      <Lightformer form="rect" intensity={1.2} position={[0, 5, -3]} scale={[10, 2, 1]} />
      <Lightformer form="ring" intensity={2} position={[0, 4, 4]} scale={2} color="#f3e3c0" />
    </Environment>
  );
}

/* Cámara: zoom + parallax sutil con el cursor. */
function CameraRig({ controls }: { controls: MutableRefObject<StageControls> }) {
  const look = useMemo(() => new THREE.Vector3(0, 1.05, 0), []);
  useFrame((state, dt) => {
    const c = controls.current;
    const aspect = state.size.width / state.size.height;
    const narrow = aspect < 0.8;
    const base = narrow ? 13.5 : aspect < 1.2 ? 10.5 : 9.2;
    const z = base / c.zoom;
    const px = c.reduced ? 0 : state.pointer.x * 0.35;
    const py = c.reduced ? 0 : state.pointer.y * 0.18;
    const cam = state.camera;
    cam.position.x = damp(cam.position.x, px, 2.5, dt);
    look.y = narrow ? 0.75 : 0.95;
    cam.position.y = damp(cam.position.y, (narrow ? 2.0 : 2.1) + py, 2.5, dt);
    cam.position.z = damp(cam.position.z, z, 4, dt);
    cam.lookAt(look);
  });
  return null;
}

export default function Scene(props: SceneProps) {
  const { hq, running, products, active } = props;
  const [dpr, setDpr] = useState<number>(hq ? 2 : 1.5);
  return (
    <Canvas
      frameloop={running ? "always" : "never"}
      dpr={[1, dpr]}
      camera={{ position: [0, 1.35, 7], fov: 30, near: 0.1, far: 50 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      style={{ touchAction: "pan-y" }}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Studio />
      <Lighting product={products[active]} hq={hq} />
      <Carousel {...props} />
      <CameraRig controls={props.controls} />
    </Canvas>
  );
}
