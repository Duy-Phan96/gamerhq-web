"use client";

import Link from "next/link";
import { useState } from "react";
import { noCover } from "../lib/game-covers";
import type { GameInfo, Kind } from "../lib/game-info";
import { GamePicture } from "./game-picture";

export type ListedGame = GameInfo & { name: string; page?: string; players?: number };

/** The public list of games. `search` is what a link to one game already filled in. */
export function GameBrowser({ games, kinds, search }: { games: ListedGame[]; kinds: Kind[]; search: string }) {
  const [filter, setFilter] = useState({ query: search, kind: "", coop: false });
  const change = (part: Partial<typeof filter>) => setFilter((current) => ({ ...current, ...part }));
  const needle = filter.query.trim().toLowerCase();
  const shown = games.filter((game) => game.name.toLowerCase().includes(needle)
    && (!filter.kind || game.kinds.some((kind) => kind === filter.kind))
    && (!filter.coop || game.coop));
  return (
    <>
      <div className="filters game-filter">
        <div className="finder">
          <label htmlFor="game-search">Search games</label>
          <input id="game-search" type="search" value={filter.query} onChange={(event) => change({ query: event.target.value })} autoComplete="off" />
        </div>
        <div className="finder">
          <label htmlFor="game-kind">Kind of game</label>
          <select id="game-kind" value={filter.kind} onChange={(event) => change({ kind: event.target.value })}>
            <option value="">All kinds</option>
            {kinds.map((kind) => <option key={kind}>{kind}</option>)}
          </select>
        </div>
        <fieldset className="switches">
          <legend>Only show</legend>
          <label><input type="checkbox" checked={filter.coop} onChange={() => change({ coop: !filter.coop })} />Co-op</label>
        </fieldset>
      </div>
      <p className="zone" aria-live="polite">{shown.length} of {games.length} games</p>
      {shown.length ? (
        <ul className="shelf-games">
          {shown.map(({ name, kinds: own, coop, link, page, players }) => (
            <li key={name}>
              <GamePicture name={name} />
              <div>
                <h2>{page ? <Link href={page}>{name}</Link> : name}</h2>
                <p>{[...own, coop && "Co-op"].filter(Boolean).join(" · ")}</p>
                {noCover(name) && <p className="no-cover">{noCover(name)}</p>}
                <p className="where">
                  {page && <Link className="textlink" href={page} aria-label={`${players} members play ${name}`}>{players} members</Link>}
                  {link && <a className="textlink" href={link.url} target="_blank" rel="noopener noreferrer" aria-label={`${name}: ${link.label}, opens a new tab`}>{link.label}</a>}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p>No game found. Try fewer filters, or suggest the game in our Discord.</p>
      )}
    </>
  );
}
