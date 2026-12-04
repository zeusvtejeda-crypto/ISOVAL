import { site, productById } from "@/config/site";
import { money } from "./format";
import type { Line, Order } from "./whatsapp";

const INK = "#2A1A10", GOLD = "#8A6428", LINE = "#D9C7A3", BG = "#FDF6EB";
const pad = (n: number, l = 3) => String(n).padStart(l, "0");

/** Folio consecutivo local (CEC-AAMMDD-001). Se conserva hasta vaciar el pedido. */
export function folio() {
  const cur = localStorage.getItem("ticket:cur");
  if (cur) return cur;
  const n = (parseInt(localStorage.getItem("ticket:n") || "0", 10) || 0) + 1;
  localStorage.setItem("ticket:n", String(n));
  const d = new Date();
  const f = `CEC-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1, 2)}${pad(d.getDate(), 2)}-${pad(n)}`;
  localStorage.setItem("ticket:cur", f);
  return f;
}
export const resetFolio = () => { try { localStorage.removeItem("ticket:cur"); } catch {} };

const fmtDate = (d: string) => (d ? new Date(d + "T12:00:00").toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "Por acordar");

function img(src: string) { return new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; }); }

/** Dibuja el ticket en un canvas y devuelve un PNG. */
export async function makeTicket(lines: Line[], o: Order): Promise<{ blob: Blob; name: string; folio: string }> {
  const W = 600, S = 2, M = 40, serif = "Georgia, 'Times New Roman', serif", sans = "Arial, Helvetica, sans-serif";
  const f = folio();
  const probe = document.createElement("canvas").getContext("2d")!;
  const wrap = (t: string, w: number, font: string) => { probe.font = font; const out: string[] = []; let cur = ""; for (const word of t.split(/\s+/)) { const x = cur ? cur + " " + word : word; if (probe.measureText(x).width > w && cur) { out.push(cur); cur = word; } else cur = x; } if (cur) out.push(cur); return out; };

  type Row = { kind: "text" | "line" | "gap" | "item"; text?: string; font?: string; color?: string; align?: "left" | "center"; h: number; right?: string };
  const rows: Row[] = [];
  const T = (text: string, font: string, color = INK, h = 22, align: "left" | "center" = "left") => wrap(text, W - 2 * M, font).forEach((t) => rows.push({ kind: "text", text: t, font, color, h, align }));
  const KV = (k: string, v: string) => { wrap(`${k}: ${v}`, W - 2 * M, `14px ${sans}`).forEach((t, i) => rows.push({ kind: "text", text: t, font: i === 0 ? `14px ${sans}` : `14px ${sans}`, color: INK, h: 20, align: "left" })); };
  const gap = (h = 10) => rows.push({ kind: "gap", h });
  const hr = () => rows.push({ kind: "line", h: 18 });

  const d = new Date();
  T(`Folio ${f}`, `bold 15px ${sans}`, GOLD, 22, "center");
  T(d.toLocaleString("es-MX", { dateStyle: "long", timeStyle: "short" }), `13px ${sans}`, INK, 20, "center");
  hr();
  KV("Cliente", o.name || "—");
  KV("Entrega deseada", fmtDate(o.date));
  KV("Modalidad", o.delivery === "entrega" ? "Entrega a domicilio" : "Recolección");
  if (o.delivery === "entrega" && o.address) KV("Dirección", o.address);
  hr();
  rows.push({ kind: "text", text: "CANT.   DESCRIPCIÓN", font: `bold 12px ${sans}`, color: GOLD, h: 20, align: "left", right: "IMPORTE" });
  let total = 0, priced = true;
  for (const l of lines) {
    const p = productById(l.id); if (!p) continue;
    const amt = p.price != null ? money(p.price * l.qty) : "Por confirmar";
    if (p.price != null) total += p.price * l.qty; else priced = false;
    const nm = wrap(p.name, W - 2 * M - 150, `bold 15px ${sans}`);
    nm.forEach((t, i) => rows.push({ kind: "item", text: (i === 0 ? `${l.qty} ×   ` : "         ") + t, font: `bold 15px ${sans}`, color: INK, h: 22, align: "left", right: i === 0 ? amt : "" }));
    if (l.note) wrap(`Personalización: ${l.note}`, W - 2 * M - 50, `italic 13px ${sans}`).forEach((t) => rows.push({ kind: "text", text: "         " + t, font: `italic 13px ${sans}`, color: "#6b5844", h: 19, align: "left" }));
    gap(4);
  }
  hr();
  rows.push({ kind: "item", text: "TOTAL", font: `bold 20px ${serif}`, color: INK, h: 30, align: "left", right: priced && lines.length ? money(total) : "Por confirmar" });
  if (o.dedication) { gap(6); T(`Dedicatoria: “${o.dedication}”`, `italic 15px ${serif}`, INK, 22); }
  if (o.notes) { gap(4); KV("Notas", o.notes); }
  gap(8); hr();
  T("Este ticket es informativo. Precio final, disponibilidad y entrega se confirman por WhatsApp.", `12px ${sans}`, "#6b5844", 18, "center");
  gap(6);
  T("¡Gracias por tu pedido!", `italic 18px ${serif}`, GOLD, 26, "center");
  T(`${site.brand.city}, ${site.brand.state} · WhatsApp ${site.contact.whatsapp.replace(/^52/, "").replace(/(\d{3})(\d{3})(\d{4})/, "$1 $2 $3")}`, `12px ${sans}`, INK, 18, "center");
  T("cacaoencaja.com", `bold 12px ${sans}`, GOLD, 18, "center");

  const logo = await img("/logo.webp").catch(() => null);
  const logoH = logo ? Math.round((W - 2 * M - 120) * (logo.height / logo.width)) : 0;
  const head = M + logoH + 16;
  const H = head + rows.reduce((s, r) => s + r.h, 0) + M;
  const cv = document.createElement("canvas"); cv.width = W * S; cv.height = H * S;
  const c = cv.getContext("2d")!; c.scale(S, S);
  c.fillStyle = BG; c.fillRect(0, 0, W, H);
  c.strokeStyle = GOLD; c.lineWidth = 1; c.strokeRect(12.5, 12.5, W - 25, H - 25);
  c.strokeStyle = LINE; c.strokeRect(17.5, 17.5, W - 35, H - 35);
  if (logo) c.drawImage(logo, (W - (W - 2 * M - 120)) / 2, M - 10, W - 2 * M - 120, logoH);
  let y = head;
  c.textBaseline = "alphabetic";
  for (const r of rows) {
    if (r.kind === "line") { c.strokeStyle = LINE; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(M, y + r.h / 2); c.lineTo(W - M, y + r.h / 2); c.stroke(); c.setLineDash([]); }
    else if (r.kind !== "gap") {
      c.font = r.font!; c.fillStyle = r.color!;
      if (r.align === "center") { c.textAlign = "center"; c.fillText(r.text!, W / 2, y + r.h - 6); }
      else { c.textAlign = "left"; c.fillText(r.text!, M, y + r.h - 6); if (r.right) { c.textAlign = "right"; c.fillText(r.right, W - M, y + r.h - 6); } }
    }
    y += r.h;
  }
  const blob: Blob = await new Promise((ok) => cv.toBlob((b) => ok(b!), "image/png"));
  return { blob, name: `ticket-${f}.png`, folio: f };
}

/** Comparte (móvil) o descarga el ticket. */
export async function deliverTicket(lines: Line[], o: Order) {
  const t = await makeTicket(lines, o);
  const file = new File([t.blob], t.name, { type: "image/png" });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) { try { await nav.share({ files: [file], title: `Ticket ${t.folio}` }); return t; } catch (e) { if ((e as Error).name === "AbortError") return t; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(t.blob); a.download = t.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  return t;
}
