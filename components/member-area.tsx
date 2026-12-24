import Link from "next/link";
import { memberEditEnabled } from "../lib/public-site";

export function SignIn({ message }: { message?: string }) {
  return (
    <section className="page">
      <h1>Your GamerHQ</h1>
      {message && <p className="flash" role="status">{message}</p>}
      <p>
        {memberEditEnabled(process.env)
          ? "Sign in with Discord to set up your profile, join events, find players for your games and see your XP."
          : "Sign in with Discord to see your level, rank, XP and achievements. Only you can see this page."}
      </p>
      {/* A plain link: this leaves the site for Discord. */}
      <a className="cta after" href="/api/auth/discord/start">Sign in with Discord</a>
      <p className="zone">We ask Discord only who you are. Your sign-in stays in an encrypted cookie in your browser.</p>
    </section>
  );
}

export function MemberTabs({ current }: { current: "home" | "profile" | "games" | "events" | "vote" | "requests" | "members" | "progress" }) {
  return (
    <nav className="tabs" aria-label="Your GamerHQ">
      <Link href="/me" prefetch={false} aria-current={current === "home" ? "page" : undefined}>Home</Link>
      <Link href="/me/profile" prefetch={false} aria-current={current === "profile" ? "page" : undefined}>Profile</Link>
      <Link href="/me/games" prefetch={false} aria-current={current === "games" ? "page" : undefined}>Games</Link>
      <Link href="/me/events" prefetch={false} aria-current={current === "events" ? "page" : undefined}>Events</Link>
      <Link href="/me/progress" prefetch={false} aria-current={current === "progress" ? "page" : undefined}>Progress</Link>
      <Link href="/me/vote" prefetch={false} aria-current={current === "vote" ? "page" : undefined}>Game night<span> vote</span></Link>
      <Link href="/me/members" prefetch={false} aria-current={current === "members" ? "page" : undefined}>Members</Link>
      <Link href="/me/requests" prefetch={false} aria-current={current === "requests" ? "page" : undefined}>Requests</Link>
      {/* The invite opens the server itself for people who are already in it. */}
      <a href="/join" target="_blank" rel="noopener"><span>Open </span>Discord</a>
    </nav>
  );
}

const REFUSALS: Record<string, [title: string, text: string]> = {
  not_a_member: ["You are not in GamerHQ yet", "Join our Discord with this account. Then this page is ready for you."],
  rules_first: ["Accept the server rules first", "Open GamerHQ in Discord and accept the rules. Then reload this page."],
  timed_out: ["You are timed out on the server", "You can use this page again when the timeout ends."],
  gone: ["This card is not available", "The member hid the card or left the server."],
  unavailable: ["This page is not available right now", "Nothing is lost. Try again in a few minutes, or use our Discord."],
};

export function MemberRefusal({ code }: { code: string }) {
  const [title, text] = REFUSALS[code] ?? REFUSALS.unavailable;
  return (
    <>
      <h1>{title}</h1>
      <p>{text}</p>
      {code === "not_a_member" && <a className="cta after" href="/join">Join us on Discord</a>}
    </>
  );
}

export function SignOut() {
  return <form action="/api/auth/logout" method="post"><button className="signout">Sign out</button></form>;
}
