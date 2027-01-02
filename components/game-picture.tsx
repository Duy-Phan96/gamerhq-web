import { coverOf, noCover } from "../lib/game-covers";
import { Icon } from "./icon";

/**
 * The cover of a game, else a plain tile with its name in the font of the website: never a logo, lettering or drawing of our own
 * (owner 2026-12-29). Small tiles show the same sign for every game, large ones also say why there is no cover (site.css).
 * Decorative: the name of the game always stands next to it. As wide as its box.
 * `first` is for a cover that is visible without scrolling: it loads at once.
 */
export function GamePicture({ name, first = false }: { name?: string | null; first?: boolean }) {
  const cover = coverOf(name);
  return (
    <div className="game-picture" aria-hidden="true">
      <div>
        <Icon name={name ? "games" : "events"} />
        {name && <b>{name}</b>}
        {name && !cover && <small>{noCover(name)}</small>}
      </div>
      {/* Next's image optimiser would only shrink pictures that already have the right size. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {cover && <img src={cover.big} srcSet={`${cover.small} 90w, ${cover.big} 264w`} sizes={first ? "132px" : "auto, 132px"} width={264} height={352} alt="" decoding="async" {...(first ? { fetchPriority: "high" } : { loading: "lazy" })} />}
    </div>
  );
}
