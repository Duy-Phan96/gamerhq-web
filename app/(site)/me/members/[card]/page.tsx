import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { SearchGame } from "../../../../../components/card-browser";
import { MemberRefusal, SignIn, SignOut } from "../../../../../components/member-area";
import { MemberTabs } from "../../../../../components/member-tabs";
import { AchievementNames } from "../../../../../components/progress-view";
import { getSession } from "../../../../../lib/auth/session";
import { getDiscoveries } from "../../../../../lib/achievement-discoveries";
import { ownEntry, publicEntry } from "../../../../../lib/member-achievements";
import type { Card } from "../../../../../lib/member-cards";
import { getMemberCard } from "../../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../../lib/public-site";

export const metadata = { title: "Member card", robots: { index: false } };

const month = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });

function Details({ card, found }: { card: Card; found: Set<string> }) {
  const rows = [
    // The order of the card in Discord.
    ["About me", card.about], ["Games", card.games.join(", ")], ["Platforms", card.platforms.join(", ")],
    ["Interests", card.interests], ["Looking for", card.lookingFor], ["Member since", month.format(new Date(card.since))],
  ].filter(([, value]) => value.trim());
  return (
    <>
      <h1>{card.name}</h1>
      <p className="standing"><strong>{card.rank ?? "No rank yet"}</strong>{card.level !== null && ` Level ${card.level}`}</p>
      {card.now && <p className="now">Looking for players in <SearchGame search={card.now} /> right now</p>}
      <div className="stats">
        <section className="facts">
          <h2>Member card</h2>
          <dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </section>
        <section>
          <h2>Achievements</h2>
          {card.achievements.length ? (
            <AchievementNames achievements={card.achievements} entryOf={(name) => (found.has(name) ? publicEntry(name) : ownEntry(name))} />
          ) : <p>{card.level === null ? "Not available right now." : "None yet."}</p>}
        </section>
      </div>
      <a className="cta after" href={card.url} target="_blank" rel="noopener">Open in Discord</a>
    </>
  );
}

export default async function MemberCardPage({ params }: { params: Promise<{ card: string }> }) {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const [result, hidden] = await Promise.all([getMemberCard((await params).card, session.discord.accessToken), getDiscoveries()]);
  // The own list names a hidden achievement only once the visitor has it; the public one names every one that was found.
  const found = new Set(hidden?.discoveries.map(({ name }) => name));
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  return (
    <section className="page">
      <MemberTabs current="members" />
      <p className="back"><Link className="textlink" href="/me/members" prefetch={false}>All members</Link></p>
      {result.state === "ok" ? <Details card={result.card} found={found} /> : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}
