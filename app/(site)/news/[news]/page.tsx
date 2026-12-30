import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { LocalTime } from "../../../../components/local-time";
import { NewsText } from "../../../../components/news-text";
import { ShareLink } from "../../../../components/share-link";
import { newsSummary, newsWithPage } from "../../../../lib/news-pages";
import { getNews } from "../../../../lib/public-data";

type Props = { params: Promise<{ news: string }> };

/** null for one that is not there, and while the bot is away: then the page may exist. */
async function find(params: Props["params"]) {
  await connection();
  const [{ news: id }, news] = await Promise.all([params, getNews()]);
  return news && (newsWithPage(news).find((item) => item.id === id) ?? null);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const item = await find(params);
  if (!item) return { title: "News", robots: { index: false, follow: true } };
  const description = newsSummary(item.text) || "News from GamerHQ, a gaming community on Discord.";
  return {
    title: item.title,
    description,
    alternates: { canonical: `/news/${item.id}` },
    openGraph: { type: "article", publishedTime: item.publishedAt, title: item.title, description, siteName: "GamerHQ" },
  };
}

export default async function NewsItemPage({ params }: Props) {
  const item = await find(params);
  if (!item && await getNews()) notFound();
  return (
    <section className="page">
      <p className="back"><Link className="textlink" href="/news">All news</Link></p>
      {item ? (
        <>
          <h1>{item.title}</h1>
          <article className="news-item">
            <p className="date"><LocalTime at={item.publishedAt} format="day" /></p>
            <NewsText text={item.text} />
          </article>
        </>
      ) : (
        <>
          <h1>The news is taking a break</h1>
          <p>You find all announcements in #announcements in our Discord.</p>
        </>
      )}
      <div className="buttons">
        <a className="cta" href="/join">Join us on Discord</a>
        {item && <ShareLink title={item.title} />}
      </div>
    </section>
  );
}
