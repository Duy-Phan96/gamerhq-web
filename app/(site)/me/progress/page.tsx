import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, MemberTabs, SignIn, SignOut } from "../../../../components/member-area";
import { EarnedList, Gallery, Standing, XpSources } from "../../../../components/progress-view";
import { getSession } from "../../../../lib/auth/session";
import { getCollection } from "../../../../lib/member-profile";
import { getProgress } from "../../../../lib/member-progress";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "My progress", robots: { index: false } };

export default async function ProgressPage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const token = session.discord.accessToken;
  const [result, collection] = await Promise.all([getProgress(token), getCollection(token)]);
  if (result.state === "signed-out") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  return (
    <section className="page">
      <MemberTabs current="progress" />
      {result.state === "ok" ? (
        <>
          <h1>Your progress</h1>
          <Standing progress={result.progress} />
          <div className="stats">
            <XpSources progress={result.progress} />
            {collection.state === "refused" && <EarnedList progress={result.progress} />}
          </div>
          {collection.state === "ok" && <Gallery collection={collection.collection} />}
        </>
      ) : <MemberRefusal code={result.state === "not-a-member" ? "not_a_member" : "unavailable"} />}
      <SignOut />
    </section>
  );
}
