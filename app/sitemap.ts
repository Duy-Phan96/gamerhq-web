import type { MetadataRoute } from "next";

/** Public pages only. The member area and the legal pages ask search engines to stay out. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/achievements", "/calendar", "/games", "/leaderboard", "/news", "/streamers", "/streamers/apply", "/team", "/vote"]
    .map((path) => ({ url: new URL(path, "https://gamerhq.app").href }));
}
