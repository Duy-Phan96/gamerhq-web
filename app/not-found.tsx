import Link from "next/link";
import { SiteShell } from "../components/site-shell";

export const metadata = { title: "Page not found" };

export default function NotFoundPage() {
  return (
    <SiteShell>
      <section className="notice">
        <h1>This page does not exist</h1>
        <p>The link may be outdated. Everything about GamerHQ is on the home page.</p>
        <Link className="cta" href="/">Go to the home page</Link>
      </section>
    </SiteShell>
  );
}
