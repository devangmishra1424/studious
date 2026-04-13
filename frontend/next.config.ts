import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ['10.171.248.223', '10.171.99.94'],
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
