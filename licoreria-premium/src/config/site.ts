/**
 * Configuración general del sitio.
 * El número de WhatsApp se toma de NEXT_PUBLIC_WHATSAPP_NUMBER (Vercel → Settings → Environment Variables).
 * Formato: solo dígitos, con código de país. México: 52 + 10 dígitos.
 */
export const siteConfig = {
  brand: "Reserva Agave",
  tagline: "Licorería de autor",
  city: "México",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "5210000000000",
  whatsappGreeting: "Hola, me gustaría recibir información sobre su catálogo de tequilas.",
  currency: "MXN",
  locale: "es-MX",
} as const;

export const isPlaceholderWhatsApp = siteConfig.whatsappNumber === "5210000000000";
