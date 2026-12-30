import { SHARE_SIZE, sharePicture } from "../../../../components/share-picture";
import { newsDay, newsWithPage } from "../../../../lib/news-pages";
import { getNews } from "../../../../lib/public-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "News from GamerHQ, a gaming community on Discord";

export default async function NewsPicture({ params }: { params: Promise<{ news: string }> }) {
  const { news: id } = await params;
  const item = newsWithPage(await getNews() ?? []).find((news) => news.id === id);
  return item
    ? sharePicture({ title: item.title, lines: [newsDay(item.publishedAt), "News from our Discord community"] })
    : sharePicture({ title: "News from GamerHQ", lines: ["What is new in our community"] });
}
