import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: [
      "vd9viz4jbt.ufs.sh"
    ]
  },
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
