// Generadores SVG
export const range = (n) => [...Array(n).keys()];
export const pt = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)].map((n) => +n.toFixed(1));
export const ring = (n, f) => range(n).map((i) => f(i * 360 / n, i)).join("");
export const icon = (bg, fg, ch, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${bg}"/>${extra}<text x="32" y="46" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="38" text-anchor="middle" fill="${fg}">${ch}</text></svg>`;
