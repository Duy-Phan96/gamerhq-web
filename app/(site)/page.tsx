import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { getGames } from "../../lib/public-data";
import { dailies, faq, games, ranks } from "../../lib/site-content";

export const metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const library = await getGames();
  return (
    <>
      <section className="hero-band">
        <div className="hero-text">
          <h1>Find games. Find mates. Play together.</h1>
          <p>
            GamerHQ is a gaming community on Discord. Pick what you play, meet people
            who play it too, and join them in voice or at the next event.
          </p>
          <div className="buttons">
            <a className="cta" href="/join">Join us on Discord</a>
            <a className="ghost" href="#play">See how it works</a>
          </div>
        </div>
        <div className="emblem">
          <Image
            src="/gamerhq-emblem.webp"
            alt="GamerHQ logo: a house with lit windows wearing a gaming headset"
            width={398}
            height={398}
            priority
            unoptimized
          />
        </div>
      </section>

      <section className="band play" id="play">
        <div className="lead">
          <h2>Play tonight or plan ahead</h2>
          <p>Three ways to stop playing alone.</p>
        </div>
        <div className="ways">
          <article>
            <h3>Jump in now</h3>
            <p>Choose your games and their channels appear. Ping the game role in #gaming-chat and see who is around.</p>
          </article>
          <article>
            <h3>Open your own voice room</h3>
            <p>Join Create Voice and you get a room of your own. Rename it, set a player limit or lock it. It disappears when everyone leaves.</p>
          </article>
          <article>
            <h3>Join an event</h3>
            <p>Our team runs events across many games. Press Join on the card and the bot reminds you before it starts.</p>
            <Link className="more" href="/calendar">See the event calendar</Link>
          </article>
        </div>
        <figure className="ticket">
          <figcaption>Example of an event card</figcaption>
          <h3>Friday Night Rocket League</h3>
          <dl>
            <div><dt>Game</dt><dd>Rocket League</dd></div>
            <div><dt>When</dt><dd>Friday, 20:00 in your time zone</dd></div>
            <div><dt>Players</dt><dd>5 of 8</dd></div>
          </dl>
          <div className="slots" aria-hidden="true">
            {Array.from({ length: 8 }, (_, i) => <i key={i} className={i < 5 ? "on" : ""} />)}
          </div>
        </figure>
      </section>

      <section className="band ranks" id="ranks">
        <div className="lead">
          <h2>Climb from Bronze to Legend</h2>
          <p>
            Being active earns XP. XP raises your level from 1 to 100, and your level
            sets your rank. Bronze to Diamond each have four steps, IV to I.
          </p>
        </div>
        <ol className="stairs">
          {ranks.map((rank, i) => (
            <li key={rank.name} style={{ "--c": rank.color, "--n": i + 1 } as CSSProperties}>
              <span><strong>{rank.name}</strong> Level {rank.level}{rank.level < 100 ? "+" : ""}</span>
            </li>
          ))}
        </ol>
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
            <ul>{dailies.map((task) => <li key={task}>{task}</li>)}</ul>
            <p>Finish all four for a bonus.</p>
          </div>
        </div>
      </section>

      <section className="band games" id="games">
        <div className="lead">
          <h2>{library.length} games in the library</h2>
          <p>Pick yours and only see the channels you care about. Missing one? Suggest it.</p>
        </div>
        <ul className="wall">{games.map((game) => <li key={game}>{game}</li>)}</ul>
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
          <li><h3>Apply</h3><p>Press Apply as Streamer in the server. Small channels are welcome.</p></li>
          <li><h3>Set up your card</h3><p>Show your Twitch, YouTube, Kick or TikTok, your games and your usual times.</p></li>
          <li><h3>Get your slot</h3><p>Request a day and time. The team creates the event and you run it.</p></li>
        </ol>
      </section>

      <section className="band questions" id="faq">
        <h2>Good to know</h2>
        <div>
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
        <p>Already a member? <Link className="textlink" href="/vote">Vote for GamerHQ</Link> so more players find us.</p>
      </section>
    </>
  );
}
