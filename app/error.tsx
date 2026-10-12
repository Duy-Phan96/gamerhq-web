"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="section" aria-labelledby="page-error-title">
      <div className="card" role="alert">
        <div className="eyebrow">Temporary problem</div>
        <h1 id="page-error-title">This page could not be loaded</h1>
        <p className="muted">
          GamerHQ could not complete the request. Your server and Skill data were
          not changed.
        </p>
        <div className="actions">
          <button className="button primary" type="button" onClick={reset}>
            Try again
          </button>
          <Link className="button" href="/dashboard">
            Return to dashboard
          </Link>
        </div>
      </div>
    </section>
  );
}
