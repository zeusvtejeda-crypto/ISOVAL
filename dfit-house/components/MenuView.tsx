"use client";
import { useMemo, useState } from "react";
import { CATEGORIES, fromPrice, mxn, type Item } from "@/lib/menu";
import { useCart } from "./Cart";
import Link from "next/link";

function Card({ it, onOpen }: { it: Item; onOpen: (i: Item) => void }) {
  const multi = !!it.variants;
  return (
    <article className="card">
      <h3 className="serif">{it.name}</h3>
      <p>{it.desc}</p>
      <div className="row"><span className="price">{(multi || it.from) && "Desde "}{mxn(fromPrice(it))}</span>
        {it.soldOut ? <span className="note warn">Agotado</span> : <button className="btn btn-o sm" onClick={() => onOpen(it)} aria-label={`Elegir ${it.name}`}>Elegir</button>}</div>
    </article>
  );
}
function Sheet({ it, close }: { it: Item; close: () => void }) {
  const { add } = useCart();
  const [vi, setVi] = useState(0); const [ad, setAd] = useState<string[]>([]); const [qty, setQty] = useState(1); const [ok, setOk] = useState(false);
  const base = it.variants ? it.variants[vi].price : it.price!;
  const extras = (it.addons ?? []).filter(a => ad.includes(a.label)).reduce((s, a) => s + a.price, 0);
  return (
    <div className="ovl" role="dialog" aria-modal="true" aria-label={it.name} onKeyDown={e => e.key === "Escape" && close()} onClick={e => e.target === e.currentTarget && close()}>
      <div className="sheet">
        <button className="x" onClick={close} aria-label="Cerrar" autoFocus>×</button>
        <h3 className="serif">{it.name}</h3><p>{it.desc}</p>
        {it.variants && <fieldset><legend>Opción</legend>{it.variants.map((v, i) => (
          <label key={v.label} className="opt"><input type="radio" name="v" checked={vi === i} onChange={() => setVi(i)} />{v.label}<b>{mxn(v.price)}</b></label>))}</fieldset>}
        {it.addons && <fieldset><legend>Complementos</legend>{it.addons.map(a => (
          <label key={a.label} className="opt"><input type="checkbox" checked={ad.includes(a.label)} onChange={e => setAd(e.target.checked ? [...ad, a.label] : ad.filter(x => x !== a.label))} />{a.label}<b>+{mxn(a.price)}</b></label>))}</fieldset>}
        <div className="row">
          <div className="qty"><button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Menos">−</button><span aria-live="polite">{qty}</span><button onClick={() => setQty(Math.min(20, qty + 1))} aria-label="Más">+</button></div>
          <button className="btn btn-o" onClick={() => { add({ id: it.id, name: it.name, variant: it.variants?.[vi].label, addons: ad, unit: base + extras, qty }); setOk(true); setTimeout(close, 700); }}>
            {ok ? "Agregado ✓" : `Agregar · ${mxn((base + extras) * qty)}`}</button>
        </div>
      </div>
    </div>
  );
}
export default function MenuView({ initial = "todo", items = [], order = [] }: { initial?: string; items?: Item[]; order?: string[] }) {
  const [cat, setCat] = useState(initial); const [q, setQ] = useState(""); const [sel, setSel] = useState<Item | null>(null);
  const { count } = useCart();
  const cats = (order.length ? order : CATEGORIES.map(c => c.id)).map(id => CATEGORIES.find(c => c.id === id)).filter(Boolean) as { id: string; name: string }[];
  const list = useMemo(() => items.filter(i => (cat === "todo" || i.cat === cat) && (i.name + " " + i.desc).toLowerCase().includes(q.trim().toLowerCase())), [cat, q, items]);
  return (
    <>
      <div className="tools">
        <label className="sr" htmlFor="q">Buscar platillo</label>
        <input id="q" type="search" placeholder="Buscar platillo…" value={q} onChange={e => setQ(e.target.value)} />
        <div className="tabs" role="tablist" aria-label="Categorías">
          {[{ id: "todo", name: "Todo" }, ...cats].map(c => <button key={c.id} role="tab" aria-selected={cat === c.id} className={cat === c.id ? "on" : ""} onClick={() => setCat(c.id)}>{c.name}</button>)}
        </div>
      </div>
      <div className="grid">{list.map(i => <Card key={i.id} it={i} onOpen={setSel} />)}</div>
      {list.length === 0 && <p>No encontramos platillos con esa búsqueda.</p>}
      {count > 0 && <Link href="/pedidos" className="btn btn-o fab">Ver pedido ({count})</Link>}
      {sel && <Sheet it={sel} close={() => setSel(null)} />}
    </>
  );
}
