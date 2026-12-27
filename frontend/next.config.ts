import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    "3000-286d3c45-40dd-4ea3-a9f3-8b30c852b915.proxy.syntera-happybox.obelion.ai",
    "localhost:3000",
  ],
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
