"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MAX_SEARCH, MIN_SEARCH, searchText, type SteamGame } from "../lib/steam-games";

const PAUSE_MS = 500;
const SHOWN = 8;

/** Asks only after a pause in typing. `onChoose` gets null as soon as the text changes. */
export function SteamGameFinder({ chosen, onChoose }: { chosen: SteamGame | null; onChoose: (game: SteamGame | null) => void }) {
  const [typed, setTyped] = useState("");
  const [found, setFound] = useState<{ text: string; games: SteamGame[] | null }>();
  const text = searchText(typed);

  useEffect(() => {
    if (!text) return;
    const stop = new AbortController();
    const wait = setTimeout(async () => {
      try {
        const response = await fetch(`/api/me/steam-games?search=${encodeURIComponent(text)}`, { signal: stop.signal });
        setFound({ text, games: response.ok ? (await response.json()).games : null });
      } catch {
        if (!stop.signal.aborted) setFound({ text, games: null });
      }
    }, PAUSE_MS);
    return () => {
      clearTimeout(wait);
      stop.abort();
    };
  }, [text]);

  const current = text && found?.text === text ? found : undefined;
  const message = !text ? `Type at least ${MIN_SEARCH} characters.`
    : !current ? "Searching…"
      : !current.games ? "Steam does not answer right now. Try again in a few minutes."
        : current.games.length ? "" : "Nothing found.";
  return (
    <div className="steam-finder">
      <div className="finder">
        <label htmlFor="steam-search">Name of the game on Steam</label>
        <input id="steam-search" type="search" autoComplete="off" maxLength={MAX_SEARCH} value={typed} onChange={(event) => { setTyped(event.target.value); onChoose(null); }} />
      </div>
      <p className="zone" role="status">{message}</p>
      {current?.games && current.games.length > 0 && (
        <fieldset>
          <legend>Pick the game</legend>
          <div className="picks">
            {current.games.slice(0, SHOWN).map((game) => (
              <label key={game.id}><input type="radio" name="steam-game" checked={chosen?.id === game.id} onChange={() => onChoose(game)} />{game.name}</label>
            ))}
          </div>
        </fieldset>
      )}
      {current?.games && <p className="zone">Not the right one? Games from our own list are left out here. Add yours under <Link className="textlink" href="/me/games" prefetch={false}>Games</Link>, then pick it above.</p>}
    </div>
  );
}
