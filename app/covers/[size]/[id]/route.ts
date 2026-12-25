import { getCover } from "../../../../lib/cover-store";

export const dynamic = "force-dynamic";

/** Browsers draw it despite the error code, so no broken-picture sign covers our own drawing. */
const EMPTY = '<svg xmlns="http://www.w3.org/2000/svg" width="3" height="4"/>';

export async function GET(_request: Request, { params }: { params: Promise<{ size: string; id: string }> }) {
  const { size, id } = await params;
  const cover = await getCover(size, id).catch(() => undefined);
  if (cover === null) return new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
  if (!cover) return new Response(EMPTY, { status: 502, headers: { "content-type": "image/svg+xml", "cache-control": "no-store" } });
  return new Response(cover.body, {
    headers: { "content-type": cover.type, "content-length": String(cover.body.byteLength), "cache-control": "public, max-age=604800" },
  });
}
