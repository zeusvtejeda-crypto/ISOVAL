import fs from "node:fs"; import path from "node:path"; import QR from "qrcode"; import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
import { CATEGORIES, ITEMS, fromPrice, mxn } from "../../dfit-house/lib/menu.ts";
const ROOT = path.resolve(".."); const A = path.resolve("assets");
const URL_MENU = "https://dfithouse.villeda.com.mx/menu"; const URL_QR = URL_MENU + "?utm_source=qr&utm_medium=print&utm_campaign=menu";
const G = "#163B2B", GD = "#0F291E", O = "#F58220", CR = "#F8F5ED", INK = "#191D19";
const out = (d, f) => { const p = path.join(ROOT, d); fs.mkdirSync(p, { recursive: true }); return path.join(p, f); };
const b64 = f => "data:" + (f.endsWith("png") ? "image/png" : f.endsWith("jpg") ? "image/jpeg" : "font/woff2") + ";base64," + fs.readFileSync(path.join(A, f)).toString("base64");
const LOGO = b64("logo.png"); const PH_BOWLS = b64("p_bowls.jpg");
const qrSvg = await QR.toString(URL_QR, { type: "svg", margin: 2, errorCorrectionLevel: "H", color: { dark: GD, light: "#ffffff" } });
const css = `@font-face{font-family:F;src:url(${b64("fraunces.woff2")});font-weight:100 900}@font-face{font-family:M;src:url(${b64("manrope.woff2")});font-weight:200 800}
*{box-sizing:border-box;margin:0;padding:0}html,body{width:100%;height:100%}body{font-family:M,sans-serif;color:${INK};background:${CR};overflow:hidden}
.s{font-family:F,serif;font-weight:700;letter-spacing:-.01em}.logo{mix-blend-mode:multiply}.o{color:${O}}.page{position:relative;overflow:hidden;page-break-after:always}
.eb{letter-spacing:.22em;text-transform:uppercase;font-weight:700;color:${O}}.qr svg{width:100%;height:100%;display:block}`;
const wrap = (w, h, body, extra = "") => `<!doctype html><meta charset=utf-8><style>${css}${extra}@page{size:${w}px ${h}px;margin:0}body{width:${w}px;height:${h}px}</style><body>${body}</body>`;
const browser = await chromium.launch(); const ctx = await browser.newContext({ deviceScaleFactor: 1 });
async function png(file, w, h, body, extra = "", scale = 1) {
  const c = await browser.newContext({ deviceScaleFactor: scale, viewport: { width: w, height: h } }); const p = await c.newPage();
  await p.setContent(wrap(w, h, body, extra)); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: file }); await c.close();
}
async function pdf(file, w, h, body, extra = "") { // w,h en px CSS (96dpi)
  const p = await ctx.newPage(); await p.setContent(`<!doctype html><meta charset=utf-8><style>${css}${extra}@page{size:${w}px ${h}px;margin:0}body{height:auto;overflow:visible}.page{width:${w}px;height:${h}px}</style><body>${body}</body>`);
  await p.evaluate(() => document.fonts.ready); await p.pdf({ path: file, width: w + "px", height: h + "px", printBackground: true }); await p.close();
}
const mm = n => Math.round(n * 96 / 25.4);

/* ---------- QR ---------- */
const qrBox = (s, pad = 0) => `<div class="qr" style="width:${s}px;height:${s}px;background:#fff;padding:${pad}px">${qrSvg}</div>`;
fs.writeFileSync(out("05_Codigos_QR", "QR_menu.svg"), qrSvg);
await QR.toFile(out("05_Codigos_QR", "QR_menu.png"), URL_QR, { width: 1200, margin: 2, errorCorrectionLevel: "H", color: { dark: GD, light: "#ffffff" } });
await pdf(out("05_Codigos_QR", "QR_menu.pdf"), mm(100), mm(100), `<div class=page style="display:grid;place-items:center">${qrBox(mm(90))}</div>`);

