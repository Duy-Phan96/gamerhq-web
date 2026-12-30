import { designedPicture, symbolOf } from "../lib/achievement-pictures";
import { Symbol } from "./symbol";

/** The designed picture, or the symbol of the category until there is one. Decoration next to the name, so screen readers skip it. */
export function AchievementArt({ name, category }: { name: string; category?: string }) {
  const picture = designedPicture(name);
  // eslint-disable-next-line @next/next/no-img-element -- a small file in its final size
  return picture ? <img className="art designed" src={picture} alt="" width={96} height={96} loading="lazy" /> : <Symbol name={symbolOf(category)} />;
}
