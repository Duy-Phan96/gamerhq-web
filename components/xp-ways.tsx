import { xpWays } from "../lib/ranks";
import { Symbol } from "./symbol";

/** What earns XP and how much. */
export function XpWays() {
  return (
    <ul className="xp-ways">
      {xpWays.map(({ title, xp, per, symbol }) => (
        <li key={title}>
          <Symbol name={symbol} />
          <div><b>{title}</b><p><strong>{xp}</strong> {per}</p></div>
        </li>
      ))}
    </ul>
  );
}
