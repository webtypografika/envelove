import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable static image imports
  images: {
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
