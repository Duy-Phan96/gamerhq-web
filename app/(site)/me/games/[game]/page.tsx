import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { EventList } from "../../../../../components/event-list";
import { MemberRefusal, SignIn, SignOut } from "../../../../../components/member-area";
import { MemberTabs } from "../../../../../components/member-tabs";
import { getSession } from "../../../../../lib/auth/session";
import { nowFirst } from "../../../../../lib/member-cards";
import { getMemberCards, getMemberEvents, getProfile } from "../../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../../lib/public-site";

export const metadata = { title: "Game", robots: { index: false } };

const PLAYERS = 12;
const EVENTS = 5;

export default async function GamePage({ params }: { params: Promise<{ game: string }> }) {
  await connection();
  const now = new Date().getTime();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const token = session.discord.accessToken;
  const id = (await params).game;
  const [profile, events, members] = await Promise.all([getProfile(token), getMemberEvents(token), getMemberCards(token)]);
  if (profile.state === "refused" && profile.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  const game = profile.state === "ok" ? profile.profile.games.find((item) => item.id === id) : undefined;
  if (profile.state === "ok" && !game) notFound();
  const sessions = events.state === "ok" ? events.events.sessions.filter((item) => item.game === game?.name) : [];
  const players = members.state === "ok" && game
    ? nowFirst(members.list.cards.filter((card) => card.games.includes(game.name))) : [];
  return (
    <section className="page">
      <MemberTabs current="games" />
      <p className="back"><Link className="textlink" href="/me/games" prefetch={false}>All games</Link></p>
      {profile.state === "refused" ? <MemberRefusal code={profile.code} /> : game && (
        <>
          <h1>{game.name}</h1>
          <p>{game.selected ? "This is one of your games." : "You have not picked this game yet."}
            {" "}<Link className="textlink" href="/me/games" prefetch={false}>Change your games</Link></p>
          {game.url && <a className="cta after" href={game.url} target="_blank" rel="noopener">Open the channel in Discord</a>}
          <div className="stats">
            <section>
              <h2>Next events</h2>
              {events.state === "refused" ? <p>Events are not available right now.</p>
                : sessions.length ? <EventList sessions={sessions.slice(0, EVENTS)} now={now} />
                  : <p>Nothing planned yet. <Link className="textlink" href="/me/requests" prefetch={false}>Suggest an event</Link></p>}
            </section>
            <section>
              <h2>{players.length ? `Players (${players.length})` : "Players"}</h2>
              {members.state === "refused" ? <p>Members are not available right now.</p>
                : players.length ? (
                  <>
                    <ul>{players.slice(0, PLAYERS).map((card) => (
                      <li key={card.id}>
                        <Link href={`/me/members/${card.id}`} prefetch={false}>{card.name}</Link>
                        {card.now?.game === game.name && <span className="now">Looking for players</span>}
                      </li>
                    ))}</ul>
                    <p><Link className="textlink" href={`/me/members?game=${encodeURIComponent(game.name)}`} prefetch={false}>Filter by platform</Link></p>
                  </>
                ) : <p>No member card with this game yet.</p>}
            </section>
          </div>
        </>
      )}
      <SignOut />
    </section>
  );
}
