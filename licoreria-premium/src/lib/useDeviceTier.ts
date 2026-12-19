"use client";

import { useEffect, useState } from "react";

export type DeviceTier = "pending" | "none" | "low" | "high";

/**
 * Detecta si conviene WebGL completo, una versión ligera o la alternativa 2D.
 * - none: sin WebGL → alternativa con fotografía.
 * - low: pocos núcleos/memoria, ahorro de datos o pantalla pequeña de gama baja → menos efectos.
 * - high: escena completa (transmisión de vidrio, sombras, mayor DPR).
 * Forzar por URL: ?render=2d | ?render=low | ?render=high
 */
export function useDeviceTier(): DeviceTier {
  const [tier, setTier] = useState<DeviceTier>("pending");

  useEffect(() => {
    const forced = new URLSearchParams(window.location.search).get("render");
    if (forced === "2d") return setTier("none");
    if (forced === "low" || forced === "high") return setTier(forced);

    let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    try {
      const c = document.createElement("canvas");
      gl = c.getContext("webgl2") ?? c.getContext("webgl");
    } catch {
      gl = null;
    }
    if (!gl) return setTier("none");

    const nav = navigator as Navigator & {
      deviceMemory?: number;
      connection?: { saveData?: boolean };
    };
    const cores = nav.hardwareConcurrency ?? 4;
    const mem = nav.deviceMemory ?? 4;
    const saveData = nav.connection?.saveData === true;
    const low = saveData || cores <= 4 || mem <= 2;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    setTier(low ? "low" : "high");
  }, []);

  return tier;
}
