export const SITE = {
  name: "D Fit House",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://dfithouse.villeda.com.mx",
  wa: (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, ""),
  live: process.env.NEXT_PUBLIC_SITE_LIVE === "true",
  instagram: "https://www.instagram.com/dfit_house/",
  waLink: "https://wa.link/1i5u39",
  hours: ["Lunes a viernes: 7:00 \u2013 21:00", "S\u00e1bado: 8:00 \u2013 18:00", "Domingo: 8:00 \u2013 14:00"],
  address: "Dentro de Golden Gym, Tepic, Nayarit, M\u00e9xico",
  place: "Golden Gym, Tepic, Nayarit",
};
