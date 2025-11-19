import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "ahmed-ar-lms-course-platform.t3.storage.dev",
        port: "",
      },
    ],
  },
};

export default nextConfig;
