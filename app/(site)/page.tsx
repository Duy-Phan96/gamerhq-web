import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { AchievementArt } from "../../components/achievement-art";
import { ChosenGames, Totals } from "../../components/community-numbers";
import { Houses } from "../../components/houses";
import { Icon } from "../../components/icon";
import { NewsList } from "../../components/news-list";
import { NextEvents } from "../../components/next-events";
import { RankLadder } from "../../components/rank-ladder";
import { Scene } from "../../components/scene";
import { SocialLinks } from "../../components/social-links";
import { StreamerBenefits } from "../../components/streamer-benefits";
import { XpWays } from "../../components/xp-ways";
import { busyFacts, getPulse } from "../../lib/community-pulse";
import { publicEntry } from "../../lib/member-achievements";
import { getOnline } from "../../lib/discord-online";
import { onePerTitle } from "../../lib/event-days";
import { withPages } from "../../lib/event-pages";
import { getEvents, getGames, getNews, getStreamers } from "../../lib/public-data";
import { dailies, faq, showcase, siteData } from "../../lib/site-content";
import { homeBenefits, streamerPromise } from "../../lib/streamer-benefits";

export const metadata = {
  title: { absolute: "GamerHQ · Find people to play with on Discord" },
  alternates: { canonical: "/" },
};

/** Only while there are cards to see. Loads on its own, so the page does not wait for the bot because of a link. */
async function MeetStreamers() {
  return (await getStreamers())?.length ? <Link className="more" href="/streamers">Meet our streamers</Link> : null;
}

export default async function HomePage() {
  await connection();
  const now = new Date().getTime();
  const [library, events, news, online, pulse] = await Promise.all([getGames(), getEvents(), getNews(), getOnline(), getPulse()]);
  const lively = pulse !== null && busyFacts(pulse).length > 0;
  const hasNews = news !== null && news.length > 0;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteData) }} />
      <section className="hero-band">
        <Houses online={online} />
        <div className="hero-text">
          <h1><span>Find games. </span><span>Find mates. </span><span>Play together.</span></h1>
          <p>A friendly home for gamers on Discord. Come for the games, stay for the people.</p>
          {online && <p className="online"><i aria-hidden="true" />{online} online on our Discord right now</p>}
          <div className="buttons">
            <a className="cta" href="/join">Join us on Discord</a>
            <Link className="ghost" href="/streamers/apply">Join as a streamer</Link>
          </div>
          <p className="free">Free to join. All you need is a Discord account.</p>
          <nav className="jump" aria-label="On this page">
            <a href="#play"><Icon name="voice" />How it works</a>
            <a href="#streamers"><Icon name="live" />Streamers</a>
            <a href="#games"><Icon name="games" />Games</a>
            <a href="#ranks"><Icon name="progress" />Ranks</a>
            <Link href="/calendar"><Icon name="events" />Events</Link>
          </nav>
        </div>
        <NextEvents events={onePerTitle(withPages(events ?? [])).slice(0, 3)} now={now} />
      </section>

      <section className="band play" id="play">
        <div className="lead">
          <h2>Good games need good company</h2>
          <p>Jump in tonight or save a spot for later.</p>
        </div>
        <div className="ways">
          <article>
            <Scene name="find-people" />
            <h3>Find your people</h3>
            <p>Tell us what you play and meet others who love it too. Your next favorite teammate might be one message away.</p>
            <Link className="cta small" href="/games">Find your game</Link>
          </article>
          <article>
            <Scene name="voice-room" />
            <h3>Get a room for your crew</h3>
            <p>Your own voice room, ready when you are. Bring your friends, get comfy and stay for “one last round”.</p>
            <a className="cta small" href="/join" target="_blank" rel="noopener">Hop into voice</a>
          </article>
          <article>
            <Scene name="game-night" />
            <h3>Come to game night</h3>
            <p>Easy evenings, new faces and maybe your next favorite game. Save your spot and we’ll remind you when it’s time.</p>
            <Link className="cta small" href="/calendar">See what’s coming up</Link>
          </article>
        </div>
      </section>

      <section className="band streamers" id="streamers">
        <div className="studio">
          <Scene name="streaming" />
          <div>
            <h2>Stream with us, not alone</h2>
            <p>{streamerPromise}</p>
            <p>Your channel stays yours. You never have to mention GamerHQ on stream.</p>
            <div className="onward">
              <Link className="cta" href="/streamers/apply">Join as a streamer</Link>
              <Suspense fallback={null}><MeetStreamers /></Suspense>
            </div>
          </div>
        </div>
        <StreamerBenefits benefits={homeBenefits} />
        <h3 className="start">How you start</h3>
        <ol className="starts">
          <li><Scene name="streamer-apply" /><div><h3>Tell us about you</h3><p>A short form is enough. Every streamer is welcome.</p></div></li>
          <li><Scene name="streamer-card" /><div><h3>Set up your card</h3><p>Show your Twitch, YouTube, Kick or TikTok, your games and your usual times.</p></div></li>
          <li><Scene name="streamer-slot" /><div><h3>Get your slot</h3><p>Request a day and time. The team creates the event and you run it.</p></div></li>
        </ol>
      </section>

      <section className="band most" id="games">
        {pulse && pulse.games.length > 0 && <ChosenGames games={pulse.games} library={library} />}
        <div className="count">
          <div>
            <h2>{library.length} games and counting</h2>
            <p>Pick your favorites and make this place yours. Something missing? Tell us.</p>
          </div>
          <Link className="cta" href="/games">Browse all games</Link>
        </div>
      </section>

      <section className="band ranks" id="ranks">
        <div className="lead">
          <h2>From Bronze to Legend</h2>
          <p>Play, chat, hang out. You level up along the way.</p>
        </div>
        <p>Choose a rank to see its steps and what you get.</p>
        <RankLadder folded />
        <details className="fold">
          <summary>How you earn XP</summary>
          <XpWays />
          <div className="today-tasks">
            <h3>Four Dailies, new every midnight</h3>
            <ul>{dailies.map((task) => <li key={task}>{task}</li>)}</ul>
          </div>
        </details>
        <div className="trophies">
          <h3>Achievements to collect on the way</h3>
          <ul>{showcase.map(({ name }) => <li key={name}><Link href={publicEntry(name)} prefetch={false}><AchievementArt name={name} />{name}</Link></li>)}</ul>
          <Link className="more" href="/achievements" prefetch={false}>See all achievements</Link>
        </div>
      </section>

      {(hasNews || lively) && (
        <section className="band now-on" id="news">
          <h2>What’s new at GamerHQ</h2>
          {hasNews && (
            <>
              <NewsList news={news} most={3} />
              <Link className="more" href="/news">All news</Link>
            </>
          )}
          {pulse && <Totals pulse={pulse} />}
        </section>
      )}

      <section className="band questions" id="faq">
        <h2>Good to know</h2>
        <div className="faq">
          {faq.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="last">
        <h2>The lights are on. Come in.</h2>
        <a className="cta" href="/join">Join us on Discord</a>
        <SocialLinks label="Or follow us" />
      </section>
    </>
  );
}
