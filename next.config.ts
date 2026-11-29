import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // hide the on-screen dev badge; compile and runtime errors still surface
  devIndicators: false,
  // plain files with nothing running per visitor, so a CDN can carry any traffic
  output: "export",
  // every page is a folder with an index.html, which any static host serves as-is
  trailingSlash: true,
  // no resizing server either: phone-sized copies are made ahead of time (scripts/image-variants.mjs)
  images: { loader: "custom", loaderFile: "./src/lib/imageLoader.ts" },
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
