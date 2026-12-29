import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the sandbox proxy host to load /_next/* assets in dev
  // (otherwise Next.js dev server returns 403 for cross-origin static chunks).
  allowedDevOrigins: ["*.proxy.syntera-happybox.obelion.ai"],
};

export default nextConfig;
