import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
export default function robots(): MetadataRoute.Robots {
  if (!SITE.live) return { rules: [{ userAgent: "*", disallow: "/" }] };
  const train = ["GPTBot", "ClaudeBot", "Google-Extended", "CCBot", "anthropic-ai", "Applebot-Extended"];
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/pedidos"] }, ...train.map(userAgent => ({ userAgent, disallow: "/" }))], sitemap: `${SITE.url}/sitemap.xml` };
}
