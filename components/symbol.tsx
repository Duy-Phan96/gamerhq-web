import type { ReactNode } from "react";
import type { SymbolName } from "../lib/achievement-pictures";

// The colours of the achievement badges: white, and window yellow for one detail, on night blue.
const WHITE = "#ffffff", LIGHT = "#f7c544", NIGHT = "#1a315a";

/** Drawn on 96 × 96. */
const SYMBOLS: Record<SymbolName, ReactNode> = {
  voice: (
    <>
      <rect x="35" y="14" width="26" height="42" rx="13" fill={WHITE}/>
      <path d="M26 44v3a22 22 0 0 0 44 0v-3M48 69v12M36 82h24" fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={WHITE} strokeWidth="6"/>
      <path d="M17 26a26 26 0 0 0 0 20M79 26a26 26 0 0 1 0 20" fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={LIGHT} strokeWidth="5.5"/>
    </>
  ),
  events: (
    <>
      <path d="M24 22H72a9 9 0 0 1 9 9v7H15v-7a9 9 0 0 1 9-9ZM15 43H81V72a9 9 0 0 1-9 9H24a9 9 0 0 1-9-9Z" fill={WHITE}/>
      <path d="M32 14v12M64 14v12" fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={WHITE} strokeWidth="7"/>
      <rect x="50" y="52" width="20" height="20" rx="5" fill={LIGHT}/>
      <path d="M28 55h10M28 68h10" fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={NIGHT} strokeWidth="5"/>
    </>
  ),
  dailies: (
    <>
      <rect x="18" y="14" width="60" height="70" rx="10" fill={WHITE}/>
      <rect x="28" y="26" width="14" height="14" rx="4" fill={LIGHT}/>
      <rect x="28" y="47" width="14" height="14" rx="4" fill={LIGHT}/>
      <rect x="29.5" y="67.5" width="11" height="8" rx="3" fill="none" stroke={NIGHT} strokeWidth="3"/>
      <path d="M50 33h18M50 54h18M50 71h12" fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={NIGHT} strokeWidth="5"/>
    </>
  ),
  chat: (
    <>
      <path d="M58 40h16a9 9 0 0 1 9 9V63a9 9 0 0 1-9 9h-1v11L61 72H46a9 9 0 0 1-9-7H51a14 14 0 0 0 14-14V40Z" fill={LIGHT}/>
      <path d="M22 16H50a9 9 0 0 1 9 9V50a9 9 0 0 1-9 9H36L23 71V59H22a9 9 0 0 1-9-9V25a9 9 0 0 1 9-9Z" fill={WHITE}/>
      <circle cx="25" cy="38" r="4" fill={NIGHT}/>
      <circle cx="36" cy="38" r="4" fill={NIGHT}/>
      <circle cx="47" cy="38" r="4" fill={NIGHT}/>
    </>
  ),
  thanks: (
    <>
      <rect x="13" y="22" width="70" height="54" rx="10" fill={WHITE}/>
      <path d="M17 29L48 54 79 29" fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={NIGHT} strokeWidth="5"/>
      <path d="M48 80L32.5 64.5a10.5 10.5 0 0 1 15.5-14 10.5 10.5 0 0 1 15.5 14Z" fill={LIGHT} stroke={NIGHT} strokeWidth="5" strokeLinejoin="round"/>
    </>
  ),
  trophy: (
    <>
      <path d="M30 24H15c0 17 6 26 19 27M66 24H81c0 17-6 26-19 27" fill="none" strokeLinecap="round" strokeLinejoin="round" stroke={WHITE} strokeWidth="6"/>
      <path d="M28 14H68V40a20 20 0 0 1-40 0Z" fill={WHITE}/>
      <path d="M44 58h8v12h-8Z" fill={WHITE}/>
      <rect x="31" y="70" width="34" height="11" rx="4" fill={WHITE}/>
      <path d="M48 22l4.2 8.4 9.3 1.4-6.7 6.6 1.6 9.3-8.4-4.4-8.4 4.4 1.6-9.3-6.7-6.6 9.3-1.4Z" fill={LIGHT}/>
    </>
  ),
};

/** A symbol for voice, events, chat and so on. Decoration next to its text, so screen readers skip it. */
export function Symbol({ name }: { name: SymbolName }) {
  return <svg className="art" viewBox="0 0 96 96" aria-hidden="true">{SYMBOLS[name]}</svg>;
}