/* ---------- Menú impreso ---------- */
const row = i => `<div class=r><div><b class=s>${i.name}</b><p>${i.desc}</p></div><span class=pr>${i.from ? "<i>Desde</i>" : ""}${i.variants ? i.variants.map(v => `<i>${v.label} ${mxn(v.price)}</i>`).join("") : mxn(i.price)}${i.addons ? i.addons.map(a => `<i>+ ${a.label} ${mxn(a.price)}</i>`).join("") : ""}</span></div>`;
const rowN = i => row({ ...i, addons: undefined });
const secC = (ids, title, note) => `<h2 class=s>${title}</h2>` + ITEMS.filter(i => ids.includes(i.cat)).map(rowN).join("") + `<p class=nt>${note}</p>`;
const sec = (ids, title) => `<h2 class=s>${title}</h2>` + ITEMS.filter(i => ids.includes(i.cat)).map(row).join("");
const mcss = `.page{padding:70px 78px}.cov{background:${GD};color:${CR};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:34px}
.cov .plate{background:${CR};padding:24px 40px;border-radius:2px}.cov h1{font-size:96px;line-height:1}.cov .eb{font-size:20px}
h2{font-size:44px;color:${G};border-bottom:3px solid ${O};padding-bottom:10px;margin:0 0 22px}.r{display:flex;justify-content:space-between;gap:30px;padding:13px 0;border-bottom:1px solid #0002}
.r b{font-size:25px}.r p{font-size:14.5px;color:#444;max-width:520px;margin-top:3px;line-height:1.4}.pr{font-weight:800;font-size:22px;color:${G};text-align:right;white-space:nowrap}.pr i{display:block;font-style:normal;font-size:16px;font-weight:700}
.nt{font-size:14px;color:#555;margin:10px 0 0}.cmp .r{padding:6px 0}.ft{position:absolute;left:78px;right:78px;bottom:34px;font-size:13px;color:#555;display:flex;justify-content:space-between}`;
const W = mm(210), H = mm(297);
const menuPages = [
  `<div class="page cov" style="width:${W}px;height:${H}px"><div class=plate><img class=logo src="${LOGO}" width=250></div><h1 class=s style="font-size:84px">Menú</h1><p class=eb>Healthy · High protein · Fresh food</p><img src="${PH_BOWLS}" width=520 style="border-radius:2px;display:block" alt="Bowls D Fit House"><p style="opacity:.7;font-size:15px">Golden Gym · Tepic, Nayarit</p></div>`,
  `<div class=page style="width:${W}px;height:${H}px">${sec(["desayunos"], "Desayunos")}<div class=ft><span>D Fit House</span><span>2</span></div></div>`,
  `<div class=page style="width:${W}px;height:${H}px">${sec(["premium"], "Desayunos premium")}<div class=ft><span>D Fit House</span><span>3</span></div></div>`,
  `<div class=page style="width:${W}px;height:${H}px">${sec(["platillos"], "Platillos House")}<div style="height:18px"></div>${sec(["bowls"], "Bowl House")}<div style="height:18px"></div>${sec(["ensaladas"], "Ensaladas")}<div class=ft><span>D Fit House</span><span>4</span></div></div>`,
  `<div class="page cmp" style="width:${W}px;height:${H}px">${sec(["bebidas"], "Frappés")}<div style="height:18px"></div>${secC(["cafe"], "Café y coctelería", "Latte e Iced Latte: leche deslactosada, light, coco, almendra, soya o avena +$10.")}<div class=ft><span>D Fit House</span><span>5</span></div></div>`,
  `<div class="page cmp" style="width:${W}px;height:${H}px">${secC(["batidos"], "Batidos y smoothies", "Leche a elegir (deslactosada, light, coco, almendra, soya o avena) +$10 · Scoop de proteína +$30.")}<div class=ft><span>D Fit House</span><span>6</span></div></div>`,
  `<div class=page style="width:${W}px;height:${H}px">${sec(["botellas"], "Agua, refrescos y energéticas")}<p style="margin-top:16px;font-size:14px;color:#555">Precios en pesos mexicanos (MXN).</p><div class=ft><span>D Fit House</span><span>7</span></div></div>`,
  `<div class=page style="width:${W}px;height:${H}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px;text-align:center"><h2 class=s style="border:0;font-size:64px;margin:0">Escanea. <span class=o>Elige.</span> Disfruta.</h2>${qrBox(300, 0)}<p class=s style="font-size:22px">Consulta nuestro menú digital</p><p style="font-weight:700">dfithouse.villeda.com.mx/menu</p><p style="color:#555;font-size:14px">Pedidos por WhatsApp · Golden Gym, Tepic</p></div>`,
];
const mBody = menuPages.join("");
await pdf(out("02_Menu_Impreso", "Menu_digital_completo.pdf"), W, H, mBody, mcss);
const bl = mm(3); // sangrado 3 mm (confirmar con imprenta)
await pdf(out("02_Menu_Impreso", "Menu_impresion_sangrado3mm_BORRADOR.pdf"), W + 2 * bl, H + 2 * bl, `<style>.page{padding:${70 + bl}px ${78 + bl}px!important}</style>` + mBody.replaceAll(`width:${W}px;height:${H}px`, `width:${W + 2 * bl}px;height:${H + 2 * bl}px`), mcss + `.cov{padding:0!important}.ft{left:${78 + bl}px;right:${78 + bl}px;bottom:${34 + bl}px}`);
menuPages.forEach(async (pg, n) => 0);
for (const [n, pg] of menuPages.entries()) { await png(out("02_Menu_Impreso", `Menu_pagina_${n + 1}.png`), W, H, pg, mcss, 2); }
for (const [n, pg] of menuPages.entries()) { await png(out("02_Menu_Impreso", `Menu_WhatsApp_pagina_${n + 1}.png`), W, H, pg, mcss, 0.9); }
fs.copyFileSync("build.mjs", out("02_Menu_Impreso", "EDITABLE_build_fuente.mjs.txt"));
fs.writeFileSync(out("02_Menu_Impreso", "EDITABLE_menu_datos.json"), JSON.stringify(ITEMS, null, 1));

