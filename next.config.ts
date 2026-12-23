import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Hide the idle "N" badge while designing; errors still show in development.
  devIndicators: false,
  images: {
    qualities: [75, 80],
    formats: ["image/avif", "image/webp"],
  },
  // The addresses of the old site.
  redirects: () => [
    { source: "/business-consultancy", destination: "/services/business-consultancy", permanent: true },
    { source: "/healthcare-management", destination: "/services/healthcare-management", permanent: true },
    { source: "/general-trading", destination: "/services/general-trading", permanent: true },
    { source: "/2021/01/17/:old", destination: "/news/the-crucial-role-of-market-insight", permanent: true },
    { source: "/2021/01/12/:old", destination: "/news/smart-trading-strategies", permanent: true },
    { source: "/2021/01/10/:old", destination: "/news/the-future-of-healthcare-management", permanent: true },
    { source: "/2021/01/05/:old", destination: "/news/strategic-business-growth", permanent: true },
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
