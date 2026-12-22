import type { Metadata } from "next";
import { Suspense } from "react";
import MenuView from "@/components/MenuView";
import { CATEGORIES, fromPrice, mxn } from "@/lib/menu";
import { getData, visible } from "@/lib/store";
import { SITE } from "@/lib/site";
import MenuClient from "./MenuClient";
export const metadata: Metadata = {
  title: "Menú | D Fit House Tepic: desayunos, bowls y ensaladas",
  description: "Menú de D Fit House en Tepic: desayunos, desayunos premium, platillos House, bowls y ensaladas con proteína a elegir. Precios en MXN y pedido por WhatsApp.",
  alternates: { canonical: "/menu" },
};
export const dynamic = "force-dynamic";
export default async function MenuPage() {
  const data = await getData(); const ITEMS = visible(data);
  const ld = { "@context": "https://schema.org", "@type": "Menu", name: "Menú D Fit House", inLanguage: "es-MX", url: `${SITE.url}/menu`,
    hasMenuSection: CATEGORIES.map(c => ({ "@type": "MenuSection", name: c.name, hasMenuItem: ITEMS.filter(i => i.cat === c.id).map(i => ({ "@type": "MenuItem", name: i.name, description: i.desc,
      offers: { "@type": "Offer", price: fromPrice(i), priceCurrency: "MXN" } })) })) };
  return (
    <div className="wrap sec"><h1 className="serif">Menú</h1>
      <p className="lead2">Elige tu platillo, personaliza la proteína y arma tu pedido para enviarlo por WhatsApp.</p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <Suspense fallback={<MenuView items={ITEMS} order={data.settings.catOrder} />}><MenuClient items={ITEMS} order={data.settings.catOrder} /></Suspense>
      {/* Texto indexable sin JS */}
      <noscript>{ITEMS.map(i => <p key={i.id}><b>{i.name}</b> {mxn(fromPrice(i))} — {i.desc}</p>)}</noscript>
    </div>
  );
}
