import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the sandbox proxy host to load /_next/* assets in dev
  // (otherwise Next.js dev server returns 403 for cross-origin static chunks).
  allowedDevOrigins: ["*.proxy.syntera-happybox.obelion.ai"],
  // Proxy API calls to the Express backend on port 4000 so the browser can
  // use same-origin relative /api/v1 paths regardless of which origin it is on.
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: "http://localhost:4000/api/v1/:path*",
      },
    ];
  },
};

export default nextConfig;
