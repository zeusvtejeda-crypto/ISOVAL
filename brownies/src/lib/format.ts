import { site } from "@/config/site";
export const money = (n: number | null) =>
  n == null ? "Precio por confirmar" : new Intl.NumberFormat("es-MX", { style: "currency", currency: site.currency }).format(n);
