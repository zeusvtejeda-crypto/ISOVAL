import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

// Actualiza `lastModified` cuando cambie el contenido de la página.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://reservaagave.com/", lastModified: siteConfig.lastModified, changeFrequency: "weekly", priority: 1 }, { url: "https://reservaagave.com/privacidad" }, { url: "https://reservaagave.com/terminos" }];
}
