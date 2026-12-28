import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { StreamerCardEditor } from "../../../../components/streamer-card-editor";
import { getSession } from "../../../../lib/auth/session";
import { getStreamerCard } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Your streamer card", robots: { index: false } };

export default async function StreamerCardPage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const result = await getStreamerCard(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  return (
    <section className="page">
      <MemberTabs current="profile" />
      {result.state === "refused" ? <MemberRefusal code={result.code} /> : (
        <>
          <h1>Your streamer card</h1>
          {result.state === "none" ? (
            <>
              <p>This page is for our streamers. Do you stream? Join or organize events with us.</p>
              <Link className="cta after" href="/streamers/apply" prefetch={false}>Apply as a streamer</Link>
            </>
          ) : result.streamer.ready ? (
            <>
              <p>
                What you save here also changes your card in Discord.
                {result.streamer.card?.url && <> <a className="textlink" href={result.streamer.card.url} rel="noreferrer">Open it in Discord</a></>}
              </p>
              <StreamerCardEditor streamer={result.streamer} />
            </>
          ) : <p>The team has to finish the setup of the streamer cards first. Please tell us in Discord.</p>}
        </>
      )}
      <SignOut />
    </section>
  );
}
