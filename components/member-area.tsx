import Link from "next/link";
import { memberEditEnabled } from "../lib/public-site";
import { Icon } from "./icon";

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

type Tab = "home" | "profile" | "games" | "events" | "vote" | "requests" | "members" | "progress";
const TABS: readonly (readonly [tab: Tab, label: string, href: string])[] = [
  ["home", "Home", "/me"],
  ["events", "Events", "/me/events"],
  ["games", "Games", "/me/games"],
  ["members", "Members", "/me/members"],
  ["vote", "Game night vote", "/me/vote"],
  ["progress", "Progress", "/me/progress"],
  ["profile", "Profile", "/me/profile"],
  ["requests", "Requests", "/me/requests"],
];
/** A phone shows this many pages in its bottom bar, the others behind "More". */
const IN_BAR = 4;

export function MemberTabs({ current }: { current: Tab }) {
  const link = ([tab, label, href]: (typeof TABS)[number], extra = false) => (
    <Link key={tab} href={href} prefetch={false} className={extra ? "extra" : undefined} aria-current={current === tab ? "page" : undefined}>
      <Icon name={tab} />{label}
    </Link>
  );
  // The invite opens the server itself for people who are already in it.
  const discord = (extra = false) => (
    <a className={extra ? "extra" : undefined} href="/join" target="_blank" rel="noopener"><Icon name="discord" />Open Discord</a>
  );
  const more = TABS.slice(IN_BAR);
  return (
    <div className="rail">
      <nav className="tabs" aria-label="Your GamerHQ">
        {TABS.slice(0, IN_BAR).map((tab) => link(tab))}
        {more.map((tab) => link(tab, true))}
        {discord(true)}
        <button type="button" popoverTarget="member-more" className={more.some(([tab]) => tab === current) ? "current" : undefined}><Icon name="more" />More</button>
      </nav>
      <nav className="sheet" id="member-more" popover="auto" aria-label="More pages">
        {more.map((tab) => link(tab))}
        {discord()}
      </nav>
    </div>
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
