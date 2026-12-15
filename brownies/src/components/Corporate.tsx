"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "@/lib/ease";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Building2, Send } from "lucide-react";
import { site } from "@/config/site";
import { hasPhone, quoteMessage, waLink, type Quote } from "@/lib/whatsapp";
import { scrollToId } from "@/lib/scroll";
import ImageSlot from "./ImageSlot";
import Split from "./Split";

gsap.registerPlugin(ScrollTrigger);
const empty: Quote = { interest: "Solicito cotización por volumen", name: "", company: "", phone: "", qty: "", product: "", date: "", comments: "" };

export default function Corporate() {
  const ref = useRef<HTMLElement>(null);
  const [q, setQ] = useState<Quote>({ ...empty, product: site.products[0].name });
  const [sent, setSent] = useState(false);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-corp-title] [data-w]", { yPercent: 35, opacity: 0, filter: "blur(10px)", duration: 1.7, stagger: 0.08, ease: "silk", scrollTrigger: { trigger: ref.current, start: "top 65%", end: "bottom top" } });
      gsap.from("[data-chip]", { y: 16, opacity: 0, stagger: 0.06, duration: 0.55, ease: "silk", scrollTrigger: { trigger: "[data-chips]", start: "top 85%", end: "bottom top" } });
      gsap.fromTo("[data-corp-img]", { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 1.6, ease: "inout", scrollTrigger: { trigger: "[data-corp-img]", start: "top 80%", end: "bottom top" } });
    });
    return () => mm.revert();
  }, []);
  const set = (k: keyof Quote) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setQ((s) => ({ ...s, [k]: e.target.value }));
  const submit = (e: React.FormEvent) => { e.preventDefault(); window.open(waLink(quoteMessage(q)), "_blank", "noopener"); setSent(true); };
  const today = new Date().toISOString().slice(0, 10);

  return (
    <section id="empresas" ref={ref} data-theme="wood" className="wood relative px-5 py-16 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1400px]">
        <p className="eyebrow flex items-center gap-2 !text-[#C9A45C]"><Building2 size={14} aria-hidden />Regalos empresariales</p>
        <h2 data-corp-title className="display mt-4 text-[clamp(1.9rem,7.5vw,7rem)] uppercase" aria-label="Los grandes detalles crean grandes relaciones.">
          <Split text="LOS GRANDES DETALLES" as="span" className="block" /><Split text="CREAN GRANDES" as="span" className="block" /><Split text="RELACIONES." as="span" className="block italic text-[#C9A45C]" />
        </h2>
        <p className="mt-6 max-w-2xl text-base opacity-80 md:text-lg">Para cafeterías, fruterías, restaurantes, tiendas, eventos y empresas. Cuéntanos tu negocio y te decimos qué esquema aplica: pedido por volumen, distribución u otro.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={() => { setQ((s) => ({ ...s, interest: "Quiero vender sus brownies en mi negocio" })); scrollToId("cotizar"); }} className="btn btn-gold justify-center" data-cursor>Quiero vender sus brownies</button>
          <button type="button" onClick={() => { setQ((s) => ({ ...s, interest: "Solicito cotización de pedido empresarial" })); scrollToId("cotizar"); }} className="btn btn-ghost glass justify-center" data-cursor>Cotizar pedido empresarial</button>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <div>
            <div data-corp-img className="frame hidden md:block"><ImageSlot emblem="building" src={null} alt="Regalos corporativos" hint="/fotos/corporativo.jpg" className="aspect-[4/5] w-full max-md:aspect-[16/7]" sizes="(max-width:1024px) 90vw, 45vw" /></div>
            <ul data-chips className="mt-4 flex md:mt-8 flex-wrap gap-2">{site.sectors.map((s) => <li data-chip key={s} className="glass glass-light rounded-full px-5 py-3 text-xs uppercase tracking-[.18em]">{s}</li>)}</ul>
          </div>
          <form id="cotizar" onSubmit={submit} className="glass glass-light scroll-mt-28 space-y-5 rounded-[32px] p-6 md:p-10">
            <h3 className="display text-4xl md:text-5xl">Solicita tu cotización</h3>
            <p className="text-sm opacity-70">Respondemos por WhatsApp.</p>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2"><label className="lbl" htmlFor="q-int">¿Qué necesitas?</label><select id="q-int" className="field field-light" value={q.interest} onChange={set("interest")}><option>Solicito cotización por volumen</option><option>Quiero vender sus brownies en mi negocio</option><option>Solicito cotización de pedido empresarial</option></select></div>
              <div><label className="lbl" htmlFor="q-name">Nombre</label><input id="q-name" required autoComplete="name" className="field field-light" value={q.name} onChange={set("name")} /></div>
              <div><label className="lbl" htmlFor="q-co">Empresa</label><input id="q-co" required autoComplete="organization" className="field field-light" value={q.company} onChange={set("company")} /></div>
              <div><label className="lbl" htmlFor="q-tel">Teléfono</label><input id="q-tel" required type="tel" inputMode="tel" autoComplete="tel" className="field field-light" value={q.phone} onChange={set("phone")} /></div>
              <div><label className="lbl" htmlFor="q-qty">Cantidad</label><input id="q-qty" required inputMode="numeric" placeholder="Ej. 50 cajas" className="field field-light" value={q.qty} onChange={set("qty")} /></div>
              <div><label className="lbl" htmlFor="q-prod">Presentación</label>
                <select id="q-prod" className="field field-light" value={q.product} onChange={set("product")}>{site.products.map((p) => <option key={p.id}>{p.name}</option>)}</select></div>
              <div><label className="lbl" htmlFor="q-date">Fecha requerida</label><input id="q-date" type="date" min={today} className="field field-light" value={q.date} onChange={set("date")} /></div>
            </div>
            <div><label className="lbl" htmlFor="q-com">Comentarios</label><textarea id="q-com" rows={3} className="field field-light" value={q.comments} onChange={set("comments")} /></div>
            {!hasPhone() && <p className="rounded-xl bg-[#C9A45C]/25 p-3 text-xs">Configura <code>NEXT_PUBLIC_WHATSAPP</code> para activar el envío.</p>}
            <button type="submit" disabled={!hasPhone()} className="btn btn-dark w-full justify-center disabled:opacity-40" data-cursor><Send size={15} aria-hidden />Enviar cotización por WhatsApp</button>
            {sent && <p role="status" className="text-center text-sm text-[#C9A45C]">Se abrió WhatsApp con tu solicitud. ¡Gracias!</p>}
          </form>
        </div>
      </div>
    </section>
  );
}
