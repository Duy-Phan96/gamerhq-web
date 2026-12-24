/** The Markdown of an announcement as plain pieces, so the page never handles HTML from outside. */
export type Inline = { kind: "text"; text: string } | { kind: "code"; text: string } | { kind: "bold"; parts: Inline[] } | { kind: "italic"; parts: Inline[] } | { kind: "link"; text: string; href: string };
export type Block = { kind: "heading"; parts: Inline[] } | { kind: "paragraph" | "list"; lines: Inline[][] };

const MARKS = /\\([*_`#[\]~|>-])|\*\*(.+?)\*\*|__(.+?)__|`([^`]+)`|\[([^\]]+)\]\(<?([^\s)>]+)>?\)|<?(https:\/\/[^\s<>]+)>?|\*(?!\s)([^*]+?)\*/g;
const plain = (text: string): Inline[] => (text ? [{ kind: "text", text }] : []);
const isSafe = (href: string) => URL.canParse(href) && new URL(href).protocol === "https:";

export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  let end = 0;
  for (const match of text.matchAll(MARKS)) {
    const [whole, escaped, bold, underlined, code, label, target, bare, italic] = match;
    parts.push(...plain(text.slice(end, match.index)));
    end = match.index + whole.length;
    if (escaped) parts.push({ kind: "text", text: escaped });
    else if (bold ?? underlined) parts.push({ kind: "bold", parts: parseInline(bold ?? underlined) });
    else if (code) parts.push({ kind: "code", text: code });
    else if (label) parts.push(...(isSafe(target) ? [{ kind: "link" as const, text: label, href: target }] : plain(label)));
    else if (bare) {
      const href = bare.replace(/[.,;:!?)]+$/, "");
      parts.push({ kind: "link", text: href.replace(/^https:\/\/(www\.)?|\/$/g, ""), href }, ...plain(bare.slice(href.length)));
    } else parts.push({ kind: "italic", parts: parseInline(italic) });
  }
  return [...parts, ...plain(text.slice(end))];
}

export function parseNewsText(markdown: string): Block[] {
  const blocks: Block[] = [];
  let open: "paragraph" | "list" | null = null;
  // An old announcement still holds {channel-name}, the bot's placeholder for a channel.
  for (const raw of markdown.replace(/\{([a-z0-9]+(?:-[a-z0-9]+)*)\}/g, "#$1").split("\n")) {
    const line = raw.replace(/^>\s?/, "").trim();
    if (!line) { open = null; continue; }
    const heading = line.match(/^#{1,3}\s+(.+)/)?.[1];
    if (heading) {
      blocks.push({ kind: "heading", parts: parseInline(heading) });
      open = null;
      continue;
    }
    const item = line.match(/^[-*•]\s+(.+)/)?.[1];
    const kind = item ? "list" : "paragraph";
    if (open !== kind) blocks.push({ kind, lines: [] });
    open = kind;
    (blocks.at(-1) as { lines: Inline[][] }).lines.push(parseInline(item ?? line));
  }
  return blocks;
}
