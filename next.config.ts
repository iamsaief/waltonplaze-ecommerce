import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    remotePatterns: [
      {
        hostname: "cdn.waltonplaza.com.bd",
      },
      {
        hostname: "devcdn.waltonplaza.com.bd",
      },
    ],
  },
};

export default nextConfig;
