import "./globals.css";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata = {
  title: "GamerHQ Web",
  description: "Manage Discord servers and Skills from the GamerHQ dashboard.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="shell">
          <aside className="sidebar">
            <Link className="brand" href="/">GamerHQ</Link>
            <nav className="nav" aria-label="Primary navigation">
              <Link href="/dashboard">Overview</Link>
              <Link href="/servers">My Servers</Link>
            </nav>
            <p className="muted" style={{ fontSize: 12, lineHeight: 1.5, marginTop: 20 }}>
              Choose a server to open its Skills and Marketplace.
            </p>
          </aside>
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
