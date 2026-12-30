import { SHARE_SIZE, sharePicture } from "../../../../components/share-picture";
import { gamesWithPage } from "../../../../lib/game-pages";
import { getGames } from "../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Find people to play with at GamerHQ, a gaming community on Discord";

/** Our own drawing and a total. Never a cover: those belong to the publishers. */
export default async function GamePagePicture({ params }: { params: Promise<{ game: string }> }) {
  const { game: slug } = await params;
  const game = gamesWithPage(await getGames(), true).find((item) => item.slug === slug);
  return game
    ? sharePicture({ title: game.name, lines: ["Find people to play with", `${game.players} members play it on our Discord`] })
    : sharePicture({ title: "Games at GamerHQ", lines: ["Find people to play with"] });
}
