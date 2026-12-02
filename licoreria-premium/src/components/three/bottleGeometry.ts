import * as THREE from "three";
import type { BottleShape } from "@/config/products";

/**
 * Siluetas GENÉRICAS para el render referencial (sin logotipos ni etiquetas de marca).
 * Se sustituyen automáticamente por el modelo GLB oficial cuando `model3d` está definido.
 * Todas miden ~2.4 unidades de alto con la base en y = 0.
 */
interface ShapeSpec {
  body: number; // radio del cuerpo
  bodyH: number; // altura del cuerpo recto
  shoulder: number; // altura del hombro
  neck: number; // radio del cuello
  neckH: number; // altura del cuello
  cap: { r: number; h: number; color: string; metal: number };
  segments: number;
  liquid: number; // 0–1 nivel de llenado
}

export const SHAPES: Record<BottleShape, ShapeSpec> = {
  tall: { body: 0.36, bodyH: 1.25, shoulder: 0.35, neck: 0.12, neckH: 0.42, cap: { r: 0.15, h: 0.34, color: "#1b1712", metal: 0.2 }, segments: 64, liquid: 0.78 },
  slim: { body: 0.32, bodyH: 1.3, shoulder: 0.28, neck: 0.11, neckH: 0.44, cap: { r: 0.14, h: 0.36, color: "#b8955a", metal: 0.85 }, segments: 64, liquid: 0.8 },
  classic: { body: 0.42, bodyH: 1.15, shoulder: 0.32, neck: 0.12, neckH: 0.4, cap: { r: 0.15, h: 0.3, color: "#2a2520", metal: 0.3 }, segments: 64, liquid: 0.8 },
  squat: { body: 0.5, bodyH: 0.95, shoulder: 0.3, neck: 0.13, neckH: 0.32, cap: { r: 0.2, h: 0.55, color: "#5a4632", metal: 0.15 }, segments: 72, liquid: 0.82 },
  facet: { body: 0.46, bodyH: 1.05, shoulder: 0.28, neck: 0.13, neckH: 0.34, cap: { r: 0.17, h: 0.42, color: "#c9cdd4", metal: 0.95 }, segments: 10, liquid: 0.8 },
};

function profile(s: ShapeSpec, inset = 0): THREE.Vector2[] {
  const pts: THREE.Vector2[] = [];
  const b = Math.max(0.01, s.body - inset);
  const n = Math.max(0.01, s.neck - inset);
  const base = 0.06;
  pts.push(new THREE.Vector2(0.0001, inset));
  pts.push(new THREE.Vector2(b - 0.05, inset));
  pts.push(new THREE.Vector2(b, base + inset));
  pts.push(new THREE.Vector2(b, s.bodyH));
  // hombro curvo
  const steps = 10;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const e = 1 - Math.pow(1 - t, 2.2);
    pts.push(new THREE.Vector2(THREE.MathUtils.lerp(b, n, e), s.bodyH + s.shoulder * t));
  }
  pts.push(new THREE.Vector2(n, s.bodyH + s.shoulder + s.neckH - inset));
  if (inset === 0) {
    pts.push(new THREE.Vector2(n + 0.02, s.bodyH + s.shoulder + s.neckH));
    pts.push(new THREE.Vector2(0.0001, s.bodyH + s.shoulder + s.neckH));
  } else {
    pts.push(new THREE.Vector2(0.0001, s.bodyH + s.shoulder + s.neckH - inset));
  }
  return pts;
}

export function totalHeight(s: ShapeSpec) {
  return s.bodyH + s.shoulder + s.neckH + s.cap.h;
}

const cache = new Map<string, { glass: THREE.LatheGeometry; liquid: THREE.LatheGeometry }>();

export function bottleGeometries(shape: BottleShape) {
  const hit = cache.get(shape);
  if (hit) return hit;
  const s = SHAPES[shape];
  const glass = new THREE.LatheGeometry(profile(s), s.segments);
  glass.computeVertexNormals();
  const liquidSpec: ShapeSpec = { ...s, neckH: 0, shoulder: 0, bodyH: s.bodyH * s.liquid };
  const liquid = new THREE.LatheGeometry(profile(liquidSpec, 0.03), s.segments);
  liquid.computeVertexNormals();
  const g = { glass, liquid };
  cache.set(shape, g);
  return g;
}
