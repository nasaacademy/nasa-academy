import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  // The dashboard moved under /admin when the public site took over "/".
  async redirects() {
    return ["students", "groups", "mentors", "expenses", "backup", "access"].map((page) => ({
      source: `/${page}`,
      destination: `/admin/${page}`,
      permanent: true,
    }));
  },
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
