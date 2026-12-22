// node shot.mjs <salida> [slug] [anchos] : capturas completas + detección de desbordes y errores de consola
import { createRequire } from "node:module"; import { mkdirSync, readdirSync } from "node:fs";
import { start } from "./serve.mjs";
const { chromium } = createRequire("/opt/")("playwright");
const [, , out, slug, ws = "390,1440"] = process.argv; mkdirSync(out, { recursive: true });
const br = await chromium.launch(), srv = await start(), base = `http://127.0.0.1:${srv.address().port}/`; const dir = new URL("./sites/", import.meta.url);
const jobs = []; for (const s of slug && slug !== "all" ? slug.split(",") : readdirSync(dir)) for (const w of ws.split(",").map(Number)) jobs.push([s, w]);
const run = async ([s, w]) => {
  const p = await br.newPage({ viewport: { width: w, height: w < 700 ? 800 : 900 } }); const errs = [];
  p.on("console", (m) => m.type() === "error" && errs.push(m.text())); p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(base + s + "/"); await p.waitForTimeout(400);
  const r = await p.evaluate(() => { const W = document.documentElement.clientWidth, bad = [];
    for (const e of document.querySelectorAll("h1,h2,h3,p,a,button,input,select,label,td,th,summary,li,output")) { const b = e.getBoundingClientRect(); if (b.width && e.closest(".nav") === null && !e.classList.contains("skip") && !e.closest("[aria-hidden]") && (b.right > W + 1 || b.left < -1)) bad.push(e.tagName + "." + e.className + ":" + e.textContent.slice(0, 20) + " " + Math.round(b.right)); if (e.scrollWidth > e.clientWidth + 2 && /^(H1|H2|H3)$/.test(e.tagName)) bad.push("clip " + e.tagName + ":" + e.textContent.slice(0, 20)); }
    return { sw: document.documentElement.scrollWidth - W, bad: bad.slice(0, 5) }; });
  console.log(s, w, r.sw > 0 || r.bad.length || errs.length ? "✗ " + JSON.stringify({ ...r, errs }) : "ok");
  if (process.env.NOSHOT) { return p.close(); }
  await p.screenshot({ path: `${out}/${s}-${w}-hero.png` });
  await p.addStyleTag({ content: ".js [data-r]{opacity:1!important;transform:none!important;transition:none!important}.top{position:relative!important}.bar{display:none!important}" });
  await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${s}-${w}.png`, fullPage: true }); await p.close();
}
await Promise.all(Array.from({ length: Math.max(2, (await import("node:os")).cpus().length) }).map(async () => { while (jobs.length) await run(jobs.shift()); }));
await br.close(); srv.close();
