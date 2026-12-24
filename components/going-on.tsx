import Link from "next/link";
import type { Pulse } from "../lib/community-pulse";
import type { News } from "../lib/public-data";
import { LocalTime } from "./local-time";

const GAMES = 5;

function Week({ pulse: { voiceHours, achievements, events } }: { pulse: Pulse }) {
  const facts = [[voiceHours, "hours talked in voice"], [achievements, "achievements unlocked"], [events, events === 1 ? "event played" : "events played"]] as const;
  return (
    <section>
      <h3>The last seven days</h3>
      <dl className="week">
        {facts.filter(([value]) => value > 0).map(([value, label]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </section>
  );
}

function MostPlayed({ games }: { games: Pulse["games"] }) {
  return (
    <section>
      <h3>What members play most</h3>
      <ol className="played">
        {games.slice(0, GAMES).map(({ name, players }) => (
          <li key={name}><span>{name}</span><span>{players} players</span><i style={{ width: `${(players / games[0].players) * 100}%` }} /></li>
        ))}
      </ol>
      <Link className="more" href="/games">Browse all games</Link>
    </section>
  );
}

/** Home page: news and numbers of the community. Every part is left out while there is nothing to tell. */
export function GoingOn({ news, pulse }: { news: News[]; pulse: Pulse | null }) {
  if (!news.length && !pulse) return null;
  return (
    <section className="band now-on" id="news">
      <h2>What is going on at GamerHQ</h2>
      <div className="now-grid">
        {news.length > 0 && (
          <section className="fresh">
            <h3>News</h3>
            <ul>
              {news.slice(0, 3).map(({ id, title, publishedAt }) => (
                <li key={id}><LocalTime at={publishedAt} format="day" /><Link href={`/news#${id}`}>{title}</Link></li>
              ))}
            </ul>
            <Link className="more" href="/news">All news</Link>
          </section>
        )}
        {pulse && pulse.games.length > 0 && <MostPlayed games={pulse.games} />}
        {pulse && <Week pulse={pulse} />}
      </div>
    </section>
  );
}
