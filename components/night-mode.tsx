"use client";

import { useState } from "react";
import { THEME_COLORS, THEME_COOKIE, type Theme } from "../lib/theme";
import { Icon } from "./icon";

const YEAR = 31_536_000;

/** Light or dark for this browser. */
export function NightMode({ initial }: { initial: Theme }) {
  const [theme, setTheme] = useState(initial);
  function change(button: HTMLElement) {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    // The server sets the same from the cookie on the next page load.
    button.closest<HTMLElement>(".site")!.dataset.theme = next;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLORS[next]);
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=${YEAR}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  }
  return (
    <button type="button" className="night" aria-label="Night mode" title="Night mode" aria-pressed={theme === "dark"} onClick={(event) => change(event.currentTarget)}>
      <Icon name="night" /><Icon name="day" />
    </button>
  );
}
