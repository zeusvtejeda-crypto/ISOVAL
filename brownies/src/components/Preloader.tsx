"use client";
import { useEffect } from "react";
import { finishIntro } from "@/lib/intro";

/**
 * Sin pantalla de carga: el contenido (y el LCP) se pinta de inmediato.
 * Sólo marca la intro como terminada para que Hero/Nav inicien sus animaciones de entrada.
 */
export default function Preloader() {
  useEffect(() => { finishIntro(); }, []);
  return null;
}
