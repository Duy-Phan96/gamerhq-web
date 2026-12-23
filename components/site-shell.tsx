import "./site.css";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { readOperator } from "../lib/legal";
import { memberEditEnabled, memberLoginEnabled } from "../lib/public-site";

const links = [
  ["Play", "/#play"],
  ["Ranks", "/#ranks"],
  ["Events", "/calendar"],
  ["Games", "/games"],
  ["Leaderboard", "/leaderboard"],
  ["Streamers", "/streamers"],
  ["FAQ", "/#faq"],
] as const;

export async function SiteShell({ children }: { children: ReactNode }) {
  await connection(); // the switch is read at runtime, not at build time
  const memberLogin = memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED);
  return (
    <div className="site">
      <a className="skip" href="#content">Skip to content</a>
      <header className="top">
        <Link className="logo" href="/">
          <Image src="/gamerhq-emblem.webp" alt="" width={44} height={44} unoptimized />
          GamerHQ
        </Link>
        <nav aria-label="Main">
          {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          {memberLogin && (memberEditEnabled(process.env)
            ? <Link href="/me/profile" prefetch={false}>My profile</Link>
            : <Link href="/me" prefetch={false}>My progress</Link>)}
        </nav>
        <a className="cta small" href="/join">Join Discord</a>
      </header>
      <main id="content">{children}</main>
      <footer className="foot">
        <p><strong>GamerHQ</strong> Find games. Find mates. Play together.</p>
        <p>GamerHQ is a community on Discord and is not affiliated with Discord Inc. Game names belong to their owners.</p>
        {readOperator(process.env) && (
          <p className="legal-links">
            <Link href="/legal-notice" prefetch={false}>Legal notice (Impressum)</Link>
            <Link href="/privacy" prefetch={false}>Privacy</Link>
          </p>
        )}
      </footer>
    </div>
  );
}
