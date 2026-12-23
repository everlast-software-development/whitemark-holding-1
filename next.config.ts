import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Hide the idle "N" badge while designing; errors still show in development.
  devIndicators: false,
  images: {
    // Every size is compressed ahead of time by `npm run photos`; the loader picks the file.
    loader: "custom",
    loaderFile: "./lib/photo-loader.ts",
    // The widths scripts/photos.mjs makes.
    deviceSizes: [640, 750, 1080, 1200, 1440, 1920, 2560, 3840],
  },
  // The name of each file changes with its photograph, so browsers may keep it for good.
  headers: () => [
    {
      source: "/photos/web/:file*",
      headers: [
        { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        { key: "Vary", value: "Accept" },
      ],
    },
  ],
  // Browsers that do not know AVIF get the WebP of the same photograph.
  rewrites: () => ({
    beforeFiles: [
      {
        source: "/photos/web/:name-:width(\\d+).avif",
        missing: [{ type: "header", key: "accept", value: ".*image/avif.*" }],
        destination: "/photos/web/:name.webp",
      },
    ],
    afterFiles: [],
    fallback: [],
  }),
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
