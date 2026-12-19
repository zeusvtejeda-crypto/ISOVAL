// Prueba SEO previa al despliegue (reutilizable VILLEDA). Uso: npm run build && npm run seo
import { readFileSync, existsSync } from "node:fs";

const f = ".next/server/app/index.html";
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
ok(existsSync(f), "Falta build: ejecuta npm run build");
const h = existsSync(f) ? readFileSync(f, "utf8") : "";
const one = (re) => (h.match(re) || [])[1] || "";
const title = one(/<title>([^<]*)<\/title>/);
const desc = one(/<meta name="description" content="([^"]*)"/);
ok(title.length >= 20 && title.length <= 70, `title ${title.length} car. (20-70)`);
ok(desc.length >= 70 && desc.length <= 170, `description ${desc.length} car. (70-170)`);
ok(/<link rel="canonical" href="https?:\/\//.test(h), "canonical absoluto");
ok((h.match(/<h1[\s>]/g) || []).length === 1, "exactamente un H1");
ok(/<html lang="es/.test(h), "lang en <html>");
ok(/property="og:title"/.test(h) && /name="twitter:card"/.test(h), "Open Graph + Twitter Card");
ok((h.match(/<img\b[^>]*>/g) || []).every((i) => /\balt="/.test(i)), "todas las <img> con alt");

const types = [];
const blocks = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
ok(blocks.length > 0, "JSON-LD presente");
for (const b of blocks) {
  try { const j = JSON.parse(b[1]); (j["@graph"] || [j]).forEach((n) => types.push(n["@type"])); }
  catch { fails.push("JSON-LD inválido"); }
}
for (const t of ["Organization", "WebSite", "FAQPage"]) ok(types.includes(t), `JSON-LD ${t}`);
if (types.includes("FAQPage")) ok(/<summary/.test(h), "FAQ visible en HTML (debe coincidir con FAQPage)");
for (const r of ["robots.txt.body", "sitemap.xml.body", "llms.txt.body"]) ok(existsSync(`.next/server/app/${r}`), `${r} generado`);

console.log(fails.length ? "✗ SEO:\n- " + fails.join("\n- ") : `✓ SEO OK (${types.length} nodos JSON-LD)`);
process.exit(fails.length ? 1 : 0);
