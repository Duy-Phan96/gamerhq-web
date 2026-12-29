import { xpWays } from "../lib/ranks";
import { AchievementDrawing } from "./achievement-art";

/** What earns XP and how much. */
export function XpWays() {
  return (
    <ul className="xp-ways">
      {xpWays.map(({ title, xp, per, picture }) => (
        <li key={title}>
          <AchievementDrawing name={picture} />
          <div><b>{title}</b><p><strong>{xp}</strong> {per}</p></div>
        </li>
      ))}
    </ul>
  );
}
