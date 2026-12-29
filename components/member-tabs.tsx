import Link from "next/link";
import { Icon } from "./icon";

export type Tab = "home" | "profile" | "games" | "events" | "requests" | "notifications" | "members" | "progress";
export const TABS: readonly (readonly [tab: Tab, label: string, href: string])[] = [
  ["home", "Home", "/me"],
  ["events", "Events", "/me/events"],
  ["games", "Games", "/me/games"],
  ["members", "Members", "/me/members"],
  ["progress", "Progress", "/me/progress"],
  ["profile", "Profile", "/me/profile"],
  ["notifications", "Notifications", "/me/notifications"],
  ["requests", "Requests", "/me/requests"],
];
/** A phone shows this many pages in its bottom bar, the others behind "More". */
const IN_BAR = 4;

export function MemberTabs({ current }: { current?: Tab }) {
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
