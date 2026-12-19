"use client";

import { Component, Suspense, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { useGLTF, useTexture } from "@react-three/drei";
import type { Product } from "@/config/products";
import { SHAPES, bottleGeometries, totalHeight } from "./bottleGeometry";

export const BOTTLE_HEIGHT = 2.4;

/** Render referencial: vidrio + líquido + tapa, sin logotipos. */
function ProceduralBottle({ product, hq }: { product: Product; hq: boolean }) {
  const s = SHAPES[product.shape];
  const geo = bottleGeometries(product.shape);
  const scale = BOTTLE_HEIGHT / totalHeight(s);
  const capY = s.bodyH + s.shoulder + s.neckH;

  // Vidrio translúcido con reflejos de estudio. Se prefirió sobre `transmission`:
  // sobre fondo negro la transmisión física vuelve la botella oscura y cuesta más en móviles.
  const glassMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#e4eaf0",
        transparent: true,
        opacity: hq ? 0.3 : 0.28,
        roughness: 0.04,
        metalness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        envMapIntensity: hq ? 1.9 : 1.6,
        specularIntensity: 1,
        depthWrite: false,
      }),
    [hq],
  );

  const liquidMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#f7f3e8",
        transparent: true,
        opacity: 0.22,
        roughness: 0,
        ior: 1.33,
        envMapIntensity: 1,
      }),
    [hq],
  );

  const capMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: s.cap.color,
        metalness: s.cap.metal,
        roughness: s.cap.metal > 0.5 ? 0.22 : 0.55,
        envMapIntensity: 1.2,
      }),
    [s.cap.color, s.cap.metal],
  );

  return (
    <group scale={scale}>
      <mesh geometry={geo.liquid} material={liquidMat} renderOrder={1} />
      <mesh geometry={geo.glass} material={glassMat} castShadow renderOrder={2} />
      <mesh position={[0, capY + s.cap.h / 2, 0]} material={capMat} castShadow>
        <cylinderGeometry args={[s.cap.r, s.cap.r * 1.04, s.cap.h, 48]} />
      </mesh>
    </group>
  );
}

/** Modelo oficial GLB/GLTF normalizado a la altura de la escena. */
function GLBBottle({ url, scaleMul = 1 }: { url: string; scaleMul?: number }) {
  const { scene } = useGLTF(url);
  const { object, scale, offsetY } = useMemo(() => {
    const object = scene.clone(true);
    const box = new THREE.Box3().setFromObject(object);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    object.position.set(-center.x, -box.min.y, -center.z);
    object.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true;
    });
    return { object, scale: (BOTTLE_HEIGHT / (size.y || 1)) * scaleMul, offsetY: 0 };
  }, [scene, scaleMul]);
  return (
    <group scale={scale} position={[0, offsetY, 0]}>
      <primitive object={object} />
    </group>
  );
}

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(e: unknown) {
    console.warn("[Bottle] No se pudo cargar el modelo 3D; se usa el render referencial.", e);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** El producto se muestra como póster plano (foto oficial sin modelo 3D): no gira 360°. */
export function isFlat(p: Product) {
  return !p.model3d && !!p.image;
}

function roundedAlpha(w: number, h: number, r: number) {
  const c = document.createElement("canvas");
  c.width = Math.round(w);
  c.height = Math.round(h);
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = "#fff";
  g.beginPath();
  g.roundRect(0, 0, c.width, c.height, r);
  g.fill();
  return new THREE.CanvasTexture(c);
}

const POSTER_H = 2.75;

/** Fotografía/póster como tarjeta flotante con esquinas redondeadas y canto oscuro. */
function PosterCard({ url }: { url: string }) {
  const tex = useTexture(url);
  const { w, alpha } = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const img = tex.image as { width: number; height: number };
    const aspect = img.width / img.height;
    return { w: POSTER_H * aspect, alpha: roundedAlpha(400 * aspect, 400, 22) };
  }, [tex]);
  return (
    <group position={[0, POSTER_H / 2 - 0.05, 0]}>
      <mesh position={[0, 0, -0.012]}>
        <planeGeometry args={[w, POSTER_H]} />
        <meshStandardMaterial color="#0b0b0b" metalness={0.6} roughness={0.35} alphaMap={alpha} transparent side={THREE.BackSide} />
      </mesh>
      <mesh>
        <planeGeometry args={[w, POSTER_H]} />
        <meshBasicMaterial map={tex} alphaMap={alpha} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Bottle({ product, hq }: { product: Product; hq: boolean }) {
  const fallback = <ProceduralBottle product={product} hq={hq} />;
  if (isFlat(product)) {
    return (
      <ModelBoundary fallback={fallback}>
        <Suspense fallback={null}>
          <PosterCard url={product.image!} />
        </Suspense>
      </ModelBoundary>
    );
  }
  if (!product.model3d) return fallback;
  return (
    <ModelBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <GLBBottle url={product.model3d} scaleMul={product.modelScale} />
      </Suspense>
    </ModelBoundary>
  );
}
