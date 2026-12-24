export type Theme = "light" | "dark";
export const THEME_COOKIE = "gamerhq_theme";

/** undefined means the visitor made no choice, so the device decides. */
export function parseTheme(value: string | undefined): Theme | undefined {
  return value === "light" || value === "dark" ? value : undefined;
}
