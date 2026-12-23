"use client";

import Link from "next/link";
import { useState } from "react";

/** With an `id`, a game links to its page in the member area. */
export function GameLibrary({ games }: { games: { id?: string; name: string; selected?: boolean }[] }) {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const shown = games.filter((game) => game.name.toLowerCase().includes(needle));
  return (
    <>
      <div className="finder">
        <label htmlFor="game-search">Search games</label>
        <input id="game-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} autoComplete="off" />
      </div>
      <p className="zone" aria-live="polite">{shown.length} of {games.length} games</p>
      {shown.length ? (
        <ul className="library">
          {shown.map((game) => (
            <li key={game.name}>
              {game.id ? <Link href={`/me/games/${game.id}`} prefetch={false}>{game.name}</Link> : game.name}
              {game.selected && <span className="mine">Yours</span>}
            </li>
          ))}
        </ul>
      ) : (
        <p>No game found. You can suggest it in the Discord server.</p>
      )}
    </>
  );
}
