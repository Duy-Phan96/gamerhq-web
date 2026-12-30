import Link from "next/link";

export default function NewsGone() {
  return (
    <section className="page">
      <h1>This news is no longer here</h1>
      <p>We only keep the latest announcements on the website.</p>
      <div className="buttons">
        <Link className="cta" href="/news">See all news</Link>
        <a className="ghost" href="/join">Join us on Discord</a>
      </div>
    </section>
  );
}
