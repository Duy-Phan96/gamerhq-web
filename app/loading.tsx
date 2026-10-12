export default function LoadingPage() {
  return (
    <section className="section" aria-live="polite" aria-busy="true">
      <div className="card">
        <div className="eyebrow">Loading</div>
        <h1>Preparing your GamerHQ dashboard</h1>
        <p className="muted">
          Checking your Discord session and current Host state.
        </p>
      </div>
    </section>
  );
}
