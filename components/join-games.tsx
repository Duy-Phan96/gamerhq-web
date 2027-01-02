"use client";

import { useState } from "react";
import { toggled } from "./profile-save";

const SHOWN = 24;

/** Picks the games and leads to Discord, which asks for the permission to add the person. Chosen games always stay visible. */
export function JoinGames({ games, chosen }: { games: { id: string; name: string }[]; chosen: string[] }) {
  const [selected, setSelected] = useState(chosen);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const found = games.filter(({ id, name }) => (needle ? name.toLowerCase().includes(needle) : !chosen.includes(id)));
  const first = needle ? [] : games.filter(({ id }) => chosen.includes(id) || selected.includes(id) && !found.slice(0, SHOWN).some((game) => game.id === id));
  const shown = [...first, ...found.slice(0, SHOWN)];
  const names = games.filter(({ id }) => selected.includes(id)).map(({ name }) => name);
  const target = `/api/auth/discord/join?${new URLSearchParams(selected.map((id) => ["game", id]))}`;
  return (
    <>
      <div className="filters">
        <div className="finder">
          <label htmlFor="join-search">Search games</label>
          <input id="join-search" type="search" value={query} autoComplete="off" onChange={(event) => setQuery(event.target.value)} />
        </div>
      </div>
      <p className="zone" aria-live="polite">
        {!shown.length ? "No game found. Join first, then suggest it to us." : found.length > SHOWN ? `Popular games first. Search to find all ${games.length}.` : `${shown.length} ${shown.length === 1 ? "game" : "games"} found`}
      </p>
      <fieldset className="parts" aria-label="Your games">
        <div className="picks">
          {shown.map(({ id, name }) => (
            <label key={id}><input type="checkbox" checked={selected.includes(id)} onChange={() => setSelected(toggled(selected, id))} />{name}</label>
          ))}
        </div>
      </fieldset>
      <p className="after" aria-live="polite">{names.length ? <>Your games: <strong>{names.join(", ")}</strong></> : "Pick at least one game."}</p>
      {/* A plain link: this leaves the site for Discord. */}
      <div className="buttons">
        {names.length ? <a className="cta" href={target}>Join on Discord</a> : <button type="button" className="cta" disabled>Join on Discord</button>}
      </div>
    </>
  );
}
