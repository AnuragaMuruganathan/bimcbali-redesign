import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Photos are resized and compressed ahead of time by scripts/images.mjs, so the
  // Vercel Image Optimization quota is never used.
  images: { unoptimized: true },
  async redirects() {
    const to = (anchor: string, ...paths: string[]) =>
      paths.map((source) => ({ source, destination: anchor ? `/#${anchor}` : "/", permanent: true }));
    return [
      ...to("", "/kuta", "/bimc-hospital-kuta", "/news", "/news/:slug", "/guides", "/guides/:slug", "/home-care"),
      ...to("", "/about"),
      ...to("emergency", "/emergency", "/medical-evacuation"),
      ...to("head", "/facilities"),
      ...to("head", "/centers", "/center-of-excellence"),
      ...to("doctors", "/doctors", "/doctors/:slug", "/find-a-doctor", "/find-a-doctor/:slug"),
      ...to("packages", "/packages", "/packages/:slug", "/check-ups", "/mcu-vaccination-travel-health"),
      ...to("insurance", "/insurance"),
      ...to("visit", "/visit", "/contact"),
      ...to("privacy", "/privacy", "/privacy-policy"),
      ...to("terms", "/terms", "/terms-and-conditions"),
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      { source: "/img/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }] },
    ];
  },
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
