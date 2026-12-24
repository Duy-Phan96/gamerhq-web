import Link from "next/link";
import { connection } from "next/server";
import { Languages } from "../../../components/languages";
import { getStreamers } from "../../../lib/public-data";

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
      {streamers?.length ? (
        <ul className="cards">
          {streamers.map(({ name, link, platform, games, when, about, languages }, index) => (
            <li key={index}>
              <h2>{name}</h2>
              <Languages codes={languages} />
              <p>{about}</p>
              <dl>
                <div><dt>Games</dt><dd>{games}</dd></div>
                <div><dt>Usually live</dt><dd>{when}</dd></div>
              </dl>
              <a className="more" href={link} target="_blank" rel="noopener noreferrer nofollow" aria-label={`Watch on ${platform}: ${name}`}>Watch on {platform}</a>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <h2>{streamers ? "The first cards are on their way" : "The streamer list is taking a break"}</h2>
          <p>You find all our streamers in #streamer-cards in our Discord.</p>
        </div>
      )}
      <h2 className="how">Do you stream?</h2>
      <p>Join or organize events with us, and get your own slot. Every streamer is welcome.</p>
      <Link className="cta after" href="/streamers/apply">Apply as a streamer</Link>
    </section>
  );
}
