"use client";

import { useEffect } from "react";

/**
 * Shows the list item that the address names (`#voice-legend`) and frames it. CSS `:target` alone
 * is not enough: it does not follow a click on a link inside the website.
 */
export function LinkedItem() {
  useEffect(() => {
    const show = () => {
      document.querySelector("[data-linked]")?.removeAttribute("data-linked");
      const item = location.hash && document.getElementById(location.hash.slice(1));
      if (!item || item.tagName !== "LI") return;
      item.setAttribute("data-linked", "");
      item.scrollIntoView({ block: "center" });
    };
    show();
    addEventListener("hashchange", show);
    return () => removeEventListener("hashchange", show);
  }, []);
  return null;
}
