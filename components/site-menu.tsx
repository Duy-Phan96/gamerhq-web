"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./icon";

/** One row on wide screens, a menu behind a button on small ones. */
export function SiteMenu({ links }: { links: readonly (readonly [label: string, href: string])[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const outside = (event: Event) => { if (!menu.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);
  return (
    <div className="menu" ref={menu}>
      <button ref={button} type="button" aria-expanded={open} aria-controls="site-menu" aria-label="Menu" onClick={() => setOpen(!open)}><Icon name="menu" /></button>
      <nav id="site-menu" aria-label="Main" data-open={open || undefined}>
        {links.map(([label, href]) => (
          // Pages of the member area are personal, so they are never loaded ahead.
          <Link key={href} href={href} aria-current={path === href || path.startsWith(`${href}/`) ? "page" : undefined} prefetch={href.startsWith("/me") ? false : undefined} onClick={() => setOpen(false)}>{label}</Link>
        ))}
      </nav>
    </div>
  );
}