/* ---------- Material físico ---------- */
const poster = (w, h, k = 1) => `<div class=page style="width:${w}px;height:${h}px;background:${GD};color:${CR};display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:${24 * k}px;padding:${40 * k}px">
 <div style="background:${CR};padding:${14 * k}px ${26 * k}px"><img class=logo src="${LOGO}" height=${Math.round(150 * k)}></div>
 <h1 class=s style="font-size:${64 * k}px;line-height:1.05">Escanea. <span class=o>Elige.</span><br>Disfruta.</h1>${qrBox(Math.round(280 * k), 0)}
 <p class=s style="font-size:${26 * k}px">Consulta nuestro menú digital</p><p style="font-weight:700;font-size:${18 * k}px;color:${O}">dfithouse.villeda.com.mx/menu</p></div>`;
await png(out("06_Material_Publicitario", "Tarjeta_mesa_10x15cm_BORRADOR.png"), mm(100), mm(150), poster(mm(100), mm(150), 0.55), "", 3);
await png(out("06_Material_Publicitario", "Cartel_mostrador_A4_BORRADOR.png"), mm(210), mm(297), poster(mm(210), mm(297), 1.3), "", 2);
await pdf(out("06_Material_Publicitario", "Tarjeta_mesa_10x15cm_BORRADOR.pdf"), mm(100), mm(150), poster(mm(100), mm(150), 0.55));
await pdf(out("06_Material_Publicitario", "Cartel_mostrador_A4_BORRADOR.pdf"), mm(210), mm(297), poster(mm(210), mm(297), 1.3));
const stk = `<div class=page style="width:${mm(70)}px;height:${mm(70)}px;background:${CR};display:grid;place-items:center;text-align:center"><div><div class=qr style="width:${mm(46)}px;height:${mm(46)}px;margin:auto">${qrSvg}</div><p class=s style="font-size:${mm(5)}px;margin-top:${mm(2)}px">Escanea el menú</p></div></div>`;
await png(out("06_Material_Publicitario", "Sticker_7x7cm_BORRADOR.png"), mm(70), mm(70), stk, "", 4); await pdf(out("06_Material_Publicitario", "Sticker_7x7cm_BORRADOR.pdf"), mm(70), mm(70), stk);
await png(out("06_Material_Publicitario", "Pantalla_horizontal_1920x1080.png"), 1920, 1080, `<div class=page style="width:1920px;height:1080px;background:${GD};color:${CR};display:flex;align-items:center;justify-content:space-around;padding:0 120px">
 <div><div style="background:${CR};display:inline-block;padding:20px 36px"><img class=logo src="${LOGO}" height=170></div><h1 class=s style="font-size:120px;line-height:1;margin-top:40px">Nuevo menú<br><span class=o>digital</span></h1><p class=eb style="margin-top:28px;font-size:26px">Healthy · High protein · Fresh food</p></div>
 <div style="text-align:center">${qrBox(460, 0)}<p class=s style="font-size:40px;margin-top:26px">Escanea. Elige. Disfruta.</p><p style="color:${O};font-weight:700;font-size:26px">dfithouse.villeda.com.mx/menu</p></div></div>`);
