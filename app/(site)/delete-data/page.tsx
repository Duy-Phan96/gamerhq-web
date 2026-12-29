import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { deletionMail, readOperator } from "../../../lib/legal";

export const metadata = { title: "Delete your data", robots: { index: false } };

/** Google Play links here from the store entry of the app, so the page needs no sign-in and names the app. */
export default async function DeleteDataPage() {
  await connection();
  const operator = readOperator(process.env);
  if (!operator) notFound();
  return (
    <section className="page legal">
      <h1>Delete your data</h1>
      <p>You can ask us at any time to delete what GamerHQ stores about you. This applies to the app “GamerHQ”, this website and our Discord bot, which share the same data. You need neither the app nor a sign-in for it.</p>
      <p><a className="cta" href={deletionMail(operator.email)}>Ask us by email</a></p>

      <h2>How it works</h2>
      <ol>
        <li>Write to <a href={deletionMail(operator.email)}>{operator.email}</a>. Tell us your Discord username and whether we should delete everything or only a part, for example your card texts.</li>
        <li>We write to you on Discord to make sure that the request comes from you. If that does not work, we answer your email.</li>
        <li>We delete the data within one month at the latest and confirm it by email.</li>
      </ol>
      <p>You can stay on our Discord server. The bot then starts again from zero. If you want it to store nothing new about you, leave the server as well.</p>

      <h2>What we delete</h2>
      <ul>
        <li>Your member card with its texts, and your games, platforms and other choices</li>
        <li>Your XP, level, rank, achievements and Dailies</li>
        <li>Your event sign-ups, requests, suggestions and applications</li>
        <li>Your streamer card and your place on the leaderboard, if you have them</li>
      </ul>

      <h2>What stays, and for how long</h2>
      <ul>
        <li>Backups: up to 14 days, then they are replaced.</li>
        <li>Your request and our answer: three months, so that we can show what we did.</li>
        <li>If you are banned from our server: your Discord user ID and the reason, as long as the ban lasts. Otherwise a deletion would lift the ban.</li>
      </ul>

      <h2>What you can do yourself</h2>
      <ul>
        <li>Leave our Discord server: your card texts and your choices for this website are then deleted automatically. Your XP and achievements stay until you ask us to delete them.</li>
        <li>Sign out in the app: this deletes the access key on your phone. If you uninstall the app, reminders and your list of hidden members are gone too.</li>
        <li>Remove our access: in Discord under Settings, Authorized Apps.</li>
        <li>Messages you wrote on our server are stored by Discord. You can delete them there, or name them in your email and we do it. We cannot delete your Discord account.</li>
      </ul>

      <p>More about your data and your rights is in our <Link href="/privacy" prefetch={false}>privacy policy</Link>.</p>
    </section>
  );
}
