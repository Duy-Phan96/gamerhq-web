import "./globals.css";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata = {
  title: "GamerHQ",
  description: "GamerHQ Skill Platform prototype",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <aside className="sidebar">
            <div className="brand">GamerHQ</div>
            <nav className="nav">
              <Link href="/dashboard">Overview</Link>
              <Link href="/servers">My Servers</Link>
              <Link href="/servers/gamerhq/skills/marketplace">Marketplace</Link>
              <Link href="/account">Account</Link>
              <Link href="/developer">Developer</Link>
            </nav>
          </aside>
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
