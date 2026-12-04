/** Configuración del tenant (marca, textos, servicios). En producción vive en BD y se edita desde el CMS. */
export const tenant = {
  name: "Academia Real de Manejo",
  city: "Tepic, Nayarit",
  timezone: "America/Mazatlan",
  currency: "MXN",
  accent: "#2f6bff",
  whatsapp: "", // Configurable: número real del cliente (sin inventar)
  signature: "Technology powered by VILLEDA Inc.",
  demo: process.env.NEXT_PUBLIC_DEMO_MODE !== "false",
};
