import { cookies } from "next/headers";
import type { ReactNode } from "react";
import { SiteShell } from "../../components/site-shell";
import { parseTheme, THEME_COLORS, THEME_COOKIE } from "../../lib/theme";

export async function generateViewport() {
  return { themeColor: THEME_COLORS[parseTheme((await cookies()).get(THEME_COOKIE)?.value)] };
}

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
