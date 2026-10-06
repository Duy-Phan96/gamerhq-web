import Link from "next/link";

export default function LoginPage() {
  return (
    <section className="hero">
      <div className="eyebrow">Authentication prototype</div>
      <h1>Sign in with Discord</h1>
      <p className="muted">
        OAuth is intentionally mocked in this first slice. The next backend slice
        will exchange Discord OAuth securely on the server and derive manageable guilds.
      </p>
      <Link className="button primary" href="/dashboard">Mock Discord sign-in</Link>
    </section>
  );
}
