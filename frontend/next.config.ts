import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow the sandbox preview proxy host to fetch dev assets (/_next/*)
  // without Next.js dev-server cross-origin protection returning 403.
  allowedDevOrigins: ["3000-d5be2514-c0b6-4776-900f-188857965568.proxy.syntera-happybox.obelion.ai"],
};

export default nextConfig;
