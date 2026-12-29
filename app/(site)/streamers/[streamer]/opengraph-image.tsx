import { SHARE_SIZE, sharePicture } from "../../../../components/share-picture";
import { getStreamers } from "../../../../lib/public-data";
import { withStreamerPages } from "../../../../lib/streamer-pages";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "A streamer at GamerHQ, a gaming community on Discord";

export default async function StreamerPicture({ params }: { params: Promise<{ streamer: string }> }) {
  const { streamer: slug } = await params;
  const streamer = withStreamerPages(await getStreamers() ?? []).find((item) => item.slug === slug);
  return streamer
    ? sharePicture({ title: streamer.name, lines: [`Streams on ${streamer.platform}, plays with GamerHQ`, streamer.games] })
    : sharePicture({ title: "Streamers at GamerHQ", lines: ["They play with the community"] });
}
