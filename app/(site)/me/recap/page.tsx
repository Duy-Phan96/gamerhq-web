import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AchievementArt } from "../../../../components/achievement-art";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { RecapShare } from "../../../../components/recap-share";
import { getSession } from "../../../../lib/auth/session";
import { ownEntry } from "../../../../lib/member-achievements";
import { FIRST_COUNTED, berlinMonth, chosenMonth, monthFacts, monthLabel, neighbours, unlockedIn } from "../../../../lib/member-month";
import { getCollection, getMonth } from "../../../../lib/member-profile";
import { getProgress } from "../../../../lib/member-progress";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Your month", robots: { index: false } };

export default async function RecapPage({ searchParams }: { searchParams: Promise<{ month?: string | string[] }> }) {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const token = session.discord.accessToken;
  const now = new Date().getTime();
  const month = chosenMonth((await searchParams).month, now);
  const [progress, collection, numbers] = await Promise.all([getProgress(token), getCollection(token), getMonth(month, token)]);
  if (progress.state === "signed-out") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  if (progress.state !== "ok" || collection.state !== "ok") {
    return <section className="page"><MemberRefusal code={progress.state === "not-a-member" ? "not_a_member" : "unavailable"} /><SignOut /></section>;
  }
  const unlocked = unlockedIn(collection.collection.achievements, month);
  const facts = monthFacts(numbers ?? { voiceMinutes: null, events: null, xp: null }, unlocked.length);
  const { before, after } = neighbours(month, now);
  const standing = [progress.progress.rank, `Level ${progress.progress.level}`].filter(Boolean).join(" · ");
  return (
    <section className="page">
      <MemberTabs current="progress" />
      <h1>Your {monthLabel(month)}</h1>
      {month === berlinMonth(now) && <p>This month is still running.</p>}
      {facts.length === 0 ? (
        <div className="empty">
          <h2>A quiet month</h2>
          <p>Nothing to look back at here. Join an event or a voice channel to fill the next one.</p>
        </div>
      ) : (
        <>
          <dl className="recap">
            {facts.map(({ value, label }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <p>Your rank today: {standing}</p>
          {month === FIRST_COUNTED && numbers && <p>Voice time, events and XP count from 17 December.</p>}
          {unlocked.length > 0 && (
            <div className="stats"><section>
              <h2>Unlocked this month</h2>
              <ul className="earned">
                {unlocked.map(({ name, category }) => <li key={name}><AchievementArt name={name} category={category} /><Link href={ownEntry(name)} prefetch={false}>{name}</Link></li>)}
              </ul>
            </section></div>
          )}
          <div className="buttons">
            <RecapShare month={monthLabel(month)} standing={standing} facts={facts} file={`gamerhq-${month}.png`} />
          </div>
          <p>The picture shows only the numbers and your rank, not your name.</p>
        </>
      )}
      <nav className="buttons" aria-label="Other months">
        {before && <Link className="ghost" href={`/me/recap?month=${before}`} prefetch={false}>{monthLabel(before)}</Link>}
        {after && <Link className="ghost" href={`/me/recap?month=${after}`} prefetch={false}>{monthLabel(after)}</Link>}
      </nav>
      <SignOut />
    </section>
  );
}
