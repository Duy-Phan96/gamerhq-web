import Link from "next/link";
import type { KindPage } from "../lib/kind-pages";

/** Links to the pages per kind of game. */
export function KindLinks({ title, pages }: { title: string; pages: KindPage[] }) {
  if (!pages.length) return null;
  return (
    <nav className="kind-links" aria-label={title}>
      <h2>{title}</h2>
      <ul>{pages.map(({ slug, plural }) => <li key={slug}><Link href={`/games/kind/${slug}`} prefetch={false}>{plural[0].toUpperCase() + plural.slice(1)}</Link></li>)}</ul>
    </nav>
  );
}
