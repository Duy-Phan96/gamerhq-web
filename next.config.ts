import type { NextConfig } from "next";
import { BOX_PATH, boxHeaders } from "./lib/event-box";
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
        // Every address but the event box, the only page that other websites may show inside theirs.
        source: `/:path((?!${BOX_PATH.slice(1)}$).*)`,
        headers: buildWebSecurityHeaders(),
      },
      { source: BOX_PATH, headers: boxHeaders() },
      {
        // Files in public/ keep their name when they change, so a day at most. Without this, every visit asks for each of them again.
        source: "/:file(logo-\\d+\\.png|(?:pictures|flags|achievements)/.+)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ];
  },
};

export default nextConfig;
