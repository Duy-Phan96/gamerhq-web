/** Server-only: opens our own pages, so that the first visitor after a release or a quiet hour does not wait for the bot and the covers. */
const PAGES = ["/", "/games"];
/** Shorter than the time after which the news of the footer are asked for again (lib/public-data.ts). */
const EVERY_MS = 4 * 60_000;
const RETRY_MS = 5_000;
const TIMEOUT_MS = 20_000;
const AT_A_TIME = 4;

export const coversIn = (html: string) => [...new Set(html.match(/\/covers\/(?:small|big)\/[a-z0-9]+/g) ?? [])];

/** Opens the pages and, if asked, every cover on them. Throws when a page does not answer. */
export async function warmUp(origin: string, covers: boolean, load: typeof fetch = fetch) {
  const open = async (path: string) => {
    const answer = await load(origin + path, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(TIMEOUT_MS) });
    const body = await answer.text();
    if (!answer.ok) throw new Error(`${path} answered ${answer.status}`);
    return body;
  };
  const waiting = coversIn((await Promise.all(PAGES.map(open))).join());
  if (!covers) return;
  await Promise.all(Array.from({ length: AT_A_TIME }, async () => {
    // A cover that fails is fetched again for the first visitor who needs it.
    for (let path = waiting.shift(); path; path = waiting.shift()) await open(path).catch(() => {});
  }));
}

/** Runs as long as the server. It never keeps the server from stopping and never fails it. */
export function keepWarm(origin: string, run = warmUp, wait: (next: () => void, ms: number) => void = (next, ms) => { setTimeout(next, ms).unref(); }) {
  let covers = true;
  const round = async () => {
    const done = await run(origin, covers).then(() => true, () => false);
    if (done) covers = false;
    wait(round, done || !covers ? EVERY_MS : RETRY_MS);
  };
  wait(round, 1_000);
}
