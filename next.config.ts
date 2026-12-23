import type { NextConfig } from "next";
import { buildWebSecurityHeaders } from "./lib/http-security";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: buildWebSecurityHeaders(),
      },
    ];
  },
};

export default nextConfig;
