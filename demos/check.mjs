// node check.mjs : SEO estático (reglas CLAUDE.md) + interacción real (menú, formulario, validación) + imágenes OG con --og
import { createRequire } from "node:module"; import { readFileSync, readdirSync, existsSync } from "node:fs"; import { start } from "./serve.mjs";
const { chromium } = createRequire("/opt/")("playwright"), dir = new URL("./sites/", import.meta.url), og = process.argv.includes("--og"), fails = [];
const titles = new Set(), srv = await start(), base = `http://127.0.0.1:${srv.address().port}/`, br = await chromium.launch(), slugs = readdirSync(dir);
const one = async (s) => {
  const h = readFileSync(new URL(`${s}/index.html`, dir), "utf8"), ok = (c, m) => c || fails.push(`${s}: ${m}`), g = (re) => (h.match(re) || [])[1] || "", len = (x) => x.replace(/&amp;/g, "&").replace(/&#?\w+;/g, "'").length;
  const t = g(/<title>([^<]*)/), d = g(/name="description" content="([^"]*)/); ok(len(t) >= 20 && len(t) <= 70, "title " + len(t)); ok(len(d) >= 70 && len(d) <= 170, "description " + len(d)); ok(!titles.has(t), "title repetido"); titles.add(t);
  ok(/rel="canonical" href="https:/.test(h), "canonical"); ok((h.match(/<h1[\s>]/g) || []).length === 1, "un H1"); ok(/og:title/.test(h) && /twitter:card/.test(h), "OG/Twitter"); ok(/noindex/.test(h), "demo debe ser noindex"); ok(!/aggregateRating/.test(h), "sin ratings en JSON-LD");
  const types = JSON.parse(g(/ld\+json">([\s\S]*?)<\/script>/))["@graph"].map((x) => x["@type"]); for (const x of ["Organization", "WebSite", "FAQPage"]) ok(types.includes(x), x); ok(/<summary/.test(h), "FAQ visible");
  for (const m of h.matchAll(/href="#([\w-]+)"/g)) ok(h.includes(`id="${m[1]}"`), "ancla rota #" + m[1]);
  for (const f of ["robots.txt", "sitemap.xml", "favicon.svg", "_headers", ...(og ? [] : ["og.jpg"])]) ok(existsSync(new URL(`${s}/${f}`, dir)), "falta " + f);
  const p = await br.newPage({ viewport: { width: 390, height: 800 } }), errs = []; p.on("pageerror", (e) => errs.push(e.message)); p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.goto(base + s + "/"); await p.click(".burger"); await p.waitForTimeout(500); ok(await p.isVisible(".nav-call"), "menú móvil abre"); if (process.env.MENU) await p.screenshot({ path: `${process.env.MENU}/menu-${s}.png` }); await p.keyboard.press("Escape"); await p.waitForTimeout(500); ok(!(await p.isVisible(".nav-call")), "menú móvil cierra");
  ok((await p.textContent("[data-status]")).length > 5, "estado de horario");
  if (await p.$("form.ask")) { await p.click(".send"); ok(await p.isVisible(".err"), "validación visible"); ok(!(await p.isVisible(".out")), "no debe enviar vacío");
    for (const e of await p.$$("form.ask input,form.ask select,form.ask textarea")) { const k = await e.evaluate((x) => x.tagName === "SELECT" ? "s" : x.type); if (k === "s") await e.selectOption({ index: 1 }); else await e.fill({ date: "2027-02-14", time: "10:30", number: "12" }[k] || "Prueba & ñ"); }
    await p.click(".send"); ok(await p.isVisible(".out"), "mensaje generado"); const sms = await p.getAttribute(".sms", "href"); ok(/^sms:\+1909\d{7}\?&body=.+%0A/.test(sms), "enlace SMS"); }
  ok(!errs.length, "consola: " + errs); await p.close();
  if (og) { const q = await br.newPage({ viewport: { width: 1200, height: 630 } }); await q.goto(base + s + "/"); await q.addStyleTag({ content: ".demo,.top,.air{display:none!important}*{animation-duration:.01s!important;animation-delay:0s!important}.turn,.tick div,.flag,.puff,.kid{animation:none!important}" }); await q.waitForTimeout(500); await q.screenshot({ path: new URL(`${s}/og.jpg`, dir).pathname, type: "jpeg", quality: 82 }); await q.close(); }
};
await Promise.all([0, 1, 2, 3].map(async () => { while (slugs.length) await one(slugs.shift()); }));
await br.close(); srv.close(); console.log(fails.length ? "✗\n- " + fails.join("\n- ") : "✓ 12 sitios: SEO, menú, validación y mensaje OK"); process.exit(fails.length ? 1 : 0);
