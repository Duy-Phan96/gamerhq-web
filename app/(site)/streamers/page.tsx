import Link from "next/link";
import { connection } from "next/server";
import { Languages } from "../../../components/languages";
import { Scene } from "../../../components/scene";
import { getStreamers } from "../../../lib/public-data";
import { streamerHref, withStreamerPages } from "../../../lib/streamer-pages";
import { streamerPromise } from "../../../lib/streamer-benefits";

export const metadata = {
  title: "Streamers",
  description: "Meet the streamers who play with the GamerHQ community.",
  alternates: { canonical: "/streamers" },
};

export default async function StreamersPage() {
  await connection();
  const streamers = await getStreamers();
  return (
    <section className="page">
      <h1>Our streamers</h1>
      <p>They play with the community. Watch their streams, or join their slots in the event calendar.</p>
      <div className="invite">
        <Scene name="streaming" first />
        <div>
          <h2>Do you stream?</h2>
          <p>{streamerPromise} Every streamer is welcome.</p>
          <Link className="cta" href="/streamers/apply">Join as a streamer</Link>
        </div>
      </div>
      {streamers?.length ? (
        <ul className="cards">
          {withStreamerPages(streamers).map((streamer) => {
            const { name, link, platform, games, when, about, languages, slug } = streamer;
            return (
              <li key={slug}>
                <h2><Link href={streamerHref(streamer)}>{name}</Link></h2>
                <Languages codes={languages} />
                <p>{about}</p>
                <dl>
                  <div><dt>Games</dt><dd>{games}</dd></div>
                  <div><dt>Usually live</dt><dd>{when}</dd></div>
                </dl>
                <a className="more" href={link} target="_blank" rel="noopener noreferrer nofollow" aria-label={`Watch on ${platform}: ${name}`}>Watch on {platform}</a>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty">
          <h2>{streamers ? "The first cards are on their way" : "The streamer list is taking a break"}</h2>
          <p>You find all our streamers in #streamer-cards in our Discord.</p>
        </div>
      )}
      <p className="after">Do you have your own website? <Link className="textlink" href="/event-box">Show our next events there</Link>.</p>
    </section>
  );
}
