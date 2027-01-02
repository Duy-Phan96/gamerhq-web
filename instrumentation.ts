import { dashboardEnabled } from "./lib/public-site";

/** Next.js calls this once when the server starts. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NODE_ENV !== "production") return;
  if (dashboardEnabled(process.env.GAMERHQ_DASHBOARD_ENABLED) || !process.env.GAMERHQ_PUBLIC_API_URL?.trim()) return;
  const { keepWarm } = await import("./lib/warm-up");
  keepWarm(`http://127.0.0.1:${process.env.PORT || 3000}`);
}
