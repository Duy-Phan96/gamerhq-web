import { Suspense, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AchievementShelf, DailyWindows } from "../../../components/dashboard";
import { EventList } from "../../../components/event-list";
import { Icon } from "../../../components/icon";
import { MemberRefusal, SignIn, SignOut } from "../../../components/member-area";
import { MemberTabs } from "../../../components/member-tabs";
import { NewsList } from "../../../components/news-list";
import { EarnedList, Standing, XpSources } from "../../../components/progress-view";
import { HomeWaiting, Waiting } from "../../../components/skeleton";
import { VoteBand } from "../../../components/vote-band";
import { getSession } from "../../../lib/auth/session";
import { getCollection, getDailies, getInvite, getMemberCards, getMemberEvents } from "../../../lib/member-profile";
import { getProgress, type ProgressResult } from "../../../lib/member-progress";
import { getNews } from "../../../lib/public-data";
import { memberEditEnabled, memberLoginEnabled } from "../../../lib/public-site";
import { rankOf } from "../../../lib/ranks";

export const metadata = { title: "My GamerHQ", robots: { index: false } };

/** The colour of "Gold III" is the colour of Gold. */
const rankColor = (progress: ProgressResult) =>
  progress.state === "ok" ? rankOf(progress.progress.rank)?.rank.color : undefined;

const NEXT_EVENTS = 4;
const MATES = 6;

function Unavailable() {
  return <p>This part is not available right now. Try again in a few minutes.</p>;
}

type Home = {
  progress: Promise<ProgressResult>;
  members: ReturnType<typeof getMemberCards>;
  events: ReturnType<typeof getMemberEvents>;
  dailies: ReturnType<typeof getDailies>;
  collection: ReturnType<typeof getCollection>;
  news: ReturnType<typeof getNews>;
  invite: ReturnType<typeof getInvite>;
};

/** Asks for everything at once. Each part can be slow or fail on its own. */
const load = (token: string): Home => ({
  progress: getProgress(token), members: getMemberCards(token), events: getMemberEvents(token),
  dailies: getDailies(token), collection: getCollection(token), news: getNews(), invite: getInvite(token),
});

function Frame({ name, children }: { name: string; children: ReactNode }) {
  return (
    <section className="page">
      <MemberTabs current="home" />
      <div className="greeting">
        <h1>Hi {name}</h1>
        {memberEditEnabled(process.env) && <Link className="plain" href="/me/notifications" prefetch={false}><Icon name="notifications" />Notifications</Link>}
      </div>
      {children}
      <SignOut />
    </section>
  );
}

async function Today({ dailies: of }: Pick<Home, "dailies">) {
  const dailies = await of;
  return dailies && <DailyWindows dailies={dailies} />;
}

async function Shelf({ collection: of }: Pick<Home, "collection">) {
  const collection = await of;
  return collection.state === "ok" && <AchievementShelf collection={collection.collection} />;
}

async function Events({ events: of }: Pick<Home, "events">) {
  const events = await of;
  const sessions = events.state === "ok" ? events.events.sessions : [];
  const own = sessions.filter((session) => session.joined).slice(0, NEXT_EVENTS);
  const open = sessions.filter((session) => !session.joined).slice(0, NEXT_EVENTS);
  const invitations = events.state === "ok" ? events.events.invitations.length : 0;
  return (
    <section>
      {invitations > 0 && (
        <p className="now"><Link href="/me/events" prefetch={false}>{invitations === 1 ? "You have an invitation to an event" : `You have ${invitations} invitations to events`}</Link></p>
      )}
      <h2>{own.length ? "Your next events" : "Coming up"}</h2>
      {events.state === "refused" ? <Unavailable />
        : own.length || open.length ? <EventList sessions={own.length ? own : open} now={new Date().getTime()} />
          : <p>No events planned right now. Have an idea? <Link className="textlink" href="/me/requests" prefetch={false}>Suggest one</Link></p>}
      <p><Link className="textlink" href="/me/events" prefetch={false}>All events</Link></p>
    </section>
  );
}

async function InviteFriends({ invite: of }: Pick<Home, "invite">) {
  return (await of).state === "ok" && <p><Link className="textlink" href="/me/invite" prefetch={false}>Invite friends with your own link</Link></p>;
}

function Players({ members, children }: { members: Awaited<Home["members"]>; children: ReactNode }) {
  const games = members.state === "ok" ? members.list.games.map((game) => game.name) : [];
  const looking = members.state === "ok"
    ? members.list.cards.filter((card) => card.now && games.includes(card.now.game) && card.id !== members.list.own) : [];
  return (
    <section>
      <h2>Looking for players now</h2>
      {members.state === "refused" ? <Unavailable />
        : !games.length ? <p><Link className="textlink" href="/me/games" prefetch={false}>Pick your games</Link> to see who wants to play them.</p>
          : looking.length ? (
            <ul>{looking.slice(0, MATES).map((card) => (
              <li key={card.id}><Link href={`/me/members/${card.id}`} prefetch={false}>{card.name}</Link><span>{card.now?.game}</span></li>
            ))}</ul>
          ) : <p>Nobody is looking in your games right now. Be the first.</p>}
      <p><Link className="textlink" href="/me/members" prefetch={false}>Find players</Link></p>
      {children}
    </section>
  );
}

async function News({ news: of }: Pick<Home, "news">) {
  const news = await of;
  return news && news.length > 0 && (
    <section className="own-news">
      <h2>News</h2>
      <NewsList news={news} most={2} />
    </section>
  );
}

/** Waits only for the rank and the check of the membership. The rest appears as soon as it is there. */
async function Home({ name, home }: { name: string; home: Home }) {
  const [progress, members] = await Promise.all([home.progress, home.members]);
  if (progress.state === "signed-out") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  // The bot checks the current membership for the member cards, for example a timeout.
  const refusal = progress.state === "not-a-member" ? "not_a_member"
    : members.state === "refused" && members.code !== "unavailable" ? members.code : null;
  if (refusal) return <section className="page"><MemberRefusal code={refusal} /><SignOut /></section>;
  return (
    <Frame name={name}>
      <div className="dash">
        <section className="tile rank-now" style={{ "--rank": rankColor(progress) } as CSSProperties}>
          <h2>Your rank</h2>
          {progress.state === "ok" ? <Standing progress={progress.progress} /> : <p>Your progress is not available right now. Your XP is safe.</p>}
          <p><Link className="textlink" href="/me/progress" prefetch={false}>See your ranks and where your XP comes from</Link></p>
        </section>
        <Suspense fallback={<Waiting />}><Today dailies={home.dailies} /></Suspense>
        <Suspense fallback={<Waiting className="shelf" />}><Shelf collection={home.collection} /></Suspense>
      </div>
      <div className="stats">
        <Suspense fallback={<Waiting />}><Events events={home.events} /></Suspense>
        <Players members={members}><Suspense><InviteFriends invite={home.invite} /></Suspense></Players>
      </div>
      <Suspense><News news={home.news} /></Suspense>
      <VoteBand title="Help more players find us" text="Vote for GamerHQ on the Discord server lists." />
    </Frame>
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
  const name = session.user.globalName ?? session.user.username;
  if (memberEditEnabled(process.env)) {
    return <Suspense fallback={<Frame name={name}><HomeWaiting /></Frame>}><Home name={name} home={load(token)} /></Suspense>;
  }
  const result = await getProgress(token);
  if (result.state === "signed-out") return <SignIn message="Your sign-in has ended. Please sign in again." />;
  if (result.state === "not-a-member") {
    return <section className="page"><MemberRefusal code="not_a_member" /><SignOut /></section>;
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
