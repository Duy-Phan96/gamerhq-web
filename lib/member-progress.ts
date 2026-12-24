/** Server-only: a signed-in member's own progress from the bot. */
export type Progress = {
  level: number;
  totalXp: number;
  levelXp: number;
  levelXpNeeded: number | null;
  rank: string | null;
  nextRank: { name: string; level: number } | null;
  sources: { label: string; xp: number }[];
  achievements: { name: string; times: number }[];
};
export type ProgressResult =
  | { state: "ok"; progress: Progress }
  | { state: "not-a-member" | "signed-out" | "unavailable" };

const count = (value: unknown) => (Number.isSafeInteger(value) && (value as number) >= 0 ? (value as number) : null);
const list = (value: unknown) => (Array.isArray(value) ? value : []);

/** The bot starts its labels with an emoji. The website has its own icons. */
export const plainLabel = (label: string) => label.replace(/^[^\p{L}\p{N}]+/u, "") || label;

export function parseProgress(body: unknown): ProgressResult {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field below
  const data = body as any;
  if (data?.member === false) return { state: "not-a-member" };
  const level = count(data?.level);
  const totalXp = count(data?.totalXp);
  const levelXp = count(data?.levelXp);
  if (data?.member !== true || level === null || totalXp === null || levelXp === null) return { state: "unavailable" };
  const next = data.nextRank;
  return {
    state: "ok",
    progress: {
      level,
      totalXp,
      levelXp,
      levelXpNeeded: count(data.levelXpNeeded) || null,
      rank: typeof data.rank?.name === "string" ? data.rank.name : null,
      nextRank: typeof next?.name === "string" && count(next.level) !== null ? { name: next.name, level: next.level } : null,
      sources: list(data.sources).filter((item) => typeof item?.label === "string" && count(item.xp) !== null)
        .map(({ label, xp }) => ({ label: plainLabel(label), xp })),
      achievements: list(data.achievements).filter((item) => typeof item?.name === "string" && count(item.times) !== null),
    },
  };
}

export async function getProgress(
  accessToken: string,
  settings = { url: process.env.GAMERHQ_PUBLIC_API_URL, secret: process.env.GAMERHQ_PUBLIC_API_SECRET },
  fetchImpl: typeof fetch = fetch,
): Promise<ProgressResult> {
  const url = settings.url?.trim();
  const secret = settings.secret?.trim();
  if (!url || !secret) return { state: "unavailable" };
  try {
    const response = await fetchImpl(new URL("/public/v1/me", url), {
      headers: { Authorization: `Bearer ${secret}`, "X-Discord-Access-Token": accessToken },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8_000),
    });
    if (response.status === 403) return { state: "signed-out" };
    return response.ok ? parseProgress(await response.json()) : { state: "unavailable" };
  } catch {
    return { state: "unavailable" };
  }
}
