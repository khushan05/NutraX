import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/onboarding/welcome", destination: "/welcome" },
      { source: "/onboarding/features", destination: "/features" },
      {
        source: "/onboarding/profile-setup",
        destination: "/profile-setup",
      },
    ];
  },
};

export default nextConfig;
