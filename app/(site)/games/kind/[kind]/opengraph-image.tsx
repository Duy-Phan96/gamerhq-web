import { SHARE_SIZE, sharePicture } from "../../../../../components/share-picture";
import { KIND_PAGES } from "../../../../../lib/kind-pages";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Find people to play with at GamerHQ, a gaming community on Discord";

export default async function KindPicture({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const page = KIND_PAGES.find(({ slug }) => slug === kind);
  const title = page ? page.plural[0].toUpperCase() + page.plural.slice(1) : "Games at GamerHQ";
  return sharePicture({ title, lines: ["Find people to play with", "at GamerHQ, a gaming community on Discord"] });
}
