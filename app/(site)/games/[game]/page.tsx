import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Fragment } from "react";
import { EventCalendar } from "../../../../components/event-calendar";
import { GamePicture } from "../../../../components/game-picture";
import { Scene } from "../../../../components/scene";
import { ShareLink } from "../../../../components/share-link";
import { withPages } from "../../../../lib/event-pages";
import { noCover } from "../../../../lib/game-covers";
import { gameInfo } from "../../../../lib/game-info";
import { findGame, slugOf } from "../../../../lib/game-pages";
import { gameText } from "../../../../lib/game-texts";
import { JOIN_PAGE } from "../../../../lib/join-games";
import { kindPages } from "../../../../lib/kind-pages";
import { getEvents, getGames } from "../../../../lib/public-data";
import { memberEditEnabled, memberLoginEnabled } from "../../../../lib/public-site";

type Props = { params: Promise<{ game: string }> };

const OPEN_EVENTS = 2;

const find = async (params: Props["params"]) => findGame((await params).game, await getGames());

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = await find(params);
  if (!game) return { title: "Page not found" };
  const text = gameText(game.name);
  return {
    title: `Find people to play ${game.name} with`,
    description: `Looking for people to play ${game.name} with? ${text?.together ?? "Meet them on the GamerHQ Discord, in chat or in voice."}`,
    alternates: { canonical: `/games/${slugOf(game.name)}` },
    ...(!text && { robots: { index: false } }),
  };
}

export default async function PublicGamePage({ params }: Props) {
  await connection();
  const now = new Date().getTime();
  const [game, events, games] = await Promise.all([find(params), getEvents(), getGames()]);
  if (!game) notFound();
  const pages = withPages(events ?? []);
  const own = pages.filter((event) => event.game === game.name);
  const open = pages.filter((event) => !event.game).slice(0, OPEN_EVENTS);
  const { kinds, coop, link } = gameInfo(game.name, game.tags);
  const text = gameText(game.name);
  const known = kindPages(games);
  const member = (path: string) => memberEditEnabled(process.env) ? path : "/join";
  return (
    <section className="page">
      <p className="back"><Link className="textlink" href="/games">All games</Link></p>
      <div className="game-head">
        <GamePicture name={game.name} first />
        <div>
          <h1>Find people to play {game.name} with</h1>
          <p>{[...kinds, ...(coop ? ["Co-op"] : [])].map((kind, index) => {
            const page = known.find((entry) => entry.kind === kind);
            return <Fragment key={kind}>{index > 0 && " · "}{page ? <Link className="textlink" href={`/games/kind/${page.slug}`} prefetch={false}>{kind}</Link> : kind}</Fragment>;
          })}</p>
        </div>
        <div className="about">
          {text && <p>{text.about}</p>}
          <p>{text?.together ?? `Meet others who play ${game.name} on our Discord, in chat or in voice.`}</p>
          {noCover(game.name) && <p className="no-cover">{noCover(game.name)}</p>}
          <div className="buttons"><a className="cta" href="/join">Join us on Discord</a>
            {link && <a className="ghost" href={link.url} target="_blank" rel="noopener noreferrer">{link.label}</a>}
            <ShareLink title={`${game.name} at GamerHQ`} />
          </div>
          {game.id && memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED) && (
            <p className="zone">New here? <Link className="textlink" href={`${JOIN_PAGE}?pick=${slugOf(game.name)}`} prefetch={false}>Join with {game.name} already set up</Link></p>
          )}
        </div>
      </div>

      <h2 className="how">How you find a group</h2>
      <div className="ways after">
        <article>
          <Scene name="pick-game" />
          <h3>Pick {game.name}</h3>
          <p>Add it to your games. Its channel appears for you on Discord, and others see that you play it.</p>
          <Link className="cta small" href={member("/me/games")} prefetch={false}>Choose your games</Link>
        </article>
        <article>
          <Scene name="find-people" />
          <h3>See who is around</h3>
          <p>Look who plays {game.name} and who wants to play right now, or ping its role in #gaming-chat.</p>
          <Link className="cta small" href={member(`/me/members?game=${encodeURIComponent(game.name)}`)} prefetch={false}>Find players</Link>
        </article>
        <article>
          <Scene name="game-night" />
          <h3>Plan an evening</h3>
          <p>Suggest a {game.name} event with a day and a time. Our Event Managers set it up with you.</p>
          <Link className="cta small" href={member("/me/requests")} prefetch={false}>Suggest an event</Link>
        </article>
      </div>
      <p className="zone">You sign in with Discord for these three. Not a member yet? <a className="textlink" href="/join">Join us first</a>, it is free.</p>

      <h2 className="how">{own.length ? `Next ${game.name} events` : "Next events"}</h2>
      {own.length ? <EventCalendar events={own} now={now} /> : (
        <>
          <p>No {game.name} event is planned right now.{open.length > 0 && " These evenings are open to everyone, whatever you play."}</p>
          {open.length > 0 && <EventCalendar events={open} now={now} />}
        </>
      )}
    </section>
  );
}
