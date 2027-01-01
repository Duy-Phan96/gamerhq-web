import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { InviteLink } from "../../../../components/invite-link";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { getSession } from "../../../../lib/auth/session";
import { getInvite } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Invite friends", robots: { index: false } };

export default async function InvitePage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const result = await getInvite(session.discord.accessToken);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  if (result.state === "off") notFound();
  return (
    <section className="page">
      <MemberTabs />
      {result.state === "ok" ? (
        <>
          <h1>Invite friends</h1>
          <p>Send friends your own link to our Discord. It never expires, and you see how many of them stay.</p>
          <InviteLink url={result.invite.url} />
          {result.invite.url && (
            <div className="stats">
              <section>
                <h2>Your friends so far</h2>
                <dl>
                  <div><dt>Joined</dt><dd>{result.invite.joined}</dd></div>
                  <div><dt>Stayed for 7 days</dt><dd>{result.invite.stayed}</dd></div>
                  <div><dt>In their first 7 days</dt><dd>{result.invite.open}</dd></div>
                </dl>
              </section>
            </div>
          )}
          <section className="alerts">
            <h2>Good to know</h2>
            <ul className="bullets">
              <li>You see only numbers, never names.</li>
              <li>When a friend has stayed for 7 days, you get the achievement “Bring a Friend”, once.</li>
              <li>Friends who were here before and Discord accounts younger than 30 days do not count. They are still welcome.</li>
              <li>When you leave our server, your link stops working and its numbers are deleted.</li>
            </ul>
            <p>What we store for this is in our <Link className="textlink" href="/privacy" prefetch={false}>privacy policy</Link>.</p>
          </section>
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
