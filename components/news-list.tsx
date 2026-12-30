import Link from "next/link";
import type { News } from "../lib/public-data";
import { newsHref } from "../lib/news-pages";
import { LocalTime } from "./local-time";

/** The newest announcements with their date, on the home page and the start page of a member. */
export function NewsList({ news, most }: { news: News[]; most: number }) {
  return (
    <ul className="fresh">
      {news.slice(0, most).map((item) => (
        <li key={item.id}><LocalTime at={item.publishedAt} format="day" /><Link href={newsHref(item)}>{item.title}</Link></li>
      ))}
    </ul>
  );
}
