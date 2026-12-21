const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

/** @returns {import('next').NextConfig} */
module.exports = (phase) => ({
  // Keep a production build from deleting the active dev server's JS and CSS.
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "seavik-gamma.vercel.app" }],
        destination: "https://www.seavik.site/:path*",
        permanent: true,
      },
      ...["/profile", "/overview", "/animated", "/portfolio-home/index.html"].map((source) => ({
        source,
        destination: "/",
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: "/images/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, stale-while-revalidate=86400",
          },
        ],
      },
      {
        source: "/:all*(pdf)",
        headers: [
          {
            key: "Content-Type",
            value: "application/pdf",
          },
          {
            key: "Content-Disposition",
            value: "inline",
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "Cache-Control",
            value: "public, max-age=3600",
          },
        ],
      },
    ];
  },
});
