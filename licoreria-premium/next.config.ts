import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"] },
  transpilePackages: ["three"],
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  async redirects() {
    // El dominio de Vercel y www apuntan al dominio oficial.
    return [
      { source: "/:path*", has: [{ type: "host", value: "licoreria-premium-mocha.vercel.app" }], destination: "https://reservaagave.com/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
