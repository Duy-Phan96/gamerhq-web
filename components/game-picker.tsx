"use client";

import Link from "next/link";
import { useState } from "react";
import type { Profile } from "../lib/profile-changes";
import { SaveBar, toggled, useDraft } from "./profile-save";

/** Every game with a link to its page, and the choice which ones are the member's own. */
export function GamePicker({ profile }: { profile: Profile }) {
  const form = useDraft(profile);
  const selected = form.draft.games;
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("");
  const [mine, setMine] = useState(false);
  // Sorted once, so a game does not jump away under the finger that picks it.
  const [games] = useState(() => [...profile.games].sort((a, b) => Number(b.selected) - Number(a.selected)));
  const needle = query.trim().toLowerCase();
  const tags = [...new Set(games.flatMap((game) => game.tags))].sort((a, b) => a.localeCompare(b));
  const shown = games.filter((game) => game.name.toLowerCase().includes(needle)
    && (!tag || game.tags.includes(tag)) && (!mine || selected.includes(game.id)));
  return (
    <form onSubmit={(event) => { event.preventDefault(); void form.save(); }}>
      <div className="filters">
        <div className="finder">
          <label htmlFor="game-search">Search games</label>
          <input
            id="game-search" type="search" value={query} autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
            // Enter would save the whole form.
            onKeyDown={(event) => { if (event.key === "Enter") event.preventDefault(); }}
          />
        </div>
        {tags.length > 1 && (
          <div className="finder">
            <label htmlFor="game-tag">Type</label>
            <select id="game-tag" value={tag} onChange={(event) => setTag(event.target.value)}>
              <option value="">All types</option>
              {tags.map((name) => <option key={name}>{name}</option>)}
            </select>
          </div>
        )}
        <div className="picks">
          <label><input type="checkbox" checked={mine} onChange={() => setMine(!mine)} />Only my games ({selected.length})</label>
        </div>
      </div>
      <p className="zone" aria-live="polite">{shown.length} of {games.length} games</p>
      {shown.length ? (
        <fieldset className="parts" disabled={form.saving}>
          <ul className="library">
            {shown.map(({ id, name }) => {
              const own = selected.includes(id);
              return (
                <li key={id}>
                  <Link href={`/me/games/${id}`} prefetch={false}>{name}</Link>
                  <span className="picks">
                    <label>
                      <input type="checkbox" checked={own} aria-label={`${name} is one of my games`} onChange={() => form.change({ games: toggled(selected, id) })} />
                      {own ? "Mine" : "Add"}
                    </label>
                  </span>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ) : <p>No game found. You can <Link className="textlink" href="/me/requests" prefetch={false}>suggest it</Link>.</p>}
      <SaveBar {...form} />
    </form>
  );
}
