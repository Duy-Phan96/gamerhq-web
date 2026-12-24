import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, MemberTabs, SignIn, SignOut } from "../../../../components/member-area";
import { EarnedList, Gallery, Standing, XpSources } from "../../../../components/progress-view";
import { DailyTasks, RecentXp } from "../../../../components/xp-details";
import { getSession } from "../../../../lib/auth/session";
import { pageNumber } from "../../../../lib/member-dailies";
import { getCollection, getDailies, getLegends, getXpHistory } from "../../../../lib/member-profile";
import { legendsLine } from "../../../../lib/member-legends";
import { getProgress } from "../../../../lib/member-progress";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "My progress", robots: { index: false } };

export default async function ProgressPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const token = session.discord.accessToken;
  const page = pageNumber((await searchParams).page);
  const [result, collection, dailies, history, legends] = await Promise.all([
    getProgress(token), getCollection(token), getDailies(token), getXpHistory(page, token), getLegends(token),
  ]);
  if (result.state === "signed-out") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  return (
    <section className="page">
      <MemberTabs current="progress" />
      {result.state === "ok" ? (
        <>
          <h1>Your progress</h1>
          <Standing progress={result.progress} />
          {legends.state === "ok" && <p>{legendsLine(legends.legends)} <Link className="textlink" href="/me/legends" prefetch={false}>See the Top 100 Legends</Link></p>}
          <div className="stats">
            {dailies && <DailyTasks dailies={dailies} />}
            <XpSources progress={result.progress} />
            {collection.state === "refused" && <EarnedList progress={result.progress} />}
          </div>
          {collection.state === "ok" && <Gallery collection={collection.collection} />}
          {history && <div className="stats"><RecentXp history={history} /></div>}
        </>
      ) : <MemberRefusal code={result.state === "not-a-member" ? "not_a_member" : "unavailable"} />}
      <SignOut />
    </section>
  );
}
