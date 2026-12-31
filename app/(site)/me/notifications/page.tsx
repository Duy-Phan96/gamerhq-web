import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { NotificationSettings } from "../../../../components/notification-settings";
import { getSession } from "../../../../lib/auth/session";
import { getMemberEvents, getMessages } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Notifications", robots: { index: false } };

export default async function NotificationsPage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const token = session.discord.accessToken;
  const [result, messages] = await Promise.all([getMemberEvents(token), getMessages(token)]);
  const reminders = result.state === "ok" && result.events.available ? [{ key: "reminders", on: result.events.reminders }] : [];
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  return (
    <section className="page">
      <MemberTabs current="notifications" />
      {result.state === "ok" ? (
        <>
          <h1>Notifications</h1>
          <p>Our bot writes to you privately in Discord. Choose what about. Every switch is saved at once.</p>
          <NotificationSettings switches={[...reminders, ...messages]}>
            <Guide />
          </NotificationSettings>
        </>
      ) : <MemberRefusal code={result.code} />}
      <SignOut />
    </section>
  );
}

/** Menu names as in Discord's own help: support.discord.com, "Notifications Settings 101" and "Blocking & Privacy Settings". */
function Guide() {
  return (
    <>
      <section className="alerts">
        <h2>Messages you always get</h2>
        <p>These are only about you and have no switch.</p>
        <ul className="bullets">
          <li>Someone invites you to an event or a voice room.</li>
          <li>The host answers your application for an event, or you become the host.</li>
          <li>You discover a hidden achievement.</li>
        </ul>
      </section>
      <section className="alerts">
        <h2>Good to know</h2>
        <div className="faq">
          <details>
            <summary>Where do the messages arrive?</summary>
            <p>In your direct messages in Discord, from the GamerHQ bot. Only you can read them. Discord shows them on your phone like a message from a friend.</p>
          </details>
          <details>
            <summary>How do I stop a message?</summary>
            <p>Come back to this page and turn its switch off. It counts at once.</p>
          </details>
          <details>
            <summary>I switched something on but get nothing</summary>
            <p>Discord must let our bot write to you. Open your user settings in Discord, then Content &amp; Social. Under the social permissions, choose our server and turn direct messages on. On a phone, it must also allow notifications from Discord.</p>
          </details>
          <details>
            <summary>What about notifications from channels?</summary>
            <p>Discord has its own settings for them. Open the menu at our server name and choose Notification Settings, on a phone Notifications. There you pick all messages, only @mentions or nothing.</p>
          </details>
        </div>
      </section>
    </>
  );
}
