import "./site.css";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

const links = [
  ["Play", "/#play"],
  ["Ranks", "/#ranks"],
  ["Events", "/calendar"],
  ["Games", "/games"],
  ["Streamers", "/#streamers"],
  ["FAQ", "/#faq"],
] as const;

export function SiteShell({ children }: { children: ReactNode }) {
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
        </nav>
        <a className="cta small" href="/join">Join Discord</a>
      </header>
      <main id="content">{children}</main>
      <footer className="foot">
        <p><strong>GamerHQ</strong> Find games. Find mates. Play together.</p>
        <p>GamerHQ is a community on Discord and is not affiliated with Discord Inc. Game names belong to their owners.</p>
      </footer>
    </div>
  );
}
