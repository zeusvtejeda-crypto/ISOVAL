export const SITE = {
  name: "D Fit House",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://dfithouse.villeda.com.mx",
  wa: (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, ""),
  live: process.env.NEXT_PUBLIC_SITE_LIVE === "true",
  instagram: "https://www.instagram.com/dfit_house/",
  place: "Golden Gym, Tepic, Nayarit",
};
