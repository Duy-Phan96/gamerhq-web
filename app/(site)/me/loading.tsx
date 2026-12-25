"use client";

import { usePathname } from "next/navigation";
import { MemberTabs, TABS } from "../../../components/member-tabs";
import { Waiting } from "../../../components/skeleton";

/** Shown at once after a click, while the bot answers. */
export default function Loading() {
  const path = usePathname();
  const tab = TABS.findLast(([, , href]) => path === href || (href !== "/me" && path.startsWith(`${href}/`)));
  return (
    <section className="page">
      <MemberTabs current={tab?.[0]} />
      {tab && <h1>{tab[1]}</h1>}
      <p className="unseen" role="status">Loading…</p>
      <div className="dash"><Waiting blocks={4} /></div>
    </section>
  );
}
