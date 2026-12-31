import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { EventCalendar } from "../../../../components/event-calendar";
import { Languages } from "../../../../components/languages";
import { LocalTime } from "../../../../components/local-time";
import { ShareLink } from "../../../../components/share-link";
import { withPages } from "../../../../lib/event-pages";
import { getEvents, getStreamers } from "../../../../lib/public-data";
import { withStreamerPages } from "../../../../lib/streamer-pages";

type Props = { params: Promise<{ streamer: string }> };

/** Only cards that are public right now. Hiding the card closes the page too, within the five minutes of `getStreamers`. */
async function find(params: Props["params"]) {
  await connection();
  const [{ streamer: slug }, streamers] = await Promise.all([params, getStreamers()]);
  return withStreamerPages(streamers ?? []).find((item) => item.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const streamer = await find(params);
  if (!streamer) return { title: "Page not found" };
  return {
    title: streamer.name,
    description: `${streamer.name} streams on ${streamer.platform} and plays with the GamerHQ community on Discord.`,
    // The same card as on /streamers. Search engines keep copies longer than a consent may last.
    robots: { index: false, follow: true },
  };
}

export default async function StreamerPage({ params }: Props) {
  const [streamer, events] = await Promise.all([find(params), getEvents()]);
  if (!streamer) notFound();
  const now = new Date().getTime();
  const { name, link, platform, games, when, about, languages, channels = [], nextStreams = [] } = streamer;
  const own = withPages(events ?? []).filter((event) => streamer.events?.some((item) => item.title === event.title && item.startsAt === event.startsAt));
  return (
    <section className="page">
      <p className="back"><Link className="textlink" href="/streamers">All streamers</Link></p>
      <h1>{name}</h1>
      <Languages codes={languages} />
      <p className="own-words">{about}</p>
      <div className="stats event-facts">
        <dl>
          <div><dt>Games</dt><dd>{games}</dd></div>
          <div><dt>Usually live</dt><dd>{when}</dd></div>
        </dl>
      </div>
      <div className="buttons">
        <a className="cta" href={link} target="_blank" rel="noopener noreferrer nofollow">Watch on {platform}</a>
        <a className="ghost" href="/join">Join us on Discord</a>
        <ShareLink title={`${name} at GamerHQ`} />
      </div>
      {nextStreams.length > 0 && (
        <>
          <h2 className="how">Next streams</h2>
          <div className="stats event-facts planned">
            <dl>
              {nextStreams.map(({ title, startsAt }) => (
                <div key={startsAt}><dt>{title ?? "Live stream"}</dt><dd><LocalTime at={startsAt} format="stream" /></dd></div>
              ))}
            </dl>
          </div>
        </>
      )}
      {channels.length > 0 && (
        <>
          <h2 className="how">Follow {name}</h2>
          <ul className="channels">
            {channels.map((channel) => (
              <li key={channel.link}><a className="ghost" href={channel.link} target="_blank" rel="noopener noreferrer nofollow">{channel.name === "Discord" ? "Their own Discord" : channel.name}</a></li>
            ))}
          </ul>
        </>
      )}
      {own.length > 0 && (
        <>
          <h2 className="how">Play with {name}</h2>
          <EventCalendar events={own} now={now} />
        </>
      )}
    </section>
  );
}
