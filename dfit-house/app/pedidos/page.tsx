import type { Metadata } from "next";
import Order from "@/components/Order";
import { getData } from "@/lib/store";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tu pedido | D Fit House", description: "Revisa tu pedido de D Fit House y envíalo por WhatsApp para confirmación del establecimiento.", alternates: { canonical: "/pedidos" }, robots: { index: false, follow: true } };
export default async function P() { const d = await getData(); return <div className="wrap sec"><h1 className="serif">Tu pedido</h1><Order wa={d.settings.wa.replace(/\D/g, "")} /></div>; }
