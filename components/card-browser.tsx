"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { choicesOf, filterCards, nowFirst, type CardList } from "../lib/member-cards";

const PAGE = 24;
const MAX_GAMES = 4;

export function CardBrowser({ list, game = "" }: { list: CardList; game?: string }) {
  const [filter, setFilter] = useState({ name: "", game, platform: "" });
  const [limit, setLimit] = useState(PAGE);
  const [onlyNow, setOnlyNow] = useState(false);
  const found = nowFirst(filterCards(list.cards, filter).filter((card) => !onlyNow || card.now));
  const change = (part: Partial<typeof filter>) => {
    setFilter((current) => ({ ...current, ...part }));
    setLimit(PAGE);
  };
  return (
    <>
      <div className="filters">
        <div className="finder">
          <label htmlFor="member-search">Search members</label>
          <input id="member-search" type="search" autoComplete="off" value={filter.name} onChange={(event) => change({ name: event.target.value })} />
        </div>
        {(["games", "platforms"] as const).map((key) => {
          const field = key === "games" ? "game" : "platform";
          return (
            <div className="finder" key={key}>
              <label htmlFor={`member-${field}`}>{key === "games" ? "Plays" : "Platform"}</label>
              <select id={`member-${field}`} value={filter[field]} onChange={(event) => change({ [field]: event.target.value })}>
                <option value="">{key === "games" ? "Any game" : "Any platform"}</option>
                {choicesOf(list.cards, key).map((name) => <option key={name}>{name}</option>)}
              </select>
            </div>
          );
        })}
        <div className="picks">
          <label>
            <input type="checkbox" checked={onlyNow} onChange={() => { setOnlyNow(!onlyNow); setLimit(PAGE); }} />
            Looking for players now
          </label>
        </div>
      </div>
      <p className="zone" aria-live="polite">{found.length} {found.length === 1 ? "member" : "members"}</p>
      <ul className="cards">
        {found.slice(0, limit).map((card) => (
          <li key={card.id}>
            <h2><Link href={`/me/members/${card.id}`} prefetch={false}>{card.name}</Link></h2>
            <p>{[card.rank, card.id === list.own && "This is you"].filter(Boolean).join(" · ") || "No rank yet"}</p>
            {card.now && <p className="now">Looking for players in {card.now.game}</p>}
            <dl>
              {card.lookingFor && <div><dt>Looking for</dt><dd>{card.lookingFor}</dd></div>}
              {card.games.length > 0 && (
                <div><dt>Games</dt><dd>{card.games.slice(0, MAX_GAMES).join(", ")}{card.games.length > MAX_GAMES && ` and ${card.games.length - MAX_GAMES} more`}</dd></div>
              )}
              {card.platforms.length > 0 && <div><dt>Platforms</dt><dd>{card.platforms.join(", ")}</dd></div>}
            </dl>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p>{onlyNow ? "Nobody is looking for players here right now. Be the first." : "No member matches. Try another game or platform."}</p>}
      {found.length > limit && <button type="button" className="ghost after" onClick={() => setLimit(limit + PAGE)}>Show more</button>}
    </>
  );
}

const PROBLEM = "We could not confirm this change. Reload the page to see the current state.";

const CARD_TEXTS = {
  visible: "Members who are signed in can see your card here, with your rank, level and achievements. Hiding it also takes you off the leaderboard.",
  hidden: "Your card is hidden on the website. It stays in #membercards in our Discord.",
  hide: "Hide my card", show: "Show my card",
};
const NAME_TEXTS = {
  visible: "Members who are signed in can see you here. Hiding also hides your member card on the website and takes you off the public list.",
  hidden: "You are not on this list, and your member card is hidden on the website.",
  hide: "Hide me", show: "Show me",
};

/** One choice for both pages: a hidden card also means no entry on the leaderboard. */
export function CardVisibility({ visible: initial, on = "members" }: { visible: boolean; on?: "members" | "leaderboard" }) {
  const texts = on === "members" ? CARD_TEXTS : NAME_TEXTS;
  const router = useRouter();
  const [visible, setVisible] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "problem">("idle");
  async function toggle() {
    setState("saving");
    const response = await fetch("/api/me/card", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ visible: !visible }),
    }).catch(() => null);
    if (!response?.ok) return setState("problem");
    setVisible(!visible);
    setState("idle");
    router.refresh();
  }
  return (
    <div className="own-card">
      <p role="status">
        {state === "problem" ? PROBLEM
          : visible ? texts.visible : texts.hidden}
      </p>
      <button type="button" disabled={state === "saving"} onClick={toggle}>
        {state === "saving" ? "Saving…" : visible ? texts.hide : texts.show}
      </button>
    </div>
  );
}

const LENGTHS = [1, 2, 4] as const;
const never = () => () => {};
const clock = (until: string, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date(until));

/** Shows the member to others as looking for players, until the chosen time is over. */
export function LookingNow({ list }: { list: CardList }) {
  const router = useRouter();
  const [game, setGame] = useState(list.games[0]?.id ?? "");
  const [hours, setHours] = useState<number>(2);
  const [state, setState] = useState<"idle" | "saving" | "problem">("idle");
  // The server does not know the visitor's time zone; the browser corrects it.
  const zone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "Europe/Berlin");
  const now = list.cards.find((card) => card.id === list.own)?.now;

  async function send(body: { game: string | null; hours: number | null }) {
    setState("saving");
    const response = await fetch("/api/me/looking", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    }).catch(() => null);
    setState(response?.ok ? "idle" : "problem");
    if (response?.ok) router.refresh();
  }

  if (!list.own || !list.visible) return null;
  if (!list.games.length) {
    return <p>Pick your games in <Link className="textlink" href="/me/profile" prefetch={false}>your profile</Link>, then you can look for players here.</p>;
  }
  return (
    <form className="looking" onSubmit={(event) => { event.preventDefault(); void send(now ? { game: null, hours: null } : { game, hours }); }}>
      <h2>Want to play now?</h2>
      {now ? (
        <p>Others see that you look for players in {now.game} until <time dateTime={now.until}>{clock(now.until, zone)}</time>.</p>
      ) : (
        <div className="filters">
          <div className="finder">
            <label htmlFor="now-game">Game</label>
            <select id="now-game" value={game} onChange={(event) => setGame(event.target.value)}>
              {list.games.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
          <div className="finder">
            <label htmlFor="now-hours">For</label>
            <select id="now-hours" value={hours} onChange={(event) => setHours(Number(event.target.value))}>
              {LENGTHS.map((length) => <option key={length} value={length}>{length === 1 ? "1 hour" : `${length} hours`}</option>)}
            </select>
          </div>
        </div>
      )}
      <button className="cta small" disabled={state === "saving"}>{state === "saving" ? "Saving…" : now ? "Stop looking" : "Look for players"}</button>
      <p role="status">{state === "problem" ? PROBLEM : ""}</p>
    </form>
  );
}
