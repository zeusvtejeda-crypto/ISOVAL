export const introDone = () => typeof document !== "undefined" && document.documentElement.dataset.intro === "done";
export function finishIntro() {
  document.documentElement.dataset.intro = "done";
  window.dispatchEvent(new Event("intro:done"));
  window.dispatchEvent(new Event("scroll:unlock"));
}
/** Ejecuta cb cuando termina el preloader (o ya terminó). Devuelve cleanup. */
export function onIntro(cb: () => void) {
  if (introDone()) { cb(); return () => {}; }
  window.addEventListener("intro:done", cb, { once: true });
  return () => window.removeEventListener("intro:done", cb);
}