await png(out("06_Material_Publicitario", "Cartel_nuevo_menu_A4_BORRADOR.png"), mm(210), mm(297), `<div class=page style="width:${mm(210)}px;height:${mm(297)}px;background:${O};color:#fff;display:flex;flex-direction:column;justify-content:space-between;padding:90px 80px"><p class=eb style="color:${GD};font-size:24px">Nuevo</p><h1 class=s style="font-size:185px;line-height:.92;color:${GD}">Menú<br><span style="color:#fff">D Fit<br>House</span></h1><div style="display:flex;justify-content:space-between;align-items:end"><p style="font-size:26px;font-weight:700;max-width:420px">Desayunos, bowls, ensaladas y platillos con proteína a elegir.</p>${qrBox(250, 0)}</div></div>`, "", 2);
await png(out("06_Material_Publicitario", "Tarjeta_presentacion_digital_1080x1350_BORRADOR.png"), 1080, 1350, `<div class=page style="width:1080px;height:1350px;background:${CR};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:36px;text-align:center"><img class=logo src="${LOGO}" width=420><p class=eb style="font-size:24px">Healthy · High protein · Fresh food</p>${qrBox(360, 0)}<p class=s style="font-size:38px">dfithouse.villeda.com.mx</p><p style="font-size:26px">Golden Gym · Tepic, Nayarit · Instagram @dfit_house</p><p style="font-size:22px;color:#777">WhatsApp: pendiente de confirmar</p></div>`);

/* ---------- Redes ---------- */
const post = (eb, h, sub, w = 1080, hh = 1350, dark = true) => `<div class=page style="width:${w}px;height:${hh}px;background:${dark ? GD : CR};color:${dark ? CR : INK};display:flex;flex-direction:column;justify-content:space-between;padding:${hh > 1500 ? 170 : 90}px 80px ${hh > 1500 ? 200 : 90}px">
 <div style="display:flex;justify-content:space-between;align-items:center"><div style="background:${CR};padding:8px 16px"><img class=logo src="${LOGO}" height=86></div><span class=eb style="font-size:22px">Tepic</span></div>
 <div><p class=eb style="font-size:28px;margin-bottom:24px">${eb}</p><h1 class=s style="font-size:${hh > 1500 ? 150 : 128}px;line-height:1">${h}</h1><p style="font-size:34px;margin-top:30px;max-width:820px;opacity:.9">${sub}</p></div>
 <p style="font-size:24px;letter-spacing:.12em;text-transform:uppercase;opacity:.8">dfithouse.villeda.com.mx</p></div>`;
