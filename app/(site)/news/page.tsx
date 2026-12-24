import { connection } from "next/server";
import { LocalTime } from "../../../components/local-time";
import { NewsText } from "../../../components/news-text";
import { getNews } from "../../../lib/public-data";

export const metadata = {
  title: "News",
  description: "What is new at GamerHQ: updates, events and changes on our Discord server.",
  alternates: { canonical: "/news" },
};

export default async function NewsPage() {
  await connection();
  const news = await getNews();
  return (
    <section className="page">
      <h1>News</h1>
      <p>What is new at GamerHQ.</p>
      {news?.length ? (
        <div className="news">
          {news.map(({ id, title, text, publishedAt }) => (
            <article key={id} id={id}>
              <p className="date"><LocalTime at={publishedAt} format="day" /></p>
              <h2>{title}</h2>
              <NewsText text={text} />
            </article>
          ))}
        </div>
      ) : (
        <div className="empty">
          <h2>{news ? "No news yet" : "The news is taking a break"}</h2>
          <p>You find all announcements in #announcements in our Discord.</p>
        </div>
      )}
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
