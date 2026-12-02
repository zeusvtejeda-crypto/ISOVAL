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
  /** Clave de localStorage para recordar la confirmación de edad (solo comodidad, no verificación). */
  ageGateKey: "ra-age-ok-v1",
  /** Días que se recuerda la confirmación de mayoría de edad en este navegador. */
  ageGateDays: 30,
} as const;

export const isPlaceholderWhatsApp = siteConfig.whatsappNumber === "5210000000000";
