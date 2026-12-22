import type { Metadata } from "next";
import Order from "@/components/Order";
export const metadata: Metadata = { title: "Tu pedido | D Fit House", description: "Revisa tu pedido de D Fit House y envíalo por WhatsApp para confirmación del establecimiento.", alternates: { canonical: "/pedidos" }, robots: { index: false, follow: true } };
export default function P() { return <div className="wrap sec"><h1 className="serif">Tu pedido</h1><Order /></div>; }
