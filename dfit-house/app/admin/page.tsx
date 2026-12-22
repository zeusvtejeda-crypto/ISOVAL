import type { Metadata } from "next";
import { CATEGORIES } from "@/lib/menu";
import { isAdmin } from "@/lib/auth";
import { getData } from "@/lib/store";
import { addItem, doLogin, doLogout, moveCat, saveItem, saveSettings } from "./actions";
export const metadata: Metadata = { title: "Administración | D Fit House", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Admin({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const sp = await searchParams;
  if (!(await isAdmin())) return (
    <div className="wrap sec"><h1 className="serif">Administración</h1>
      <form action={doLogin} style={{ maxWidth: 360 }}><label>Contraseña<input name="p" type="password" required autoComplete="current-password" /></label>
        {sp.err && <p className="warn">Contraseña incorrecta o acceso no configurado.</p>}<button className="btn btn-o">Entrar</button></form></div>);
  const d = await getData(); const name = (id: string) => CATEGORIES.find(c => c.id === id)?.name ?? id;
  return (
    <div className="wrap sec adm"><div className="row"><h1 className="serif">Administración</h1><form action={doLogout}><button className="btn btn-l sm" style={{ color: "var(--g)", borderColor: "var(--g)" }}>Salir</button></form></div>
      <p className="note warn">Aviso interno: los precios actuales son del menú anterior; confirmar con el cliente antes de publicar.</p>{sp.ok && <p className="note">Guardado.</p>}{sp.err && <p className="warn">Revisa los datos.</p>}
      <h2 className="serif">Contacto y horarios</h2>
      <form action={saveSettings}><label>WhatsApp de pedidos (con lada, solo dígitos)<input name="wa" defaultValue={d.settings.wa} /></label>
        <label>Teléfono<input name="phone" defaultValue={d.settings.phone} /></label><label>Horarios<input name="hours" defaultValue={d.settings.hours} /></label>
        <label>Dirección<input name="address" defaultValue={d.settings.address} /></label><button className="btn btn-o">Guardar</button></form>
      <h2 className="serif">Orden de categorías</h2>
      {d.settings.catOrder.map(id => <form key={id} action={moveCat} className="row"><input type="hidden" name="id" value={id} /><span>{name(id)}</span>
        <span><button name="dir" value="up" className="lnk">Subir</button> · <button name="dir" value="down" className="lnk">Bajar</button></span></form>)}
      <h2 className="serif">Productos</h2>
      {d.items.map(i => <form key={i.id} action={saveItem} className="card"><input type="hidden" name="id" value={i.id} />
        <label>Nombre<input name="name" defaultValue={i.name} /></label><label>Descripción<textarea name="desc" rows={3} defaultValue={i.desc} /></label>
        {i.variants ? i.variants.map((v, k) => <label key={v.label}>Precio {v.label} (MXN)<input name={`v${k}`} type="number" min="0" step="1" defaultValue={v.price} /></label>)
          : <label>Precio (MXN)<input name="price" type="number" min="0" step="1" defaultValue={i.price} /></label>}
        {i.addons?.map((a, k) => <label key={a.label}>Complemento {a.label} (MXN)<input name={`a${k}`} type="number" min="0" defaultValue={a.price} /></label>)}
        <label><input type="checkbox" name="active" defaultChecked={i.active !== false} style={{ display: "inline", width: "auto", minHeight: 0 }} /> Visible</label>
        <label><input type="checkbox" name="soldOut" defaultChecked={!!i.soldOut} style={{ display: "inline", width: "auto", minHeight: 0 }} /> Agotado</label>
        <button className="btn btn-o sm">Guardar {i.name}</button></form>)}
      <h2 className="serif">Nuevo producto</h2>
      <form action={addItem} className="card"><label>Categoría<select name="cat">{d.settings.catOrder.map(id => <option key={id} value={id}>{name(id)}</option>)}</select></label>
        <label>Nombre<input name="name" required /></label><label>Descripción<textarea name="desc" rows={3} /></label><label>Precio (MXN)<input name="price" type="number" min="0" required /></label><button className="btn btn-o sm">Agregar</button></form>
    </div>);
}
