import type { NextConfig } from "next";
const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], deviceSizes: [420, 640, 828, 1080, 1440, 1920, 2560] },
  experimental: { optimizePackageImports: ["lucide-react", "motion"] },
};
export default config;
