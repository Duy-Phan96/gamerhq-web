import Link from "next/link";
import { busyFacts, type Pulse } from "../lib/community-pulse";
import { gameHref } from "../lib/game-pages";
import type { Game } from "../lib/public-data";
import { AchievementDrawing } from "./achievement-art";
import { GamePicture } from "./game-picture";

const number = new Intl.NumberFormat("en-GB");

/** The games most members have chosen, each with its picture. A click leads to the game. */
export function ChosenGames({ games, library }: { games: Pulse["games"]; library: Game[] }) {
  return (
    <section className="band most" id="chosen">
      <h2>Most chosen games</h2>
      <p>These games have the most players here. Pick one and find your group.</p>
      <ol className="chosen">
        {games.map(({ name, players }) => (
          <li key={name}>
            <Link href={gameHref(name, library)}>
              <GamePicture name={name} tags={library.find((game) => game.name === name)?.tags} />
              <strong>{name}</strong>
              <span>{number.format(players)} {players === 1 ? "member plays" : "members play"} it</span>
            </Link>
          </li>
        ))}
      </ol>
      <Link className="more" href="/games">Browse all games</Link>
    </section>
  );
}

const PICTURES = { voice: "Voice Regular", achievements: "GamerHQ Legend", events: "Event Regular" } as const;

/** What members did in the last days. Left out while there is little to tell. */
export function Totals({ pulse }: { pulse: Pulse }) {
  const facts = busyFacts(pulse);
  if (!facts.length) return null;
  return (
    <section className="totals">
      <h3>What our members did in the last {pulse.days} days</h3>
      <ul>
        {facts.map(({ key, value, text }) => (
          <li key={key}><AchievementDrawing name={PICTURES[key]} /><p><strong>{number.format(value)}</strong>{text}</p></li>
        ))}
      </ul>
    </section>
  );
}
