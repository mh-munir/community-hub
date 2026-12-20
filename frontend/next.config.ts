import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    if (process.env.NODE_ENV !== "development") {
      return [];
    }

    const apiProxyUrl = (
      process.env.API_PROXY_URL ?? "http://localhost:8000"
    ).replace(/\/+$/, "");

    return [
      {
        source: "/api/:path*",
        destination: `${apiProxyUrl}/api/:path*`,
      },
      {
        source: "/media/:path*",
        destination: `${apiProxyUrl}/media/:path*`,
      },
    ];
  },
};

export default nextConfig;
