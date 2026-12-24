"use client";

import { useState, useSyncExternalStore } from "react";
import { THEME_COOKIE, type Theme } from "../lib/theme";
import { Icon } from "./icon";

const DARK = "(prefers-color-scheme: dark)";
const YEAR = 31_536_000;
const watchDevice = (changed: () => void) => {
  const device = window.matchMedia(DARK);
  device.addEventListener("change", changed);
  return () => device.removeEventListener("change", changed);
};

/** Light or dark for this browser. Without a choice the device decides. */
export function NightMode({ initial }: { initial?: Theme }) {
  const [choice, setChoice] = useState(initial);
  const deviceDark = useSyncExternalStore(watchDevice, () => window.matchMedia(DARK).matches, () => false);
  const dark = choice ? choice === "dark" : deviceDark;
  function change(button: HTMLElement) {
    const next: Theme = dark ? "light" : "dark";
    setChoice(next);
    // The server sets the same attribute from the cookie on the next page load.
    button.closest<HTMLElement>(".site")!.dataset.theme = next;
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=${YEAR}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  }
  return (
    <button type="button" className="night" aria-label="Night mode" title="Night mode" aria-pressed={dark} onClick={(event) => change(event.currentTarget)}>
      <Icon name="night" /><Icon name="day" />
    </button>
  );
}
