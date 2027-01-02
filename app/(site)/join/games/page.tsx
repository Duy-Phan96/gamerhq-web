import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { JoinGames } from "../../../../components/join-games";
import { getDiscordOAuthConfig } from "../../../../lib/auth/config";
import { unsealJson } from "../../../../lib/auth/crypto";
import { slugOf } from "../../../../lib/game-pages";
import { JOIN_COOKIE, type JoinAnswer, type Joined } from "../../../../lib/join-games";
import { getGames } from "../../../../lib/public-data";
import { memberEditEnabled, memberLoginEnabled } from "../../../../lib/public-site";

export const metadata = {
  title: "Join with your games",
  description: "Pick your games and join the GamerHQ Discord with their channels already open.",
  alternates: { canonical: "/join/games" },
  robots: { index: false },
};

const PROBLEMS: Record<string, string> = {
  discord_denied: "You stopped on Discord, so nothing happened. You can try again or use the normal invite.",
  consent_missing: "Discord did not give us the permission to add you. Try again, or use the normal invite.",
  banned: "This Discord account is banned from our server, so we cannot add it.",
  server_limit: "You are already in as many servers as Discord allows. Leave one, then try again.",
  invalid: "One of these games is no longer in our list. Please pick again.",
  too_many: "Too many people are joining right now. Wait a minute, then try again.",
  unavailable: "We could not confirm that you joined. Look in Discord if GamerHQ is there. If not, use the normal invite.",
};
const NOT_STARTED = "The way over Discord did not work, so nothing happened. Please try again.";

/** The rules of #rules in short. Keep them in step with the text in Discord. */
const RULES = [
  "Be decent. Banter is fine, bullying, hate and discrimination are not.",
  "English in public chats, mostly.",
  "Post things where they fit. No spam and no random DMs.",
  "No ads without asking the team first.",
  "No NSFW, gore or illegal stuff. No cheats, piracy or account trading.",
  "Do not share personal info, yours or anyone else's.",
  "Good vibes in voice. Let others talk.",
  "If something feels off, talk to the team. Mods have the final say.",
];

async function lastAnswer(): Promise<JoinAnswer | null> {
  const sealed = (await cookies()).get(JOIN_COOKIE)?.value;
  return sealed ? unsealJson<JoinAnswer>(sealed, getDiscordOAuthConfig().sessionSecret) : null;
}

function Result({ joined, names }: { joined: Joined; names: string[] }) {
  const list = names.join(", ");
  return (
    <section className="notice">
      <h1>{joined.existing ? "You are already in GamerHQ" : "Welcome to GamerHQ"}</h1>
      <p>
        {joined.games === "saved" ? `${joined.existing ? "We added your games" : "You are in, and your games are set up"}: ${list}.`
          : joined.games === "after_rules" ? `One step is left: accept the rules in Discord. Then you get your games: ${list}.`
            : "You are in, but we could not save your games. Please pick them again in Discord."}
      </p>
      <a className="cta" href={joined.url ?? "https://discord.com/app"}>Open GamerHQ in Discord</a>
      {memberEditEnabled(process.env) && <p className="zone">You can change your games at any time in <Link className="textlink" href="/me/games" prefetch={false}>My GamerHQ</Link>.</p>}
    </section>
  );
}

type Props = { searchParams: Promise<{ pick?: string | string[]; done?: string | string[] }> };

export default async function JoinWithGamesPage({ searchParams }: Props) {
  await connection();
  const [{ pick, done }, all] = await Promise.all([searchParams, getGames()]);
  const answer = done === undefined ? null : await lastAnswer();
  const games = [...all].sort((a, b) => (b.players ?? 0) - (a.players ?? 0)).flatMap(({ id, name }) => (id ? [{ id, name }] : []));
  if (answer && "joined" in answer) return <Result joined={answer.joined} names={games.filter(({ id }) => answer.games.includes(id)).map(({ name }) => name)} />;
  // Without the bot's part the normal invite is the way in.
  if (!games.length || !memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED)) redirect("/join");
  const wanted = (id: string, name: string) => (answer ? answer.games.includes(id) : slugOf(name) === pick);
  return (
    <section className="page">
      <h1>Join with your games</h1>
      <p>Pick what you play. When you arrive on our Discord, the channels of your games are already open and others see what you play.</p>
      {answer && <p className="flash" role="status">{PROBLEMS[answer.problem] ?? NOT_STARTED}</p>}
      <JoinGames games={games} chosen={games.filter(({ id, name }) => wanted(id, name)).map(({ id }) => id)} />
      <p className="after">Discord asks if we may see who you are and add you to our server. If you agree, our bot adds you and gives you a role for each game. We use this permission once and do not keep it. <Link className="textlink" href="/privacy#join-games" prefetch={false}>More about your data</Link></p>
      <details className="after">
        <summary>By joining you accept our rules. Here they are in short</summary>
        <ol>{RULES.map((rule) => <li key={rule}>{rule}</li>)}</ol>
        <p>You find the full text in #rules on our Discord.</p>
      </details>
      <p className="zone">Do you have an invite link from a friend or a streamer? Use that one, so it counts for them. You can also take the <a className="textlink" href="/join">normal invite</a> and pick your games later.</p>
    </section>
  );
}
