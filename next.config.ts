import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev overlay button sits on top of the page emblem (bottom left) in screenshots.
  devIndicators: false,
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
