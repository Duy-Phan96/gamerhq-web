import Link from "next/link";

export default function HomePage() {
  return (
    <div className="hero">
      <div className="eyebrow">GamerHQ Skill Platform</div>
      <h1>Build your server from Skills.</h1>
      <p className="muted">
        Sign in with Discord, choose a server, install Skills from the Marketplace
        and configure them from one dashboard.
      </p>
      <div className="actions">
        <Link className="button primary" href="/login">Continue with Discord</Link>
        <Link className="button" href="/dashboard">Open prototype</Link>
      </div>
    </div>
  );
}
