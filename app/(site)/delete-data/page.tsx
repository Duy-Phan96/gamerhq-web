import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { deletionMail, readOperator } from "../../../lib/legal";
import { getOpenPositions } from "../../../lib/public-data";
import { memberEditEnabled } from "../../../lib/public-site";
import { PHONE_MESSAGES } from "../../../lib/member-cards";

export const metadata = { title: "Delete your data", robots: { index: false } };

/** Google Play links here from the store entry of the app, so the page needs no sign-in and names the app. */
export default async function DeleteDataPage() {
  await connection();
  const operator = readOperator(process.env);
  if (!operator) notFound();
  const streamersJoin = memberEditEnabled(process.env) && Boolean((await getOpenPositions())?.streamer);
  return (
    <section className="page legal">
      <h1>Delete your data</h1>
      <p>You can ask us at any time to delete what GamerHQ stores about you. This applies to the app “GamerHQ”, this website and our Discord bot, which share the same data. You need neither the app nor a sign-in for it.</p>
      <p><a className="cta" href={deletionMail(operator.email)}>Ask us by email</a></p>

      <h2>How it works</h2>
      <ol>
        <li>Write to <a href={deletionMail(operator.email)}>{operator.email}</a>. Tell us your Discord username.</li>
        <li>We write to you on Discord to make sure that the request comes from you. If that does not work, we answer your email. If you host an event or have an open ticket, we settle that with you first.</li>
        <li>We delete the data within one month at the latest and confirm it by email.</li>
      </ol>
      <p>You can stay on our Discord server. The bot then starts again from zero. If you want it to store nothing new about you, leave the server as well.</p>

      <h2>What we delete</h2>
      <ul>
        <li>Your member card with its texts, and your settings, for example language and reminders</li>
        <li>Your XP, level, rank, achievements and Dailies</li>
        <li>Your event sign-ups, requests, suggestions and applications</li>
        {PHONE_MESSAGES && <li>The address of your phone for messages about player searches, with its language and the time of its last contact</li>}
        <li>Your streamer card{streamersJoin && ", the link you joined with, your invite link with its numbers"} and your place on the leaderboard, if you have them</li>
        <li>Your own invite link for friends and its numbers, if you have one</li>
      </ul>

      <h2>What stays, and for how long</h2>
      <ul>
        <li>Games, platforms and other choices that are roles in Discord: as long as you are on our server. You can remove them yourself in your profile. When you leave, they are gone.</li>
        <li>Messages in our Discord channels, written by you or by our bot about you, for example about a new level{streamersJoin && " or when you joined as a streamer"}: they stay in Discord. You can delete your own while you are on the server, or name messages in your email and we delete them.</li>
        <li>Past events and notes of our team: they stay, but without you.</li>
        <li>Backups: up to 14 days, then they are deleted.</li>
        <li>Technical logs: until newer entries overwrite them. They can contain your Discord user ID.</li>
        <li>Your request and our answer: three months, so that we can show what we did.</li>
        <li>If you are banned from our server: your Discord user ID and the reason, as long as the ban lasts. Otherwise a deletion would lift the ban.</li>
      </ul>

      <h2>What you can do yourself</h2>
      <ul>
        <li>Delete only your card texts: empty them in your profile.</li>
        {PHONE_MESSAGES && <li>Turn off messages about player searches in the app: we then delete the address of your phone.</li>}
        <li>Leave our Discord server: {PHONE_MESSAGES ? "your card texts, your choices for this website and the address of your phone for messages" : "your card texts and your choices for this website"} are then deleted automatically{streamersJoin && ", and so are your streamer card and the link you joined with as a streamer"}. Your XP and achievements stay until you ask us to delete them.</li>
        <li>Sign out in the app: this deletes the access key on your phone. If you uninstall the app, reminders and your list of hidden members are gone too.</li>
        <li>Remove our access: in Discord under Settings, Authorized Apps.</li>
        <li>Delete your Discord account: only you can do that, in Discord.</li>
      </ul>

      <p>More about your data and your rights is in our <Link href="/privacy" prefetch={false}>privacy policy</Link>.</p>
    </section>
  );
}
