"use client";

import { motion } from "framer-motion";
import { siteConfig, isPlaceholderWhatsApp } from "@/config/site";
import type { Product } from "@/config/products";
import { productWhatsappLink, whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./ui/icons";

export function Header() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-6">
      <nav className="glass mx-auto flex h-12 max-w-6xl items-center justify-between rounded-full pl-5 pr-2">
        <a href="#inicio" className="font-display text-lg tracking-wide text-white">
          {siteConfig.brand}
        </a>
        <div className="flex items-center gap-1 text-[13px] text-white/65">
          <a href="#catalogo" className="hidden rounded-full px-3 py-1.5 hover:text-white sm:block">Catálogo</a>
          <a href="#responsable" className="hidden rounded-full px-3 py-1.5 hover:text-white sm:block">Consumo responsable</a>
          <a href="#catalogo" className="rounded-full bg-white/10 px-4 py-1.5 text-white hover:bg-white/15 sm:hidden">Catálogo</a>
        </div>
      </nav>
    </header>
  );
}

export function WhatsAppFloat({ product, hideOnMobile }: { product: Product | null; hideOnMobile?: boolean }) {
  const href = product ? productWhatsappLink(product) : whatsappLink(siteConfig.whatsappGreeting);
  return (
    <div className={hideOnMobile ? "max-md:hidden" : undefined}>
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.2, duration: 0.6 }}
      className="group fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-40 flex h-12 items-center gap-0 group-hover:gap-2 overflow-hidden rounded-full border border-[#d8c08a]/30 bg-black/60 px-3.5 text-[#d8c08a] shadow-[0_10px_40px_rgba(0,0,0,.5)] backdrop-blur-xl transition-colors hover:bg-black/80 md:bottom-8 md:right-6"
      aria-label={product ? `Consultar ${product.name} por WhatsApp` : "Contactar por WhatsApp"}
      title={isPlaceholderWhatsApp ? "Número de WhatsApp pendiente de configurar" : undefined}
    >
      <WhatsAppIcon className="h-5 w-5" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm transition-[max-width] duration-500 group-hover:max-w-40">Consultar</span>
    </motion.a>
    </div>
  );
}

export function Responsible() {
  return (
    <section id="responsable" className="relative mx-auto max-w-6xl px-4 pb-10 md:px-8">
      <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9 }} className="glass grid gap-8 rounded-[32px] p-8 md:grid-cols-3 md:p-12">
        <div className="md:col-span-1">
          <p className="eyebrow">Consumo responsable</p>
          <h2 className="font-display mt-3 text-3xl text-white md:text-4xl">Disfrutar con medida.</h2>
        </div>
        <ul className="grid gap-5 text-sm text-white/60 sm:grid-cols-3 md:col-span-2">
          <li><strong className="block font-medium text-white/90">Solo mayores de 18</strong>Prohibida la venta de bebidas alcohólicas a menores de edad.</li>
          <li><strong className="block font-medium text-white/90">Identificación oficial</strong>Se solicita al momento de la venta o entrega, sin excepción.</li>
          <li><strong className="block font-medium text-white/90">Si tomas, no manejes</strong>Evita el exceso. El abuso en el consumo de alcohol es nocivo para la salud.</li>
        </ul>
      </motion.div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-40 pt-10 text-[11px] leading-relaxed text-white/35 md:px-8 md:pb-12">
      <div className="flex flex-col justify-between gap-4 border-t border-white/5 pt-8 md:flex-row">
        <p className="font-display text-base text-white/70">{siteConfig.brand}</p>
        <p className="max-w-2xl">
          Precios en MXN sujetos a cambio sin previo aviso; existencias por confirmar vía WhatsApp. No se realizan pagos en línea.
          Las marcas y nombres comerciales pertenecen a sus respectivos titulares. Los renders 3D marcados como referenciales son ilustrativos y no representan el envase oficial.
          Evita el exceso. Venta exclusiva a mayores de 18 años.
        </p>
      </div>
    </footer>
  );
}
