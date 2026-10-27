import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // hide the on-screen dev badge; compile and runtime errors still surface
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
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
