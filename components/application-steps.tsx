import type { ReactNode } from "react";
import { getSession } from "../lib/auth/session";
import { getMemberRequests } from "../lib/member-profile";
import { statusText, type MemberRequests } from "../lib/member-requests";
import { memberEditEnabled } from "../lib/public-site";

const JOIN = <a className="cta after" href="/join" target="_blank" rel="noopener">Join us on Discord</a>;

/** The step a visitor of an application page is at: sign in, join, or `children` with their requests. */
export async function ApplicationSteps({ path, button, children }: {
  path: "/streamers/apply" | "/team";
  /** What to press in Discord while the website cannot take applications. */
  button: string;
  children: (requests: MemberRequests) => ReactNode;
}): Promise<ReactNode> {
  const signIn = <a className="cta after" href={`/api/auth/discord/start?returnTo=${path}`}>Sign in with Discord</a>;
  if (!memberEditEnabled(process.env)) {
    return <><p>Open #applications in our Discord and press {button}.</p>{JOIN}</>;
  }
  const session = await getSession();
  if (!session) {
    return <><p>Sign in with Discord to apply. We do not ask for an email address: the team answers in a private chat in our Discord.</p>{signIn}</>;
  }
  const result = await getMemberRequests(session.discord.accessToken);
  if (result.state !== "refused") return children(result.requests);
  switch (result.code) {
    case "sign_in_required": return <><p>Your sign-in has ended. Please sign in again.</p>{signIn}</>;
    case "not_a_member": return <><p>Join our Discord with this account first, because the team answers there. Then reload this page.</p>{JOIN}</>;
    case "rules_first": return <p>Open GamerHQ in Discord and accept the rules. Then reload this page.</p>;
    case "timed_out": return <p>You are timed out on the server. You can apply when the timeout ends.</p>;
    default: return <p>Applications are not available right now. Try again in a few minutes, or press {button} in our Discord.</p>;
  }
}

export function RunningApplication({ ticket, what }: { ticket: MemberRequests["tickets"][number]; what: string }) {
  return (
    <p className="flash">
      {what} is with the team. Status: {statusText(ticket.status)}.
      {ticket.url && <> <a className="textlink" href={ticket.url} rel="noreferrer">Open the chat</a></>}
    </p>
  );
}
