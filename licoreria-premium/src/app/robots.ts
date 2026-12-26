import type { MetadataRoute } from "next";

// Búsqueda/respuestas de IA: permitido. Entrenamiento de modelos: NO autorizado por defecto (decisión del propietario).
const search = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"];
const training = ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot", "anthropic-ai", "Applebot-Extended"];

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }, { userAgent: search, allow: "/" }, { userAgent: training, disallow: "/" }],
    sitemap: "https://reservaagave.com/sitemap.xml",
    host: "https://reservaagave.com",
  };
}