const posts = [
  ["Healthy · High protein", "Conoce <span class=o>D Fit House</span>", "Comida saludable alta en proteína: bowls, desayunos y más.", 1],
  ["Nuevo", "Menú <span class=o>digital</span>", "Consulta el menú completo desde tu celular.", 1],
  ["Desayunos", "Empieza <span class=o>fuerte</span>", "Huevos, omelettes y más para arrancar el día.", 0],
  ["Desayunos premium", "Waffles, chilaquiles y <span class=o>Fuel Toast</span>", "Desayunos para comenzar con energía.", 1],
  ["Bowl House", "Elige tu <span class=o>proteína</span>", "Res, pollo, salmón o atún sobre base de arroz o pasta.", 0],
  ["Platillo House", "Un plato <span class=o>completo</span>", "Verduras, proteína a elegir y ensalada fresca.", 1],
  ["Fresh Tuna", "Ceviche de <span class=o>atún fresco</span>", "Cítricos, pepino y cebolla morada.", 0],
  ["Ensaladas", "Fresca y <span class=o>balanceada</span>", "Con la proteína que tú elijas.", 1],
  ["Menú digital", "Escanea. <span class=o>Elige.</span> Disfruta.", "Encuentra el QR en tu mesa o en el mostrador.", 1],
  ["Pedidos", "Ordena por <span class=o>WhatsApp</span>", "Arma tu pedido en la web y envíalo. Sujeto a confirmación.", 0],
];
for (const [n, [e, h, s, d]] of posts.entries()) await png(out("04_Redes_Sociales", `Post_${String(n + 1).padStart(2, "0")}_1080x1350.png`), 1080, 1350, post(e, h, s, 1080, 1350, !!d));
for (const [n, [e, h, s, d]] of posts.filter((_, i) => [1, 3, 4, 8, 9].includes(i)).entries()) await png(out("04_Redes_Sociales", `Historia_${n + 1}_1080x1920.png`), 1080, 1920, post(e, h, s, 1080, 1920, !!d));
const car = [["Nuevo menú", "El menú <span class=o>D Fit House</span>", "Desliza para conocerlo", 1], ["Desayunos", "Desayunos <span class=o>clásicos</span>", "Y también premium", 0], ["Bowls y platillos", "Elige tu <span class=o>proteína</span>", "Res · Pollo · Salmón · Atún", 1], ["Ensaladas", "Fresco, ligero, <span class=o>completo</span>", "Con proteína a elegir", 0], ["Ordena", "Escanea y <span class=o>pide</span>", "dfithouse.villeda.com.mx/menu", 1]];
for (const [n, [e, h, s, d]] of car.entries()) await png(out("04_Redes_Sociales", `Carrusel_lanzamiento_${n + 1}_1080x1350.png`), 1080, 1350, post(e, h, s, 1080, 1350, !!d));
for (const [n, t] of ["Menú", "Desayunos", "Bowls", "Pedidos"].entries()) await png(out("04_Redes_Sociales", `Destacada_${t}_1080x1920.png`), 1080, 1920, `<div class=page style="width:1080px;height:1920px;background:${G};display:grid;place-items:center;color:${CR}"><div style="text-align:center"><div style="background:${CR};padding:20px 36px;display:inline-block"><img class=logo src="${LOGO}" height=190></div><h1 class=s style="font-size:130px;margin-top:60px">${t}</h1></div></div>`);
await png(out("04_Redes_Sociales", "Portada_Facebook_1640x624.png"), 1640, 624, `<div class=page style="width:1640px;height:624px;background:${GD};color:${CR};display:flex;align-items:center;gap:80px;padding:0 140px"><div style="background:${CR};padding:16px 30px"><img class=logo src="${LOGO}" height=300></div><div><p class=eb style="font-size:26px">Healthy · High protein · Fresh food</p><h1 class=s style="font-size:96px;line-height:1.05">Come bien.<br><span class=o>Vive mejor.</span></h1></div></div>`);
fs.writeFileSync(out("04_Redes_Sociales", "Textos_bios_y_publicaciones.txt"), `BIO INSTAGRAM (propuesta)
D Fit House · Comida saludable alta en proteína
Bowls, desayunos y platillos con proteína a elegir
Golden Gym · Tepic
Menú y pedidos 👇
dfithouse.villeda.com.mx

BIO FACEBOOK (propuesta)
D Fit House: comida saludable alta en proteína en Golden Gym, Tepic, Nayarit. Desayunos, bowls, ensaladas y platillos. Consulta el menú digital y pide por WhatsApp.

TEXTOS (sin promociones ni descuentos; solo hechos del menú)
01 Conoce D Fit House: comida saludable alta en proteína, en Golden Gym, Tepic. Menú completo en dfithouse.villeda.com.mx
02 Ya tenemos menú digital. Consúltalo desde tu celular: dfithouse.villeda.com.mx/menu
03 Desayunos para arrancar el día: huevos, omelettes y más. Mira el menú.
04 Desayunos premium: Waffles House, chilaquiles, Yogu-Fruit y Fuel Toast.
05 Bowl House: elige tu proteína (res, pollo, salmón o atún) y arma tu bowl.
06 Platillo House: verduras al vapor, proteína a elegir y ensalada fresca.
07 Fresh Tuna: ceviche de atún fresco, marinado en cítricos.
08 Ensaladas frescas con la proteína que elijas.
09 Escanea el QR en tu mesa y consulta el menú digital.
10 Ordena por WhatsApp: arma tu pedido en la web y envíalo. Sujeto a confirmación del establecimiento.
CTA: "Ordena en dfithouse.villeda.com.mx/menu"
`);

