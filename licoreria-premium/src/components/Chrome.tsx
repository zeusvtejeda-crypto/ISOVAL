"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { siteConfig, isPlaceholderWhatsApp, whatsappDisplay } from "@/config/site";
import { SplitText } from "./motion";
import type { Product } from "@/config/products";
import { productWhatsappLink, whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./ui/icons";

export function Header({ ready = true }: { ready?: boolean }) {
  // Al bajar, la barra se compacta y se oscurece (como en ISOVAL).
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));
  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : { y: -80, opacity: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-40 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:px-6"
    >
      <nav
        className={`glass mx-auto flex h-12 items-center justify-between rounded-full pl-5 pr-2 transition-all duration-700 ${
          scrolled ? "max-w-3xl !bg-black/70" : "max-w-6xl"
        }`}
      >
        <a href="#inicio" className="font-display flex items-center gap-2.5 text-lg tracking-wide text-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo-112.png" alt="" width={32} height={32} className="-ml-3 h-8 w-8 rounded-full" />
          {siteConfig.brand}
        </a>
        <div className="flex items-center gap-1 text-[13px] text-white/65">
          <a href="#catalogo" className="hidden rounded-full px-3 py-1.5 hover:text-white sm:block">Catálogo</a>
          <a href="#destilados" className="hidden rounded-full px-3 py-1.5 hover:text-white sm:block">Destilados</a>
          <a href="#contacto" className="hidden rounded-full px-3 py-1.5 hover:text-white sm:block">Contacto</a>
          <a href="#catalogo" className="rounded-full bg-white/10 px-4 py-1.5 text-white hover:bg-white/15 sm:hidden">Catálogo</a>
        </div>
      </nav>
    </motion.header>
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
        <ul className="grid gap-5 text-sm text-white/60 sm:grid-cols-2 md:col-span-2">
          <li><strong className="block font-medium text-white/90">Solo mayores de 18</strong>Prohibida la venta de bebidas alcohólicas a menores de edad.</li>
          <li><strong className="block font-medium text-white/90">Si tomas, no manejes</strong>Evita el exceso. El abuso en el consumo de alcohol es nocivo para la salud.</li>
        </ul>
      </motion.div>
    </section>
  );
}

export function Contact() {
  const href = whatsappLink(siteConfig.whatsappGreeting);
  return (
    <section id="contacto" className="relative mx-auto max-w-6xl overflow-hidden px-4 py-24 text-center md:px-8 md:py-36">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[480px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(216,192,138,.16),transparent_65%)] blur-2xl" />
      <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }} className="eyebrow relative">
        Pedidos y disponibilidad
      </motion.p>
      <h2 className="font-display relative mt-4 text-5xl leading-[1.02] text-white md:text-8xl">
        <SplitText text="Haz tu pedido" inView />
        <br />
        <SplitText text="por WhatsApp." inView delay={0.2} wordClassName="italic text-gold" />
      </h2>
      <p className="relative mx-auto mt-6 max-w-lg text-sm text-white/70">Cuéntanos tu ocasión y qué presentación buscas: te ayudamos a elegir y confirmamos existencia, total y entrega.</p>
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.4 }} className="relative mt-10 flex flex-col items-center gap-4">
        <a href={href} target="_blank" rel="noopener noreferrer" className="btn-gold pulse-gold !h-14 !px-8 !text-base">
          <WhatsAppIcon className="h-5 w-5" /> Escríbenos · {whatsappDisplay}
        </a>
        <p className="flex items-center gap-1.5 text-xs text-white/65">
          <MapPin className="h-3.5 w-3.5 text-gold" /> {siteConfig.city} · Respuesta en horario comercial
        </p>
      </motion.div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-4 pb-40 pt-10 text-[11px] leading-relaxed text-white/60 md:px-8 md:pb-12">
      <div className="flex flex-col justify-between gap-4 border-t border-white/5 pt-8 md:flex-row">
        <p className="font-display text-base text-white/70">{siteConfig.brand}</p>
        <p className="max-w-2xl">
          Precios en MXN sujetos a cambio sin previo aviso; existencias por confirmar vía WhatsApp. No se realizan pagos en línea.
          Las marcas y nombres comerciales pertenecen a sus respectivos titulares.
          Evita el exceso. Venta exclusiva a mayores de 18 años.
        </p>
      </div>
    </footer>
  );
}
