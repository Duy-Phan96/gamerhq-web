import type { NextConfig } from "next";
import { buildWebSecurityHeaders } from "./lib/http-security";

const nextConfig: NextConfig = {
  output: "standalone",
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
