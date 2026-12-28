/** Grey blocks in the place of content that is still on its way. */
export function Waiting({ blocks = 1, className = "" }: { blocks?: number; className?: string }) {
  return <>{Array.from({ length: blocks }, (_, index) => <div key={index} className={`waiting ${className}`} aria-hidden="true" />)}</>;
}

export function HomeWaiting() {
  return (
    <>
      <p className="unseen" role="status">Loading…</p>
      <div className="dash"><Waiting blocks={2} /><Waiting className="shelf" /></div>
    </>
  );
}
