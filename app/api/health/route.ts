export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    {
      status: "ok",
      service: "gamerhq-web",
      version: process.env.GAMERHQ_WEB_VERSION?.trim() || "unversioned",
    },
    {
      status: 200,
      headers: {
        "cache-control": "no-store",
      },
    },
  );
}
