"use client";

import { useEffect } from "react";

/**
 * Brings the entry of the address (#achievement-…) into view and marks it. The browser cannot do that here: the list
 * arrives after the page, when the browser has already looked for the entry.
 */
export function GoToEntry() {
  useEffect(() => {
    let entry: HTMLElement | null = null;
    const go = () => {
      entry?.classList.remove("here");
      entry = location.hash.startsWith("#achievement-") ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      entry?.classList.add("here");
      entry?.scrollIntoView({ block: "center" });
    };
    go();
    addEventListener("hashchange", go);
    return () => removeEventListener("hashchange", go);
  }, []);
  return null;
}
