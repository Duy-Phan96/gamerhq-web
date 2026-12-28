export type Theme = "light" | "dark";
export const THEME_COOKIE = "gamerhq_theme";
/** Colour of the browser's own bars around the page, `--surface` in components/site.css. */
export const THEME_COLORS: Record<Theme, string> = { light: "#f9f9fe", dark: "#121317" };

/** Dark for everyone who has not chosen light, whatever the device is set to (owner 2026-12-25). */
export function parseTheme(value: string | undefined): Theme {
  return value === "light" ? "light" : "dark";
}
