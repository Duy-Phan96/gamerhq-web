import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { EventBoard } from "../../../../components/event-board";
import { getSession } from "../../../../lib/auth/session";
import { getMemberEvents } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "My events", robots: { index: false } };

export default async function MemberEventsPage() {
  await connection();
  const now = new Date().getTime();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const result = await getMemberEvents(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  return (
    <section className="page">
      <MemberTabs current="events" />
      {result.state === "ok" ? (
        <>
          <h1>Your events</h1>
          <p>Join here or in our Discord, it is the same. For a repeating event you join all sessions and can skip single ones.</p>
          {result.events.available ? <EventBoard events={result.events} now={now} /> : (
            <div className="empty">
              <h2>Events are taking a break</h2>
              <p>You find all current dates in #event-calendar in our Discord.</p>
            </div>
          )}
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
