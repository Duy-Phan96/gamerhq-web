import Link from "next/link";
import { connection } from "next/server";
import { AchievementArt } from "../../../components/achievement-art";
import { GoToEntry } from "../../../components/go-to-entry";
import { getDiscoveries, type Discoveries, type OpenAchievement } from "../../../lib/achievement-discoveries";
import { anchorOf, shareText } from "../../../lib/member-achievements";
import { memberEditEnabled } from "../../../lib/public-site";
import { showcase } from "../../../lib/site-content";

export const metadata = {
  title: "Achievements",
  description: "The achievements of GamerHQ and how to get them, how many are hidden, which of those have been found, and how rare they are.",
  alternates: { canonical: "/achievements" },
};

function Entries({ achievements }: { achievements: OpenAchievement[] }) {
  return (
    <ul>
      {achievements.map(({ name, description, category, xp, percent }) => (
        <li key={name} id={anchorOf(name)} className="unlocked">
          <AchievementArt name={name} category={category} />
          <h4>{name}</h4>
          <p>{description}</p>
          {(xp || percent !== undefined) && (
            <p className="rarity">{[xp && `${xp} XP`, percent !== undefined && `${shareText(percent)} of members have it`].filter(Boolean).join(" · ")}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Grouped like the member's own list, once the bot sends all of them. */
function OpenList({ achievements }: { achievements: OpenAchievement[] }) {
  return (
    <div className="gallery">
      <h2>How to get them</h2>
      {[...new Set(achievements.map((item) => item.category))].sort().map((category) => (
        <section key={category}>
          <h3>{category}</h3>
          <Entries achievements={achievements.filter((item) => item.category === category)} />
        </section>
      ))}
    </div>
  );
}

function Examples() {
  return (
    <div className="gallery">
      <h2>How to get them</h2>
      <section><h3>Eight to start with</h3><Entries achievements={showcase} /></section>
    </div>
  );
}

function HiddenOnes({ data: { hidden, discovered, discoveries } }: { data: Discoveries }) {
  const left = Math.max(hidden - discovered, 0);
  return (
    <>
      <div className="hunt" id="hidden">
        <div>
          <h2>Hidden achievements</h2>
          <p>{hidden} achievements are hidden. See which ones have been found, and how rare they are.</p>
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
          <li key={name} id={anchorOf(name)}>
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
    </>
  );
}

export default async function AchievementsPage() {
  await connection();
  const data = await getDiscoveries();
  return (
    <section className="page">
      <GoToEntry />
      <h1>Achievements</h1>
      <p>{data ? `GamerHQ has ${data.total} achievements` : "GamerHQ has achievements"} for playing, talking and helping each other.</p>
      {memberEditEnabled(process.env) && <p className="zone">You are a member? See yours in <Link className="textlink" href="/me/progress" prefetch={false}>your progress</Link>.</p>}
      {data?.achievements.length ? <OpenList achievements={data.achievements} /> : <Examples />}
      {data && data.hidden > 0 && <HiddenOnes data={data} />}
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
