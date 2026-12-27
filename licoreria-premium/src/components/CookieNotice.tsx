"use client";
import { useEffect, useState } from "react";

const KEY = "aviso-almacenamiento";

export default function CookieNotice() {
  const [show, setShow] = useState(false);
  useEffect(() => { try { setShow(localStorage.getItem(KEY) !== "1"); } catch { setShow(true); } }, []);
  if (!show) return null;
  return (
    <aside aria-label="Cookies" className="bottom-[84px] md:bottom-6" style={{ position: "fixed", left: 12, right: 12, zIndex: 45, maxWidth: 420, display: "flex", gap: 12, alignItems: "center", background: "#FAF6EF", color: "#22170F", border: "1px solid rgba(0,0,0,.12)", borderRadius: 14, padding: "12px 14px", boxShadow: "0 10px 30px rgba(0,0,0,.3)", fontSize: 13, lineHeight: 1.5 }}>
      <p style={{ margin: 0 }}>Guardamos tu pedido y preferencias en tu navegador. No usamos cookies de publicidad. <a href="/privacidad" style={{ color: "#6B3F14", textDecoration: "underline" }}>Privacidad</a></p>
      <button type="button" onClick={() => { try { localStorage.setItem(KEY, "1"); } catch {} setShow(false); }} style={{ flexShrink: 0, background: "#22170F", color: "#fff", border: 0, borderRadius: 999, padding: "10px 16px", cursor: "pointer" }}>Entendido</button>
    </aside>
  );
}
