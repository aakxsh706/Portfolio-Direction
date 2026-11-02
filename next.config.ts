import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // hide the on-screen dev badge; compile and runtime errors still surface
  devIndicators: false,
  // video thumbnails
  images: { remotePatterns: [new URL("https://i.ytimg.com/vi/**")] },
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
