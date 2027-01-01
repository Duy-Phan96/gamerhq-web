import Link from "next/link";

/** The layout of this group already draws the header and the footer. */
export default function NotFound() {
  return (
    <section className="notice">
      <h1>This page does not exist</h1>
      <p>The link may be outdated. Everything about GamerHQ is on the home page.</p>
      <Link className="cta" href="/">Go to the home page</Link>
    </section>
  );
}
