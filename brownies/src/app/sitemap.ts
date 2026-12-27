import type { MetadataRoute } from "next";
export const dynamic = "force-static";
import { site } from "@/config/site";
export default function sitemap(): MetadataRoute.Sitemap { return [{ url: site.url, changeFrequency: "weekly", priority: 1 }, { url: "https://cacaoencaja.com/privacidad" }, { url: "https://cacaoencaja.com/terminos" }]; }
