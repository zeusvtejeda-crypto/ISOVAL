// node build.mjs                → demos (noindex)
// PUBLISH=slug SITE_URL=https://dominio node build.mjs → versión indexable de UN sitio, solo con autorización del negocio
import { mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { sites } from "./data.mjs";
import { helpers, css, js, esc } from "./base.mjs";
const only = process.argv[2], pub = process.env.PUBLISH;
if (pub && !process.env.SITE_URL) throw new Error("PUBLISH requiere SITE_URL");
for (const [slug, b] of Object.entries(sites)) {
  if ((only && only !== slug) || (pub && pub !== slug) || !existsSync(new URL(`./src/${slug}.mjs`, import.meta.url))) continue;
  const url = pub ? process.env.SITE_URL.replace(/\/?$/, "/") : process.env.DEMO_BASE ? `${process.env.DEMO_BASE}/${slug}/` : `https://${slug}.villeda.com.mx/`; // sin DEMO_BASE: dominio propuesto, aún no existe
  const h = helpers(b), s = (await import(`./src/${slug}.mjs`)).default(b, h), out = new URL(`./sites/${slug}/`, import.meta.url);
  mkdirSync(new URL("fonts/", out), { recursive: true });
  for (const f of s.fonts) copyFileSync(new URL(`./fonts/${f[1]}`, import.meta.url), new URL(`fonts/${f[1]}`, out));
  const D = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": url + "#org", name: b.name, url },
    { "@type": "WebSite", "@id": url + "#web", name: b.name, url, inLanguage: b.lang, publisher: { "@id": url + "#org" } },
    { "@type": b.type, "@id": url + "#local", name: b.name, url, image: url + "og.jpg", telephone: "+1" + b.tel, ...(b.cuisine && { servesCuisine: b.cuisine }), hasMap: h.map,
      address: { "@type": "PostalAddress", streetAddress: b.street, addressLocality: b.city, addressRegion: "CA", postalCode: b.zip, addressCountry: "US" },
      geo: { "@type": "GeoCoordinates", latitude: b.geo[0], longitude: b.geo[1] },
      openingHoursSpecification: b.hours.flatMap((x, i) => x ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: D[i], opens: x[0], closes: x[1] }] : []) },
    { "@type": "FAQPage", "@id": url + "#faq", mainEntity: h._faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a.replace(/<[^>]+>/g, "") } })) } ] };
  const html = `<!DOCTYPE html>
<html lang="${b.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(s.title)}</title><meta name="description" content="${esc(s.desc)}"><link rel="canonical" href="${url}">
<meta name="robots" content="${pub ? "index,follow,max-image-preview:large" : "noindex,nofollow"}"><meta name="theme-color" content="${s.theme}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${esc(b.name)}"><meta property="og:title" content="${esc(s.title)}"><meta property="og:description" content="${esc(s.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${url}og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">${s.fonts.slice(0, 2).map((f) => `<link rel="preload" href="fonts/${f[1]}" as="font" type="font/woff2" crossorigin>`).join("")}
<script>document.documentElement.classList.add('js')</script><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>${s.fonts.map(([n, f, w, st = ""]) => `@font-face{font-family:"${n}";src:url(fonts/${f}) format("woff2");font-weight:${w};${st ? `font-stretch:${st};` : ""}font-display:swap}`).join("")}
${css}
${s.css}</style></head><body><a class="skip" href="#main">${h.t.skip}</a>${pub ? "" : h.demo}
${s.body}
<script>${js(b, h.t)}${s.js || ""}</script></body></html>`;
  writeFileSync(new URL("index.html", out), html);
  writeFileSync(new URL("favicon.svg", out), s.icon);
  writeFileSync(new URL("robots.txt", out), `User-agent: *\nAllow: /\n\nUser-agent: Googlebot\nUser-agent: Bingbot\nUser-agent: OAI-SearchBot\nUser-agent: ChatGPT-User\nUser-agent: Claude-SearchBot\nUser-agent: Claude-User\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nAllow: /\n\nUser-agent: GPTBot\nUser-agent: ClaudeBot\nUser-agent: Google-Extended\nUser-agent: CCBot\nUser-agent: anthropic-ai\nUser-agent: Applebot-Extended\nDisallow: /\n\nSitemap: ${url}sitemap.xml\n`);
  writeFileSync(new URL("sitemap.xml", out), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${url}</loc></url></urlset>\n`);
  writeFileSync(new URL("_headers", out), `/*\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'\n${pub ? "" : "  X-Robots-Tag: noindex, nofollow\n"}/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
  console.log("✓", slug, (html.length / 1024).toFixed(0) + " KB");
}
