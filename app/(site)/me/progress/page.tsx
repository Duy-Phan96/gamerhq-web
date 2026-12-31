import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { EarnedList, Gallery, Standing, XpSources } from "../../../../components/progress-view";
import { Waiting } from "../../../../components/skeleton";
import { RankLadder } from "../../../../components/rank-ladder";
import { DailyTasks, RecentXp } from "../../../../components/xp-details";
import { XpWays } from "../../../../components/xp-ways";
import { getSession } from "../../../../lib/auth/session";
import { pageNumber } from "../../../../lib/member-dailies";
import { getCollection, getDailies, getLegends, getXpHistory } from "../../../../lib/member-profile";
import { legendsLine } from "../../../../lib/member-legends";
import { getProgress, type Progress } from "../../../../lib/member-progress";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "My progress", robots: { index: false } };

type Later<T> = { of: Promise<T> };

async function LegendsLine({ of }: Later<Awaited<ReturnType<typeof getLegends>>>) {
  const legends = await of;
  return legends.state === "ok" && <>{legendsLine(legends.legends)} </>;
}

async function Dailies({ of }: Later<Awaited<ReturnType<typeof getDailies>>>) {
  const dailies = await of;
  return dailies && <DailyTasks dailies={dailies} />;
}

async function Achievements({ of, progress }: Later<Awaited<ReturnType<typeof getCollection>>> & { progress: Progress }) {
  const collection = await of;
  return collection.state === "ok" ? <Gallery collection={collection.collection} standing={[progress.rank, `Level ${progress.level}`].filter(Boolean).join(" · ")} /> : <div className="stats"><EarnedList progress={progress} /></div>;
}

async function History({ of }: Later<Awaited<ReturnType<typeof getXpHistory>>>) {
  const history = await of;
  return history && <div className="stats"><RecentXp history={history} /></div>;
}

/** Rank and level come first. The slower parts follow one by one. */
export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const token = session.discord.accessToken;
  const page = pageNumber((await searchParams).page);
  const [collection, dailies, history, legends] = [getCollection(token), getDailies(token), getXpHistory(page, token), getLegends(token)];
  const result = await getProgress(token);
  if (result.state === "signed-out") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  return (
    <section className="page">
      <MemberTabs current="progress" />
      {result.state === "ok" ? (
        <>
          <h1>Your progress</h1>
          <Standing progress={result.progress} />
          <p><Suspense><LegendsLine of={legends} /></Suspense><Link className="textlink" href="/me/legends" prefetch={false}>See the Top 100 Legends</Link> · <Link className="textlink" href="/me/recap" prefetch={false}>Look back at your month</Link></p>
          <div className="stats">
            <Suspense fallback={<Waiting />}><Dailies of={dailies} /></Suspense>
            <XpSources progress={result.progress} />
          </div>
          <section className="climb">
            <h2>How to climb</h2>
            <XpWays />
            <h2>All ranks</h2>
            <p>Choose a rank to see its steps and what you get.</p>
            <RankLadder own={{ rank: result.progress.rank, totalXp: result.progress.totalXp }} />
          </section>
          <Suspense fallback={<div className="dash"><Waiting blocks={4} /></div>}><Achievements of={collection} progress={result.progress} /></Suspense>
          <Suspense><History of={history} /></Suspense>
        </>
      ) : <MemberRefusal code={result.state === "not-a-member" ? "not_a_member" : "unavailable"} />}
      <SignOut />
    </section>
  );
}