/* ---------- Manual de identidad ---------- */
const sw = (c, n, t) => `<div style="flex:1"><div style="height:140px;background:${c};border:1px solid #0002"></div><b>${n}</b><br>${c}${t ? `<br><small>${t}</small>` : ""}</div>`;
const mp = (t, b) => `<div class=page style="width:1123px;height:794px;padding:60px 80px;background:${CR}"><h2 class=s style="font-size:42px;color:${G};border-bottom:3px solid ${O};padding-bottom:8px;margin-bottom:26px">${t}</h2><div style="font-size:17px;line-height:1.5">${b}</div></div>`;
const man = [
  `<div class=page style="width:1123px;height:794px;background:${GD};color:${CR};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:26px"><div style="background:${CR};padding:16px 30px"><img class=logo src="${LOGO}" height=200></div><h1 class=s style="font-size:62px">Mini manual de identidad</h1><p class=eb>VILLEDA Inc. × D Fit House</p></div>`,
  mp("Paleta cromática", `<div style="display:flex;gap:16px">${sw(G, "Verde bosque", "Principal")}${sw(GD, "Verde oscuro", "Fondos")}${sw(O, "Naranja", "Acentos y botones")}${sw(CR, "Crema", "Fondo base")}${sw(INK, "Negro carbón", "Texto")}</div><p style="margin-top:24px">Proporción orientativa: crema 50%, verde 35%, naranja 10%, carbón 5%. Contraste texto/fondo ≥ 4.5:1. Ajustar a los colores finales del logotipo original.</p>`),
  mp("Tipografía", `<p class=s style="font-size:56px">Fraunces — Encabezados</p><p style="font-size:34px;font-weight:600;margin-top:14px">Manrope — Textos, precios y botones</p><p style="margin-top:20px">Máximo dos familias. Títulos en Fraunces Bold con interlineado 1.0–1.1; texto en Manrope 400/600; precios en Manrope 800.</p>`),
  mp("Logotipo", `<p>Se conserva el logotipo original; no se rediseña. Versiones: sobre crema (preferida) y sobre placa crema cuando el fondo es oscuro.</p><div style="display:flex;gap:30px;margin-top:20px;align-items:center"><div style="background:${CR};border:1px solid #0002;padding:20px"><img class=logo src="${LOGO}" height=170></div><div style="background:${GD};padding:30px"><div style="background:${CR};padding:10px 18px"><img class=logo src="${LOGO}" height=120></div></div></div><p style="margin-top:20px">Margen de protección: la altura de la letra «D» alrededor. Tamaño mínimo: 24 mm impreso / 90 px en pantalla. <b>Pendiente:</b> archivo vectorial (SVG/AI/PDF); se usa el PNG original entregado por el cliente.</p>`),
  mp("Fotografía y diseño", `<ul style="padding-left:22px"><li>Fotografía real de platillos del establecimiento, cenital o a 45°, luz suave, fondos crema o verdes.</li><li>No usar imágenes de stock presentadas como propias.</li><li>Tarjetas: fondo blanco, borde superior naranja, esquinas rectas, sin sombras artificiales.</li><li>Botones: naranja sólido, texto blanco Manrope 700, altura mínima 44 px.</li><li>Publicaciones: 1080×1350, titular Fraunces con una palabra en naranja, logotipo arriba.</li></ul>`),
  mp("Reglas de comunicación y usos incorrectos", `<ul style="padding-left:22px"><li>Tono cercano, claro y positivo. Sin promesas médicas ni datos nutricionales no verificados.</li><li>Solo promociones y precios aprobados por el negocio.</li><li>Pedidos por WhatsApp sujetos a confirmación.</li></ul><p style="margin-top:18px"><b>Evitar:</b> deformar o recolorear el logotipo · fondos que reduzcan su contraste · más de dos tipografías · textos sobre fotos sin contraste · degradados y sombras decorativas · emojis como recurso visual principal.</p>`),
];
await pdf(out("01_Identidad_Visual", "Mini_manual_identidad_D_Fit_House.pdf"), 1123, 794, man.join(""));
await browser.close(); console.log("ok");
