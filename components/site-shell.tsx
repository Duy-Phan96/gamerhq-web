import "./site.css";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { getDiscoveries } from "../lib/achievement-discoveries";
import { readOperator } from "../lib/legal";
import { getNews } from "../lib/public-data";
import { memberLoginEnabled } from "../lib/public-site";
import { parseTheme, THEME_COOKIE } from "../lib/theme";
import { Logo } from "./logo";
import { NightMode } from "./night-mode";
import { SiteMenu } from "./site-menu";

const links = [
  ["Events", "/calendar"],
  ["Games", "/games"],
  ["Leaderboard", "/leaderboard"],
  ["Streamers", "/streamers"],
  ["Vote", "/vote"],
] as const;

/** Only while there are news. Loads on its own, so no page waits for the bot because of a link. */
async function NewsLink() {
  return (await getNews())?.length ? <Link href="/news" prefetch={false}>News</Link> : null;
}

/** Only while the bot returns the list. */
async function AchievementsLink() {
  return (await getDiscoveries()) ? <Link href="/achievements" prefetch={false}>Hidden achievements</Link> : null;
}

export async function SiteShell({ children }: { children: ReactNode }) {
  await connection(); // the switch is read at runtime, not at build time
  const memberLogin = memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED);
  const theme = parseTheme((await cookies()).get(THEME_COOKIE)?.value);
  return (
    <div className="site" data-theme={theme}>
      <a className="skip" href="#content">Skip to content</a>
      <header className="top">
        <Link className="logo" href="/">
          <Logo />
        </Link>
        <SiteMenu links={memberLogin ? [...links, ["My GamerHQ", "/me"]] : links} />
        <NightMode initial={theme} />
        <a className="cta small" href="/join">Join<span> Discord</span></a>
      </header>
      <main id="content">{children}</main>
      <footer className="foot">
        <p><strong>GamerHQ</strong> Find games. Find mates. Play together.</p>
        <p>GamerHQ is a community on Discord and is not affiliated with Discord Inc. Game names belong to their owners.</p>
        <p className="legal-links">
          <Link href="/#play">How it works</Link>
          <Link href="/#ranks">Ranks</Link>
          <Link href="/#faq">FAQ</Link>
          <Suspense fallback={null}><NewsLink /></Suspense>
          <Suspense fallback={null}><AchievementsLink /></Suspense>
          <Link href="/team" prefetch={false}>Join the team</Link>
          <Link href="/vote" prefetch={false}>Vote for GamerHQ</Link>
          {readOperator(process.env) && (
            <>
              <Link href="/legal-notice" prefetch={false}>Legal notice (Impressum)</Link>
              <Link href="/privacy" prefetch={false}>Privacy</Link>
            </>
          )}
        </p>
      </footer>
    </div>
  );
}
