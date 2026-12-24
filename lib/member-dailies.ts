import { plainLabel } from "./member-progress.ts";

/** Shared by server and browser: a member's Dailies and XP awards. */
export type Daily = { key: string; label: string; value: number; goal: number; unit: string; done: boolean; xp: number };
export type Dailies = { resetAt: string; tasks: Daily[]; bonus: { xp: number; done: boolean } | null };
export type XpHistory = { page: number; more: boolean; entries: { at: string; source: string; xp: number }[] };

const count = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) >= 0;
const isDate = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value));
/** The bot takes page numbers of up to five digits. */
export const pageNumber = (value: unknown) => (typeof value === "string" && /^\d{1,5}$/.test(value) ? Number(value) : 0);

/** Null while the Dailies are off or the answer is unusable: the page then leaves them out. */
export function parseDailies(body: unknown): Dailies | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (!Array.isArray(data?.tasks) || !isDate(data.resetAt)) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const tasks = data.tasks.filter((item: any) => typeof item?.key === "string" && typeof item.label === "string"
    && count(item.value) && count(item.goal) && item.goal > 0 && count(item.xp) && typeof item.done === "boolean")
    .map(({ key, label, value, goal, unit, done, xp }: Daily): Daily => ({ key, label, value, goal, done, xp, unit: typeof unit === "string" ? unit : "" }));
  if (!tasks.length) return null;
  const { bonus } = data;
  return { resetAt: data.resetAt, tasks, bonus: count(bonus?.xp) && typeof bonus.done === "boolean" ? { xp: bonus.xp, done: bonus.done } : null };
}

export function parseHistory(body: unknown): XpHistory | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
  const data = body as any;
  if (!count(data?.page) || !Array.isArray(data.entries)) return null;
  return {
    page: data.page, more: data.more === true,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- checked field by field
    entries: data.entries.filter((item: any) => isDate(item?.at) && typeof item.source === "string" && count(item.xp))
      .map(({ at, source, xp }: XpHistory["entries"][number]) => ({ at, source: plainLabel(source), xp })),
  };
}
