import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AchievementArt } from "../../../components/achievement-art";
import { LinkedItem } from "../../../components/linked-item";
import { getDiscoveries } from "../../../lib/achievement-discoveries";
import { achievementGroups } from "../../../lib/achievement-list";
import { achievementSlug } from "../../../lib/achievement-pictures";
import { shareText } from "../../../lib/member-achievements";
import { memberEditEnabled } from "../../../lib/public-site";

export const metadata = {
  title: "Achievements",
  description: "The achievements of GamerHQ and how to get them, and the hidden ones: how many there are, which ones have been found, and how rare they are.",
  alternates: { canonical: "/achievements" },
};

/** Loads on its own, so the list is there without the bot. */
async function HiddenOnes() {
  const data = await getDiscoveries();
  if (!data) {
    return (
      <section className="hidden-ones" id="hidden">
        <h2>Hidden achievements</h2>
        <p>There are hidden ones too. How many have been found is not available right now. Try again in a few minutes.</p>
      </section>
    );
  }
  const { hidden, discovered, discoveries } = data;
  const left = Math.max(hidden - discovered, 0);
  return (
    <section className="hidden-ones" id="hidden">
      <div className="hunt">
        <div>
          <h2>Hidden achievements</h2>
          <p>{hidden} more achievements are hidden. See which ones have been found, and how rare they are.</p>
          <p>How to get them stays a secret.</p>
        </div>
        <div className="lights">
          <h3>{discovered} of {hidden} found</h3>
          <div aria-hidden="true">{Array.from({ length: hidden }, (_, index) => <i key={index} className={index < discovered ? "lit" : undefined} />)}</div>
          <p>A lit window is a hidden achievement that somebody has found.</p>
        </div>
      </div>

      <h3 className="how">Found so far, the rarest first</h3>
      <ul className="finds">
        {discoveries.map(({ name, xp, percent }) => (
          <li key={name}>
            <i aria-hidden="true" />
            <div>
              <h4>{name}</h4>
              <p>{xp} XP</p>
            </div>
            <div className="share">
              <progress value={percent} max={100} aria-label={`Members who have ${name}`} />
              <p><strong>{shareText(percent)}</strong> of members</p>
            </div>
          </li>
        ))}
        {left > 0 && (
          <li className="secret">
            <i aria-hidden="true" />
            <div>
              <h4>{left} {discovered ? "more " : ""}to find</h4>
              <p>{discovered ? `Nobody has found ${left === 1 ? "it" : "them"} yet.` : "Nobody has found one yet. Be the first."}</p>
            </div>
          </li>
        )}
      </ul>
    </section>
  );
}

export default async function AchievementsPage() {
  await connection();
  return (
    <section className="page">
      <h1>Achievements</h1>
      <p>Collect them by playing, talking and helping on our Discord.</p>
      {memberEditEnabled(process.env) && <p className="zone">You are a member? See yours in <Link className="textlink" href="/me/progress" prefetch={false}>your progress</Link>.</p>}
      <div className="all-achievements">
        {achievementGroups.map(({ category, achievements }) => (
          <section key={category}>
            <h2>{category}</h2>
            <ul>
              {achievements.map(({ name, description }) => (
                <li key={name} id={achievementSlug(name)}>
                  <AchievementArt name={name} category={category} />
                  <div><h3>{name}</h3><p>{description}</p></div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <LinkedItem />
      <Suspense><HiddenOnes /></Suspense>
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
