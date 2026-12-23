"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { standings, type GameVote } from "../lib/game-vote";

const never = () => () => {};
const SHOWN = 10;
const votesText = (votes: number) => `${votes} ${votes === 1 ? "vote" : "votes"}`;

export function VoteBox({ vote }: { vote: GameVote }) {
  const router = useRouter();
  const [game, setGame] = useState(vote.own ?? "");
  const [state, setState] = useState<"idle" | "saving" | "problem">("idle");
  const zone = useSyncExternalStore(never, () => Intl.DateTimeFormat().resolvedOptions().timeZone, () => "Europe/Berlin");
  const ends = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: zone });
  const own = vote.games.find((item) => item.id === vote.own);
  const ranked = standings(vote.games);
  const most = ranked[0]?.votes ?? 0;

  async function send(choice: string | null) {
    setState("saving");
    const response = await fetch("/api/me/vote", {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ game: choice }),
    }).catch(() => null);
    setState(response?.ok ? "idle" : "problem");
    if (response?.ok) {
      setGame(choice ?? "");
      router.refresh();
    }
  }

  return (
    <>
      <p className="zone">This vote ends on <time dateTime={vote.endsAt}>{ends.format(new Date(vote.endsAt))}</time>.</p>
      <form onSubmit={(event) => { event.preventDefault(); if (game) void send(game); }}>
        <div className="filters">
          <div className="finder">
            <label htmlFor="vote-game">Your vote</label>
            <select id="vote-game" required value={game} onChange={(event) => setGame(event.target.value)}>
              <option value="">Choose a game</option>
              {vote.games.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </div>
          <button className="cta small" disabled={state === "saving" || !game || game === vote.own}>
            {state === "saving" ? "Saving…" : own ? "Change my vote" : "Vote"}
          </button>
          {own && <button type="button" className="plain" disabled={state === "saving"} onClick={() => send(null)}>Take back my vote</button>}
        </div>
        <p role="status">{state === "problem" ? "We could not confirm your vote. Reload the page to see the current state."
          : own ? `You voted for ${own.name}. Others only see the number of votes.` : "Others only see the number of votes."}</p>
      </form>
      <h2 className="how">This week</h2>
      {ranked.length ? (
        <ol className="votes">
          {ranked.slice(0, SHOWN).map((item) => (
            <li key={item.id}>
              <span>{item.name}</span><strong>{votesText(item.votes)}</strong>
              <progress value={item.votes} max={most} aria-hidden="true" />
            </li>
          ))}
        </ol>
      ) : <p>No votes yet. Yours can be the first.</p>}
      {vote.last && <p>Last week: {vote.last.games.join(", ")} with {votesText(vote.last.votes)}{vote.last.games.length > 1 && " each"}.</p>}
    </>
  );
}
