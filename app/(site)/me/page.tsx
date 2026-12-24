import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AchievementShelf, DailyWindows } from "../../../components/dashboard";
import { EventList } from "../../../components/event-list";
import { LocalTime } from "../../../components/local-time";
import { MemberRefusal, MemberTabs, SignIn, SignOut } from "../../../components/member-area";
import { EarnedList, Standing, XpSources } from "../../../components/progress-view";
import { VoteBand } from "../../../components/vote-band";
import { getSession } from "../../../lib/auth/session";
import { getCollection, getDailies, getMemberCards, getMemberEvents } from "../../../lib/member-profile";
import { getProgress, type ProgressResult } from "../../../lib/member-progress";
import { getNews } from "../../../lib/public-data";
import { memberEditEnabled, memberLoginEnabled } from "../../../lib/public-site";
import { ranks } from "../../../lib/site-content";

export const metadata = { title: "My GamerHQ", robots: { index: false } };

/** The colour of "Gold III" is the colour of Gold. */
const rankColor = (progress: ProgressResult) =>
  progress.state === "ok" ? ranks.find(({ name }) => name === progress.progress.rank?.split(" ")[0])?.color : undefined;

const NEXT_EVENTS = 4;
const MATES = 6;

function Unavailable() {
  return <p>This part is not available right now. Try again in a few minutes.</p>;
}

/** Events, invitations, players and progress at a glance. Each part can fail on its own. */
async function Home({ token, progress }: { token: string; progress: ProgressResult }) {
  const now = new Date().getTime();
  const [events, members, dailies, collection, news] = await Promise.all([
    getMemberEvents(token), getMemberCards(token), getDailies(token), getCollection(token), getNews(),
  ]);
  // The bot checks the current membership for these pages, for example a timeout.
  if (events.state === "refused" && members.state === "refused" && events.code !== "unavailable") {
    return <MemberRefusal code={events.code} />;
  }
  const own = events.state === "ok" ? events.events.sessions.filter((session) => session.joined).slice(0, NEXT_EVENTS) : [];
  const open = events.state === "ok" ? events.events.sessions.filter((session) => !session.joined).slice(0, NEXT_EVENTS) : [];
  const invitations = events.state === "ok" ? events.events.invitations.length : 0;
  const games = members.state === "ok" ? members.list.games.map((game) => game.name) : [];
  const looking = members.state === "ok"
    ? members.list.cards.filter((card) => card.now && games.includes(card.now.game) && card.id !== members.list.own) : [];
  return (
    <>
      {invitations > 0 && (
        <p className="now"><Link href="/me/events" prefetch={false}>{invitations === 1 ? "You have an invitation to an event" : `You have ${invitations} invitations to events`}</Link></p>
      )}
      <div className="dash">
        <section className="tile rank-now" style={{ "--rank": rankColor(progress) } as CSSProperties}>
          <h2>Your rank</h2>
          {progress.state === "ok" ? <Standing progress={progress.progress} /> : <p>Your progress is not available right now. Your XP is safe.</p>}
          <p><Link className="textlink" href="/me/progress" prefetch={false}>See where your XP comes from</Link></p>
        </section>
        {dailies && <DailyWindows dailies={dailies} />}
        {collection.state === "ok" && <AchievementShelf collection={collection.collection} />}
      </div>
      <div className="stats">
        <section>
          <h2>{own.length ? "Your next events" : "Coming up"}</h2>
          {events.state === "refused" ? <Unavailable />
            : own.length || open.length ? <EventList sessions={own.length ? own : open} now={now} />
              : <p>No events planned right now. Have an idea? <Link className="textlink" href="/me/requests" prefetch={false}>Suggest one</Link></p>}
          <p><Link className="textlink" href="/me/events" prefetch={false}>All events</Link></p>
        </section>
        <section>
          <h2>Looking for players now</h2>
          {members.state === "refused" ? <Unavailable />
            : !games.length ? <p>Pick your games in <Link className="textlink" href="/me/profile" prefetch={false}>your profile</Link> to see who wants to play them.</p>
              : looking.length ? (
                <ul>{looking.slice(0, MATES).map((card) => (
                  <li key={card.id}><Link href={`/me/members/${card.id}`} prefetch={false}>{card.name}</Link><span>{card.now?.game}</span></li>
                ))}</ul>
              ) : <p>Nobody is looking in your games right now. Be the first.</p>}
          <p><Link className="textlink" href="/me/members" prefetch={false}>Find players</Link></p>
        </section>
      </div>
      {news && news.length > 0 && (
        <section className="fresh">
          <h2>News</h2>
          <ul>{news.slice(0, 2).map(({ id, title, publishedAt }) => (
            <li key={id}><LocalTime at={publishedAt} format="day" /><Link href={`/news#${id}`}>{title}</Link></li>
          ))}</ul>
        </section>
      )}
      <VoteBand title="Help more players find us" text="Vote for GamerHQ on the Discord server lists." />
    </>
  );
}

export default async function MePage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await connection();
  if (!memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED)) notFound();
  const session = await getSession();
  if (!session) {
    return <SignIn message={(await searchParams).error ? "The sign-in did not work. Please try again." : undefined} />;
  }
  const token = session.discord.accessToken;
  const result = await getProgress(token);
  if (result.state === "signed-out") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  const name = session.user.globalName ?? session.user.username;
  if (result.state === "not-a-member") {
    return <section className="page"><MemberRefusal code="not_a_member" /><SignOut /></section>;
  }
  if (memberEditEnabled(process.env)) {
    return (
      <section className="page">
        <MemberTabs current="home" />
        <h1>Hi {name}</h1>
        <Home token={token} progress={result} />
        <SignOut />
      </section>
    );
  }
  return (
    <section className="page">
      {result.state === "ok" ? (
        <>
          <h1>{name}</h1>
          <Standing progress={result.progress} />
          <div className="stats"><XpSources progress={result.progress} /><EarnedList progress={result.progress} /></div>
        </>
      ) : (
        <>
          <h1>Your progress is not available right now</h1>
          <p>Your XP is safe. Try again in a few minutes, or open My Progression in our Discord.</p>
        </>
      )}
      <SignOut />
    </section>
  );
}
