import type { NextConfig } from "next";
import { buildWebSecurityHeaders } from "./lib/http-security";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  async rewrites() {
    // One page for all, not a folder of its own: a page /join/[channel] makes eslint ask for <Link> at every link to /join.
    return [{ source: "/join/:channel", destination: "/join?channel=:channel" }];
  },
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
