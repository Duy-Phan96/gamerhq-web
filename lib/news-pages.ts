/** Every announcement on the news page has a page of its own. The ID of the bot survives an edit, so it is the address. */
import { parseNewsText, type Inline } from "./news-text.ts";
import type { News } from "./public-data.ts";

const hasPage = ({ id }: News) => /^[a-z0-9][\w.-]{0,99}$/i.test(id);

export const newsHref = (news: News) => (hasPage(news) ? `/news/${news.id}` : `/news#${encodeURIComponent(news.id)}`);
export const newsWithPage = (news: News[]) => news.filter(hasPage);
export const newsDay = (at: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", day: "numeric", month: "long", year: "numeric" }).format(Date.parse(at));

const words = (parts: Inline[]): string => parts.map((part) => ("parts" in part ? words(part.parts) : part.text)).join("");

/** The first sentences without Markdown, for search engines and previews of a link. */
export function newsSummary(text: string, most = 155): string {
  const plain = parseNewsText(text).flatMap((block) => (block.kind === "heading" ? [] : block.lines.map(words))).join(" ").replace(/\s+/g, " ").trim();
  return plain.length > most ? `${plain.slice(0, most).replace(/\s+\S*$/, "")} …` : plain;
}
