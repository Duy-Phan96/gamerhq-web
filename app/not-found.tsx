import Link from "next/link";

export default function NotFoundPage() {
  return (
    <section className="section" aria-labelledby="not-found-title">
      <div className="card">
        <div className="eyebrow">Not found</div>
        <h1 id="not-found-title">This GamerHQ page does not exist</h1>
        <p className="muted">
          The link may be outdated, or the selected server or Skill is no longer
          available to this account.
        </p>
        <div className="actions">
          <Link className="button primary" href="/dashboard">
            Open dashboard
          </Link>
          <Link className="button" href="/servers">
            View my servers
          </Link>
        </div>
      </div>
    </section>
  );
}
