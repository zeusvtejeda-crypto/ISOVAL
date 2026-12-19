/**
 * Configuración general del sitio.
 * El número de WhatsApp se toma de NEXT_PUBLIC_WHATSAPP_NUMBER (Vercel → Settings → Environment Variables).
 * Formato: solo dígitos, con código de país. México: 52 + 10 dígitos.
 */
export const siteConfig = {
  brand: "Reserva Agave",
  tagline: "Licorería de autor",
  city: "Tepic, Nayarit",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "523111038344",
  whatsappGreeting: "Hola, me gustaría recibir información sobre su catálogo de licores.",
  currency: "MXN",
  locale: "es-MX",
  /** Fecha de la última modificación real del contenido (sitemap). */
  lastModified: "2026-12-15",
} as const;

export const isPlaceholderWhatsApp = siteConfig.whatsappNumber === "5210000000000";

/** Número legible para mostrar en pantalla. */
export const whatsappDisplay = "311 103 8344";
