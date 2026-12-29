/** Every streamer who shows the card on the website has a page of their own, and nobody else. */
import { slugOf } from "./game-pages.ts";
import type { Streamer } from "./public-data.ts";

export type StreamerWithPage = Streamer & { slug: string };

/** Taken by /streamers/apply. */
const RESERVED = new Set(["apply"]);

/** The name in a channel address such as twitch.tv/nova or youtube.com/@nova. null for one with only a technical ID. */
function channelName(link: string): string | null {
  const { hostname, pathname } = new URL(link);
  const parts = pathname.split("/").filter(Boolean);
  if (hostname.endsWith("youtu.be")) return null;
  if (hostname.endsWith("youtube.com")) return parts[0]?.startsWith("@") ? parts[0] : ["c", "user"].includes(parts[0]) ? parts[1] ?? null : null;
  return parts[0] ?? null;
}

const decoded = (text: string) => { try { return decodeURIComponent(text); } catch { return text; } };

/** The name of the channel is the address: it stays when someone changes their name on the server, so shared links keep working. */
export function withStreamerPages(streamers: Streamer[]): StreamerWithPage[] {
  const taken = new Set(RESERVED);
  return streamers.map((streamer) => {
    const base = slugOf(decoded(channelName(streamer.link) ?? "")) || slugOf(streamer.name) || "streamer";
    let slug = base;
    if (taken.has(slug)) slug = `${base}-${slugOf(streamer.platform)}`;
    for (let n = 2; taken.has(slug); n += 1) slug = `${base}-${slugOf(streamer.platform)}-${n}`;
    taken.add(slug);
    return { ...streamer, slug };
  });
}

export const streamerHref = ({ slug }: StreamerWithPage) => `/streamers/${slug}`;
