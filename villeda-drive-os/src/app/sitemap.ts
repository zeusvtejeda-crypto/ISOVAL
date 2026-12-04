import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const b = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";
  return ["", "/cursos", "/reservar", "/contacto"].map((p) => ({ url: b + p, changeFrequency: "weekly" as const }));
}
