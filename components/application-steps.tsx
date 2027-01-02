import type { ReactNode } from "react";
import { getSession } from "../lib/auth/session";
import { getMemberRequests } from "../lib/member-profile";
import { statusText, type MemberRequests } from "../lib/member-requests";
import { getOpenPositions } from "../lib/public-data";
import { memberEditEnabled } from "../lib/public-site";

const JOIN = <a className="cta after" href="/join" target="_blank" rel="noopener">Join us on Discord</a>;

/** The step a visitor of an application page is at: sign in, join, or `children` with their requests. */
export async function ApplicationSteps({ path, returnTo = path, button, children, guest }: {
  path: "/streamers/apply" | "/team";
  /** Where the sign-in leads back to, when that is more than the page itself. */
  returnTo?: string;
  /** What to press in Discord while the website cannot take applications. */
  button: string;
  children: (requests: MemberRequests) => ReactNode;
  /** The form for people who are not in our Discord, or null while none of its positions is open. */
  guest: (positions: MemberRequests["applications"], signedIn: boolean) => ReactNode;
}): Promise<ReactNode> {
  const signIn = <a className="cta after" href={`/api/auth/discord/start?returnTo=${encodeURIComponent(returnTo)}`}>Sign in with Discord</a>;
  if (!memberEditEnabled(process.env)) {
    return <><p>Open our Discord and press {button}.</p>{JOIN}</>;
  }
  const guestForm = async (signedIn: boolean) => {
    const positions = await getOpenPositions();
    return positions && guest(positions, signedIn);
  };
  const session = await getSession();
  if (!session) {
    const form = await guestForm(false);
    return (
      <>
        <p>Sign in with Discord and be a member of our server. The team answers there in a private chat.</p>{signIn}
        {form && <><h3 className="how">No Discord?</h3><p>Leave your email address instead.</p>{form}</>}
      </>
    );
  }
  const result = await getMemberRequests(session.discord.accessToken);
  if (result.state !== "refused") return children(result.requests);
  switch (result.code) {
    case "sign_in_required": return <><p>Your sign-in has ended. Please sign in again.</p>{signIn}</>;
    case "not_a_member":
    case "rules_first": {
      const form = await guestForm(true);
      return (
        <>
          {result.code === "not_a_member"
            ? <><p>You are signed in. Now join our Discord with this account, because the team answers there.</p>{JOIN}</>
            : <p>You are signed in. Now open GamerHQ in Discord and accept the rules.</p>}
          <p>Done? <a className="textlink" href={returnTo}>Continue here</a></p>
          {form && <><h3 className="how">Do not want to join yet?</h3><p>You can write to the team anyway. The team sees your Discord name.</p>{form}</>}
        </>
      );
    }
    case "timed_out": return <p>You are timed out on the server. You can write to the team when the timeout ends.</p>;
    default: return <p>This form is not available right now. Try again in a few minutes, or press {button} in our Discord.</p>;
  }
}

export function RunningApplication({ ticket, what }: { ticket: MemberRequests["tickets"][number]; what: string }) {
  return (
    <>
      <p className="flash">
        <strong>{what} is with the team.</strong> Status: {statusText(ticket.status)}. It opened a private channel in our Discord that only you
        and the team can see. Its name starts with “ticket-”. The team answers there.
      </p>
      {ticket.url && <a className="cta" href={ticket.url} target="_blank" rel="noreferrer">Open the chat</a>}
    </>
  );
}
