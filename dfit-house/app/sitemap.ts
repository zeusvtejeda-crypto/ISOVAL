import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/menu", "/nosotros", "/ubicacion", "/privacidad"].map(p => ({ url: SITE.url + p }));
}
