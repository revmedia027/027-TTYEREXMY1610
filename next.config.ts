import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Required for Cloudflare Pages with @cloudflare/next-on-pages
  // Do NOT use output: "export" - it breaks API routes
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Warning: This allows production builds to successfully complete even if
    // your project has type errors. Use only for deployment.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
