const base = process.argv[2] ?? "http://localhost:3000"; let bad = 0;
const pages = { a: "/", b: "/menu", c: "/nosotros", d: "/ubicacion", e: "/privacidad" };
for (const route of Object.values(pages)) {
  const r = await fetch(base + route); if (!r.ok) { console.log("HTTP", r.status, route); bad++; continue; }
  const h = await r.text();
  const t = (h.match(/<title>([^<]*)/) || [])[1] || ""; const d = (h.match(/<meta name="description" content="([^"]*)/) || [])[1] || "";
  const h1 = (h.match(/<h1[ >]/g) || []).length;
  const errs = [];
  if (t.length < 20 || t.length > 70) errs.push(`title ${t.length}`);
  if (d.length < 70 || d.length > 170) errs.push(`desc ${d.length}`);
  if (h1 !== 1) errs.push(`h1 x${h1}`);
  if (!/rel="canonical"/.test(h)) errs.push("canonical");
  if (!/<html lang=/.test(h)) errs.push("lang");
  if (!/property="og:title"/.test(h)) errs.push("og");
  if (/<img(?![^>]*\balt=)/.test(h)) errs.push("img sin alt");
  console.log(errs.length ? "FAIL" : "ok  ", route, errs.join(", ")); bad += errs.length;
}
process.exit(bad ? 1 : 0);
