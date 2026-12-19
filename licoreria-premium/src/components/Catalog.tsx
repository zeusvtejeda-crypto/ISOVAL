"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Eye, Plus, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { effectiveAvailability, type Product } from "@/config/products";
import { AVAILABILITY_OPTIONS, PRICE_BANDS, brandsOf, kindsOf, norm, presentationsOf, productBrand, productKind } from "@/lib/catalogMeta";
import { whatsappLink } from "@/lib/whatsapp";
import { AvailabilityBadge } from "./ui/AvailabilityBadge";
import { BottleArt } from "./ui/BottleArt";
import { Price } from "./ui/Price";
import { PromoBurst } from "./ui/PromoBurst";
import { CurtainReveal, SplitText } from "./motion";

type Sort = "destacados" | "precio-asc" | "precio-desc";

export function Catalog({ products, onDetails, onAdd }: { products: Product[]; onDetails: (i: number) => void; onAdd: (p: Product) => void }) {
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<string | null>(null);
  const [brand, setBrand] = useState<string | null>(null);
  const [pres, setPres] = useState<string | null>(null);
  const [band, setBand] = useState<string | null>(null);
  const [avail, setAvail] = useState<string>("todas");
  const [sort, setSort] = useState<Sort>("destacados");

  const kinds = useMemo(() => kindsOf(products), [products]);
  const brands = useMemo(() => brandsOf(products), [products]);
  const pressList = useMemo(() => presentationsOf(products), [products]);

  const rows = useMemo(() => {
    const nq = norm(q.trim());
    const b = PRICE_BANDS.find((x) => x.id === band);
    const out = products
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => {
        if (nq && !norm(`${p.name} ${p.note} ${productBrand(p)} ${productKind(p)}`).includes(nq)) return false;
        if (kind && productKind(p) !== kind) return false;
        if (brand && productBrand(p) !== brand) return false;
        if (pres && p.presentation !== pres) return false;
        if (b && (p.price == null || !b.test(p.price))) return false;
        if (avail !== "todas" && effectiveAvailability(p) !== avail) return false;
        return true;
      });
    if (sort !== "destacados") {
      const dir = sort === "precio-asc" ? 1 : -1;
      out.sort((a, c) => ((a.p.price ?? Infinity) - (c.p.price ?? Infinity)) * dir);
    }
    return out;
  }, [products, q, kind, brand, pres, band, avail, sort]);

  const active = !!(q || kind || brand || pres || band || avail !== "todas" || sort !== "destacados");
  const reset = () => {
    setQ("");
    setKind(null);
    setBrand(null);
    setPres(null);
    setBand(null);
    setAvail("todas");
    setSort("destacados");
  };

  return (
    <section id="catalogo" className="relative mx-auto max-w-6xl px-4 py-24 md:px-8 md:py-32">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.9 }} className="mb-10 text-center md:mb-12">
        <p className="eyebrow">Catálogo</p>
        <h2 className="font-display mt-3 text-4xl text-white md:text-6xl"><SplitText text="Encuentra la botella adecuada" inView /></h2>
        <p className="mx-auto mt-4 max-w-xl text-sm text-white/70">Filtra por tipo, marca, presentación, precio o disponibilidad. Los precios son los publicados; la existencia se confirma por WhatsApp.</p>
        <div className="mx-auto mt-5 h-px w-16 bg-gradient-to-r from-transparent via-[#d8c08a] to-transparent" />
      </motion.div>

      <div className="glass mb-8 space-y-4 rounded-3xl p-4 md:p-5" role="search" aria-label="Filtrar catálogo">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">Buscar botella</span>
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" aria-hidden />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar por nombre, marca o tipo"
              className="h-11 w-full rounded-full border border-white/10 bg-black/30 pl-10 pr-4 text-sm text-white placeholder:text-white/40 focus:border-[#d8c08a]/60 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-white/65">
            <span className="shrink-0">Ordenar</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 w-full rounded-full border border-white/10 bg-black/30 px-4 text-sm text-white focus:border-[#d8c08a]/60 focus:outline-none sm:w-auto">
              <option value="destacados">Destacados</option>
              <option value="precio-asc">Precio: menor a mayor</option>
              <option value="precio-desc">Precio: mayor a menor</option>
            </select>
          </label>
        </div>
        <ChipGroup label="Tipo" options={kinds} value={kind} onChange={setKind} />
        <ChipGroup label="Marca" options={brands} value={brand} onChange={setBrand} />
        <div className="grid gap-4 md:grid-cols-3">
          <ChipGroup label="Presentación" options={pressList} value={pres} onChange={setPres} />
          <ChipGroup label="Precio" options={PRICE_BANDS.map((b) => b.label)} value={PRICE_BANDS.find((b) => b.id === band)?.label ?? null} onChange={(l) => setBand(PRICE_BANDS.find((b) => b.label === l)?.id ?? null)} />
          <ChipGroup label="Disponibilidad" options={AVAILABILITY_OPTIONS.slice(1).map((o) => o.label)} value={AVAILABILITY_OPTIONS.find((o) => o.id === avail && o.id !== "todas")?.label ?? null} onChange={(l) => setAvail(AVAILABILITY_OPTIONS.find((o) => o.label === l)?.id ?? "todas")} />
        </div>
        <div className="flex items-center justify-between gap-3 text-xs text-white/65">
          <p aria-live="polite">{rows.length} {rows.length === 1 ? "botella" : "botellas"}{active ? " con tu selección" : ""}</p>
          {active && (
            <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-white/80 hover:text-white">
              <X className="h-3.5 w-3.5" /> Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {rows.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map(({ p, i }, n) => (
            <Card key={p.id} product={p} index={n} eager={n < 3} onDetails={() => onDetails(i)} onAdd={() => onAdd(p)} />
          ))}
        </div>
      ) : (
        <div className="glass rounded-3xl p-8 text-center">
          <p className="font-display text-2xl text-white">No encontramos esa combinación.</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-white/70">Quita algún filtro o cuéntanos qué buscas y te ayudamos a elegir por WhatsApp.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={reset} className="btn-glass">Limpiar filtros</button>
            <a href={whatsappLink("Hola, no encontré en el catálogo la botella que busco. ¿Me ayudan a elegir?")} target="_blank" rel="noopener noreferrer" className="btn-gold">Pedir ayuda</a>
          </div>
        </div>
      )}
    </section>
  );
}

