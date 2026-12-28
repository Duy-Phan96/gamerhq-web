/** Server-only: fetches covers from IGDB, so that visitors load nothing from there. */
import { coverIds } from "./game-covers.ts";

const SIZES = { small: "t_cover_small", big: "t_cover_big" } as const;
const TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BYTES = 300_000;

export type Cover = Readonly<{ body: ArrayBuffer; type: string }>;

/** Fetches a cover once and keeps it until the website restarts. null for anything that is not one of our covers. */
export function coverStore(ids: ReadonlySet<string> = coverIds, load: typeof fetch = fetch) {
  const kept = new Map<string, Promise<Cover>>();
  return async (size: string, id: string): Promise<Cover | null> => {
    if (!Object.hasOwn(SIZES, size) || !ids.has(id)) return null;
    const path = `${SIZES[size as keyof typeof SIZES]}/${id}.jpg`;
    let cover = kept.get(path);
    if (!cover) {
      cover = download(path, load);
      kept.set(path, cover);
      cover.catch(() => kept.delete(path));
    }
    return cover;
  };
}

async function download(path: string, load: typeof fetch): Promise<Cover> {
  const origin = process.env.GAMERHQ_COVERS_URL?.trim() || "https://images.igdb.com/igdb/image/upload";
  const answer = await load(`${origin}/${path}`, { cache: "no-store", redirect: "error", signal: AbortSignal.timeout(5_000) });
  const type = answer.headers.get("content-type")?.split(";")[0] ?? "";
  if (!answer.ok || !TYPES.has(type)) throw new Error(`IGDB answered ${answer.status} ${type}`);
  const body = await answer.arrayBuffer();
  if (!body.byteLength || body.byteLength > MAX_BYTES) throw new Error(`IGDB sent ${body.byteLength} bytes`);
  return { body, type };
}

export const getCover = coverStore();
