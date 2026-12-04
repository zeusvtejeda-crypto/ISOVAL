import type { MetadataRoute } from "next";
export const dynamic = "force-static";
// robots/noindex NO sustituyen controles de acceso: los paneles privados se protegen con autenticación (Fase 2).
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: ["/"], disallow: ["/app", "/alumno", "/instructor", "/acceso", "/demo"] }, sitemap: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/sitemap.xml` };
}
