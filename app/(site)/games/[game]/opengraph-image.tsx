import { SHARE_SIZE, sharePicture } from "../../../../components/share-picture";
import { findGame } from "../../../../lib/game-pages";
import { getGames } from "../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Find people to play with at GamerHQ, a gaming community on Discord";

/** Our own drawing and the name. Never a cover: those belong to the publishers. */
export default async function GamePagePicture({ params }: { params: Promise<{ game: string }> }) {
  const { game: slug } = await params;
  const game = findGame(slug, await getGames());
  return game
    ? sharePicture({ title: game.name, lines: ["Find people to play with", "at GamerHQ, a gaming community on Discord"] })
    : sharePicture({ title: "Games at GamerHQ", lines: ["Find people to play with"] });
}
