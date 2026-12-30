/** The box with our next public events that streamers put on their own website. One finished page without the look of the website. */
import { createHash } from "node:crypto";
import { onePerTitle } from "./event-days.ts";
import { eventHref, SERVER_ZONE, withPages } from "./event-pages.ts";
import { buildWebSecurityHeaders, type WebResponseHeader } from "./http-security.ts";
import type { PublicEvent } from "./public-data.ts";
import type { Theme } from "./theme.ts";

export const BOX_PATH = "/event-box/embed";
export const BOX_HEIGHT = 440;
const MOST = 3;

/** The lines a streamer copies. No script, and the address of their page stays with them. */
export const boxCode = (theme: Theme) =>
  `<iframe src="https://gamerhq.app${BOX_PATH}${theme === "light" ? "?theme=light" : ""}" title="Next events at GamerHQ" width="100%" height="${BOX_HEIGHT}" style="border:0;border-radius:16px;max-width:480px" loading="lazy" referrerpolicy="no-referrer"></iframe>`;

const escape = (text: string) => text.replace(/[&<>"']/g, (sign) => `&#${sign.charCodeAt(0)};`);

const FORMAT = { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" } as const;
const berlin = new Intl.DateTimeFormat("en-GB", { ...FORMAT, timeZone: SERVER_ZONE });

// The server writes Berlin time; this turns it into the time of the visitor. Its hash below is the only script the box may run.
const SCRIPT = `for(const t of document.querySelectorAll("time"))t.textContent=new Intl.DateTimeFormat("en-GB",${JSON.stringify(FORMAT)}).format(new Date(t.dateTime));document.querySelector("small")?.replaceChildren("Times in your time zone")`;

const COLORS: Record<Theme, string> = {
  dark: "--back:#121317;--card:#1e2024;--text:#e2e2e7;--soft:#c3c6d1;--line:#434750;--blue:#a9c7ff;--on-blue:#063061",
  light: "--back:#f9f9fe;--card:#eeedf3;--text:#1a1c1f;--soft:#434750;--line:#c3c6d1;--blue:#2a4b7d;--on-blue:#ffffff",
};

const STYLE = `*{box-sizing:border-box;margin:0}
html{background:var(--back)}
main{display:flex;flex-direction:column;height:100vh;min-height:220px;padding:16px;overflow:auto;color:var(--text);background:var(--back);border:1px solid var(--line);border-radius:16px;font:15px/1.4 system-ui,sans-serif}
header{display:flex;align-items:center;gap:10px}
h1{font-size:18px;line-height:1.25}
ul{flex:1;display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:8px;margin:12px 0;padding:0;list-style:none}
li a{display:block;padding:10px 14px;color:inherit;background:var(--card);border-radius:12px;text-decoration:none}
li a:hover b{text-decoration:underline}
b,time{display:block}
b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
time,li span,small,p{color:var(--soft);font-size:14px}
li span{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
p{flex:1;margin:16px 0}
.join{display:block;padding:12px;color:var(--on-blue);background:var(--blue);border-radius:99px;font-weight:600;text-align:center;text-decoration:none}
small{display:block;margin-top:8px;text-align:center}
a:focus-visible{outline:3px solid var(--blue);outline-offset:2px}`;

/** Titles, games, times and counts only: the box has no sign-in and shows nothing that the calendar does not show to everyone. */
export function boxPage(events: PublicEvent[] | null, theme: Theme): string {
  // Addresses come from the whole calendar, so that every link leads to the same page as there.
  const next = onePerTitle(withPages(events ?? [])).slice(0, MOST);
  const list = next.map((event) => {
    const taken = event.capacity ? `${event.players} of ${event.capacity} players` : `${event.players} joined`;
    return `<li><a href="${escape(eventHref(event))}" target="_blank" rel="noopener"><time datetime="${escape(event.startsAt)}">${escape(berlin.format(Date.parse(event.startsAt)))}</time><b>${escape(event.title)}</b><span>${[event.game, taken].filter(Boolean).map((part) => escape(part!)).join(" · ")}</span></a></li>`;
  }).join("");
  const empty = events ? "New events are added all the time. Join our Discord to hear about the next one." : "The live calendar is taking a break. You find all dates in our Discord.";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Next events at GamerHQ</title><style>:root{color-scheme:${theme};${COLORS[theme]}}${STYLE}</style></head><body><main><header><img src="/logo-96.png" alt="" width="40" height="40"><h1>Next events at GamerHQ</h1></header>${
    next.length ? `<ul>${list}</ul>` : `<p>${empty}</p>`}<a class="join" href="/join" target="_blank" rel="noopener">Join us on Discord</a>${next.length ? `<small>Times in Berlin time</small>` : ""}</main>${next.length ? `<script>${SCRIPT}</script>` : ""}</body></html>`;
}

const hash = (text: string) => `'sha256-${createHash("sha256").update(text).digest("base64")}'`;

const BOX_POLICY = [
  "default-src 'none'",
  "img-src 'self'",
  "style-src 'unsafe-inline'",
  `script-src ${hash(SCRIPT)}`,
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self' https:",
].join("; ");

/** Only this page may be shown inside other websites. It may load its logo and run its one script, nothing else. */
export function boxHeaders(environment?: string): WebResponseHeader[] {
  return [
    ...buildWebSecurityHeaders(environment).filter(({ key }) => !["X-Frame-Options", "Content-Security-Policy", "Cross-Origin-Opener-Policy", "Cross-Origin-Resource-Policy"].includes(key)),
    { key: "Content-Security-Policy", value: BOX_POLICY },
    { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
  ];
}
