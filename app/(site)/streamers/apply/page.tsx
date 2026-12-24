import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { StreamerForm } from "../../../../components/streamer-form";
import { getSession } from "../../../../lib/auth/session";
import { getMemberRequests } from "../../../../lib/member-profile";
import { statusText } from "../../../../lib/member-requests";
import { memberEditEnabled } from "../../../../lib/public-site";
import { openApplication, STREAMER } from "../../../../lib/streamer-application";

export const metadata = {
  title: "Apply as a streamer",
  description: "Stream with the GamerHQ community: your own recurring slot, a streamer card and people who play along. Small channels are welcome.",
  alternates: { canonical: "/streamers/apply" },
};

const JOIN = <a className="cta after" href="/join" target="_blank" rel="noopener">Join us on Discord</a>;
const SIGN_IN = <a className="cta after" href="/api/auth/discord/start?returnTo=/streamers/apply">Sign in with Discord</a>;

/** The step the visitor is at: sign in, join, wait for an answer or fill in the form. */
async function Application(): Promise<ReactNode> {
  if (!memberEditEnabled(process.env)) {
    return <><p>Open #applications in our Discord and press Apply as Streamer.</p>{JOIN}</>;
  }
  const session = await getSession();
  if (!session) {
    return <><p>Sign in with Discord to apply. We do not ask for an email address: the team answers in a private chat in our Discord.</p>{SIGN_IN}</>;
  }
  const result = await getMemberRequests(session.discord.accessToken);
  if (result.state === "refused") {
    switch (result.code) {
      case "sign_in_required": return <><p>Your sign-in has ended. Please sign in again.</p>{SIGN_IN}</>;
      case "not_a_member": return <><p>Join our Discord with this account first, because the team answers there. Then reload this page.</p>{JOIN}</>;
      case "rules_first": return <p>Open GamerHQ in Discord and accept the rules. Then reload this page.</p>;
      case "timed_out": return <p>You are timed out on the server. You can apply when the timeout ends.</p>;
      default: return <p>Applications are not available right now. Try again in a few minutes, or press Apply as Streamer in our Discord.</p>;
    }
  }
  const open = openApplication(result.requests);
  if (open) {
    return (
      <p className="flash">
        Your application is with the team. Status: {statusText(open.status)}.
        {open.url && <> <a className="textlink" href={open.url} rel="noreferrer">Open the chat</a></>}
      </p>
    );
  }
  if (!result.requests.applications.some(({ position }) => position === STREAMER)) {
    return <p>We are not taking new streamers right now. Please look in again later.</p>;
  }
  return <><p>The team reads your application and answers in a private chat in our Discord.</p><StreamerForm /></>;
}

export default async function StreamerApplicationPage() {
  await connection();
  return (
    <section className="page">
      <h1>Stream with GamerHQ</h1>
      <p>Play with the community instead of next to it. Small channels are welcome. Our community language is English.</p>
      <h2 className="how">What you get</h2>
      <ul className="cards">
        <li><h3>Your own slot</h3><p>A recurring time to play with the community. It is in our streamer schedule, and members can join in.</p></li>
        <li><h3>Your streamer card</h3><p>Your channel, your games and your usual times in our Discord, and on this website if you want.</p></li>
        <li><h3>Other streamers</h3><p>A lounge to talk about setup, tools and growth, and to plan streams together.</p></li>
      </ul>
      <h2 className="how">Apply</h2>
      <Application />
      <p className="zone">Questions first? See <Link className="textlink" href="/streamers">our streamers</Link> or ask in our Discord.</p>
    </section>
  );
}
