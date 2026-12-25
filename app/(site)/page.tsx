import type { CSSProperties } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { AchievementArt } from "../../components/achievement-art";
import { ChosenGames, Totals } from "../../components/community-numbers";
import { Houses } from "../../components/houses";
import { GamePicture } from "../../components/game-picture";
import { NewsList } from "../../components/news-list";
import { NextEvents } from "../../components/next-events";
import { VoteBand } from "../../components/vote-band";
import { busyFacts, getPulse } from "../../lib/community-pulse";
import { gameHref } from "../../lib/game-pages";
import { publicEntry } from "../../lib/member-achievements";
import { getOnline } from "../../lib/discord-online";
import { getEvents, getGames, getNews } from "../../lib/public-data";
import { dailies, faq, games, ranks, showcase, siteData } from "../../lib/site-content";

export const metadata = {
  title: { absolute: "GamerHQ · Find people to play with on Discord" },
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  await connection();
  const now = new Date().getTime();
  const [library, events, news, online, pulse] = await Promise.all([getGames(), getEvents(), getNews(), getOnline(), getPulse()]);
  const lively = pulse !== null && busyFacts(pulse).length > 0;
  const hasNews = news !== null && news.length > 0;
  const wall = games.flatMap((name) => library.find((game) => game.name === name) ?? []); // only games a click can lead to
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteData) }} />
      <section className="hero-band">
        <Houses online={online} />
        <div className="hero-text">
          <h1><span>Find games. </span><span>Find mates. </span><span>Play together.</span></h1>
          <p>
            GamerHQ is a gaming community on Discord. Pick what you play, meet people
            who play it too, and join them in voice or at the next event.
          </p>
          {online && <p className="online"><i aria-hidden="true" />{online} online on our Discord right now</p>}
          <div className="buttons">
            <a className="cta" href="/join">Join us on Discord</a>
            <a className="ghost" href="#play">See how it works</a>
          </div>
        </div>
        <NextEvents events={(events ?? []).slice(0, 3)} now={now} />
      </section>

      {pulse && pulse.games.length > 0 && <ChosenGames games={pulse.games} library={library} />}

      <section className="band play" id="play">
        <div className="lead">
          <h2>Play tonight or plan ahead</h2>
          <p>Three ways to stop playing alone.</p>
        </div>
        <div className="ways">
          <article>
            <AchievementArt name="First Game" />
            <h3>Find people for your game</h3>
            <p>Pick your game to see its page. In our Discord you ping its players in #gaming-chat and start right away.</p>
            <Link className="cta small" href="/games">Find your game</Link>
          </article>
          <article>
            <AchievementArt name="Voice Regular" />
            <h3>Open your own voice room</h3>
            <p>Click Create Voice in our Discord and a room opens just for you and your friends. It disappears when everyone leaves.</p>
            <a className="cta small" href="/join" target="_blank" rel="noopener">Open Discord</a>
          </article>
          <article>
            <AchievementArt name="Event Regular" />
            <h3>Join an event</h3>
            <p>Our team runs events across many games. Press Join and the bot reminds you before it starts.</p>
            <Link className="cta small" href="/calendar">See all events</Link>
          </article>
        </div>
      </section>

      {(hasNews || lively) && (
        <section className="band now-on" id="news">
          <h2>What is going on at GamerHQ</h2>
          <div className="now-grid">
            {hasNews && (
              <section>
                <h3>News</h3>
                <NewsList news={news} most={3} />
                <Link className="more" href="/news">All news</Link>
              </section>
            )}
            {pulse && <Totals pulse={pulse} />}
          </div>
        </section>
      )}

      <VoteBand title="Vote for GamerHQ" text="Players look for new communities on Discord server lists. Every vote moves us up, so more people find us." />

      <section className="band ranks" id="ranks">
        <div className="lead">
          <h2>Climb from Bronze to Legend</h2>
          <p>
            Being active earns XP. XP raises your level, and your level sets your
            rank. Bronze to Diamond each have four steps, IV to I.
          </p>
        </div>
        <ol className="stairs">
          {ranks.map((rank, i) => (
            <li key={rank.name} style={{ "--c": rank.color, "--n": i + 1 } as CSSProperties}>
              <span><strong>{rank.name}</strong> Level {rank.level}+</span>
            </li>
          ))}
        </ol>
        <div className="trophies">
          <h3>Achievements to collect on the way</h3>
          <ul>{showcase.map(({ name }) => <li key={name}><Link href={publicEntry(name)} prefetch={false}><AchievementArt name={name} />{name}</Link></li>)}</ul>
          <Link className="more" href="/achievements" prefetch={false}>See all achievements</Link>
        </div>
        <div className="earn">
          <div>
            <h3>What earns XP</h3>
            <p>
              Talking in voice with others, chatting, finishing events, thanking your
              teammates, unlocking achievements and boosting the server.
            </p>
            <p>Achievements range from first steps to hidden ones you have to discover.</p>
          </div>
          <div>
            <h3>Four Dailies, new every midnight</h3>
            <ul className="daily">{dailies.map((task) => <li key={task}>{task}</li>)}</ul>
            <p>Finish all four for a bonus.</p>
          </div>
        </div>
      </section>

      <section className="band games" id="games">
        <div className="lead">
          <h2>{library.length} games in the library</h2>
          <p>Pick yours and only see the channels you care about. Missing one? Suggest it.</p>
        </div>
        <ul className="wall">{wall.map(({ name, tags }) => <li key={name}><Link href={gameHref(name, library)}><GamePicture name={name} tags={tags} />{name}</Link></li>)}</ul>
        <Link className="cta after" href="/games">Browse all games</Link>
      </section>

      <section className="band streamers" id="streamers">
        <div className="lead">
          <h2>Streamers play with the community</h2>
          <p>
            Partner streamers get a recurring slot to play and talk with everyone here.
            Every slot is in the streamer schedule, and anyone can join in.
          </p>
          <Link className="more" href="/streamers">Meet our streamers</Link>
        </div>
        <ol className="path">
          <li><h3>Apply</h3><p><Link className="textlink" href="/streamers/apply">Send your application</Link>. Every streamer is welcome.</p></li>
          <li><h3>Set up your card</h3><p>Show your Twitch, YouTube, Kick or TikTok, your games and your usual times.</p></li>
          <li><h3>Get your slot</h3><p>Request a day and time. The team creates the event and you run it.</p></li>
        </ol>
      </section>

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
      </section>
    </>
  );
}
