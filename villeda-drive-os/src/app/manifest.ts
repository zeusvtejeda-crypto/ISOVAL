import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "VILLEDA Drive OS", short_name: "Drive OS", start_url: "/app", display: "standalone", background_color: "#070b16", theme_color: "#070b16", lang: "es-MX",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }] };
}
