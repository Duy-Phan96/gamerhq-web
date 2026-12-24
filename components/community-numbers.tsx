import Link from "next/link";
import type { Pulse } from "../lib/community-pulse";

const number = new Intl.NumberFormat("en-GB");

/** The games most members have chosen. The longest bar is the first game. */
export function ChosenGames({ games }: { games: Pulse["games"] }) {
  return (
    <section>
      <h3>Most chosen games</h3>
      <ol className="chosen">
        {games.map(({ name, players }) => (
          <li key={name}>
            <span>{name}</span><span>{number.format(players)} {players === 1 ? "member" : "members"}</span>
            <i aria-hidden="true" style={{ width: `${(players / games[0].players) * 100}%` }} />
          </li>
        ))}
      </ol>
      <Link className="more" href="/games">Browse all games</Link>
    </section>
  );
}

/** Totals of the last days. A number that is zero or unknown is left out. */
export function Totals({ pulse: { days, voiceHours, achievements, events } }: { pulse: Pulse }) {
  const facts = ([
    [voiceHours, "hour together in voice", "hours together in voice"],
    [achievements, "achievement unlocked", "achievements unlocked"],
    [events, "community event", "community events"],
  ] as const).filter(([value]) => value);
  if (!facts.length) return null;
  return (
    <section className="totals">
      <h3>The last {days} days</h3>
      <dl>
        {facts.map(([value, one, many]) => <div key={many}><dt>{value === 1 ? one : many}</dt><dd>{number.format(value!)}</dd></div>)}
      </dl>
    </section>
  );
}
