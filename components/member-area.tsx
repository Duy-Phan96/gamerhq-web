import Link from "next/link";

export function SignIn({ message }: { message?: string }) {
  return (
    <section className="page">
      <h1>Your GamerHQ</h1>
      {message && <p className="notice" role="status">{message}</p>}
      <p>Sign in with Discord to see your level, rank, XP and achievements. Only you can see this page.</p>
      {/* A plain link: this leaves the site for Discord. */}
      <a className="cta after" href="/api/auth/discord/start">Sign in with Discord</a>
      <p className="zone">We ask Discord only who you are. Your sign-in stays in an encrypted cookie in your browser.</p>
    </section>
  );
}

export function MemberTabs({ current }: { current: "profile" | "progress" }) {
  return (
    <nav className="tabs" aria-label="Your GamerHQ">
      <Link href="/me/profile" prefetch={false} aria-current={current === "profile" ? "page" : undefined}>Profile</Link>
      <Link href="/me" prefetch={false} aria-current={current === "progress" ? "page" : undefined}>Progress</Link>
    </nav>
  );
}
