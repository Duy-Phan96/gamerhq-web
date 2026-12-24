import Link from "next/link";
import type { News } from "../lib/public-data";
import { LocalTime } from "./local-time";

/** The newest announcements with their date, on the home page and the start page of a member. */
export function NewsList({ news, most }: { news: News[]; most: number }) {
  return (
    <ul className="fresh">
      {news.slice(0, most).map(({ id, title, publishedAt }) => (
        <li key={id}><LocalTime at={publishedAt} format="day" /><Link href={`/news#${id}`}>{title}</Link></li>
      ))}
    </ul>
  );
}
