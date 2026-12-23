"use client";

import { useState } from "react";
import type { Game } from "../lib/public-data";

export function GameLibrary({ games }: { games: Game[] }) {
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
          {shown.map((game) => <li key={game.name}>{game.name}</li>)}
        </ul>
      ) : (
        <p>No game found. You can suggest it in the Discord server.</p>
      )}
    </>
  );
}