function ChipGroup({ label, options, value, onChange }: { label: string; options: string[]; value: string | null; onChange: (v: string | null) => void }) {
  if (options.length < 2) return null;
  return (
    <fieldset className="min-w-0">
      <legend className="eyebrow mb-2">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        <Chip on={value === null} onClick={() => onChange(null)}>Todos</Chip>
        {options.map((o) => (
          <Chip key={o} on={value === o} onClick={() => onChange(value === o ? null : o)}>{o}</Chip>
        ))}
      </div>
    </fieldset>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`min-h-9 rounded-full border px-3.5 text-xs transition active:scale-95 ${on ? "border-[#d8c08a] bg-[#d8c08a]/15 text-[#e9d9ae]" : "border-white/10 bg-white/[0.03] text-white/70 hover:border-white/30 hover:text-white"}`}
    >
      {children}
    </button>
  );
}

function Card({ product: p, index, eager, onDetails, onAdd }: { product: Product; index: number; eager: boolean; onDetails: () => void; onAdd: () => void }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 180, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 180, damping: 18 });
  const glowX = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, delay: (index % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 900 }}
    >
      <motion.div
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
        onPointerLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d", ["--accent" as string]: p.ambience.key }}
        className="card group relative overflow-hidden rounded-[28px] p-5"
      >
        <motion.div aria-hidden className="pointer-events-none absolute -top-1/2 h-full w-1/2 rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-20" style={{ left: glowX, background: "var(--accent)", x: "-50%", filter: "blur(60px)" }} />
        <PromoBurst product={p} size={92} className="absolute right-3 top-3 z-10" />
        <button type="button" onClick={onDetails} className="relative block h-80 w-full" style={{ transform: "translateZ(40px)" }} aria-label={`Ver detalles de ${p.name}`}>
          <div className="absolute inset-x-10 bottom-2 h-6 rounded-[50%] bg-[var(--accent)] opacity-20 blur-xl" />
          <CurtainReveal className="relative h-full w-full" delay={(index % 3) * 0.12}>
            <div className="relative h-full w-full transition-transform duration-700 group-hover:-translate-y-2 group-hover:scale-[1.03]">
              <BottleArt product={p} sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 470px" eager={eager} />
            </div>
          </CurtainReveal>
        </button>
        <div className="relative mt-5 flex items-start justify-between gap-3" style={{ transform: "translateZ(24px)" }}>
          <div className="min-w-0">
            <h3 className="font-display truncate text-2xl text-white">{p.name}</h3>
            <p className="mt-0.5 text-xs text-white/65">{p.note}{p.presentation ? ` · ${p.presentation}` : ""}</p>
          </div>
          <Price product={p} />
        </div>
        <div className="relative mt-3">
          <AvailabilityBadge product={p} />
        </div>
        <div className="relative mt-5 grid grid-cols-2 gap-2">
          <button type="button" onClick={onDetails} className="btn-glass !h-11 justify-center text-xs" aria-label={`Detalles de ${p.name}`}>
            <Eye className="h-4 w-4" /> Detalles
          </button>
          <button type="button" onClick={onAdd} className="btn-gold !h-11 justify-center text-xs" aria-label={`Agregar ${p.name} al pedido`}>
            <Plus className="h-4 w-4" /> Agregar
          </button>
        </div>
      </motion.div>
    </motion.article>
  );
}
