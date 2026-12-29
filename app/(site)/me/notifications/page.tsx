import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MemberRefusal, SignIn, SignOut } from "../../../../components/member-area";
import { MemberTabs } from "../../../../components/member-tabs";
import { NotificationSettings } from "../../../../components/notification-settings";
import { getSession } from "../../../../lib/auth/session";
import { getMemberEvents, getProfile } from "../../../../lib/member-profile";
import { memberEditEnabled } from "../../../../lib/public-site";

export const metadata = { title: "Notifications", robots: { index: false } };

export default async function NotificationsPage() {
  await connection();
  if (!memberEditEnabled(process.env)) notFound();
  const session = await getSession();
  if (!session) return <SignIn />;
  const token = session.discord.accessToken;
  const [result, events] = await Promise.all([getProfile(token), getMemberEvents(token)]);
  if (result.state === "refused" && result.code === "sign_in_required") {
    return <SignIn message="Your sign-in has ended. Please sign in again." />;
  }
  return (
    <section className="page">
      <MemberTabs current="notifications" />
      {result.state === "ok" ? (
        <>
          <h1>Notifications</h1>
          <p>Choose what GamerHQ tells you. Every switch is saved at once and counts in Discord too.</p>
          <NotificationSettings groups={result.profile.groups} reminders={events.state === "ok" && events.events.available ? events.events.reminders : null}>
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
        <p>These are only about you, so they have no switch here.</p>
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
            <summary>What is the difference between a ping and a private message?</summary>
            <p>A ping is a post in a channel that mentions you or a role you picked. Discord marks the channel in red and can show it on your phone. A private message comes from our bot and only you can read it.</p>
          </details>
          <details>
            <summary>I get too many notifications</summary>
            <p>In Discord, open the menu at our server name and choose Notification Settings, on a phone Notifications. Pick “Only @mentions”. You then hear only from pings and private messages. You can set the same for a single channel.</p>
          </details>
          <details>
            <summary>I picked something but hear nothing</summary>
            <p>Look in the same Discord menu: the server must not be muted, and “Suppress All Role @mentions” must be off. On a phone, “Mobile Push Notifications” must be on, and your phone must allow notifications from Discord.</p>
          </details>
          <details>
            <summary>I want no private messages at all</summary>
            <p>In Discord, open your user settings, then Content &amp; Social. Under the social permissions, choose our server and turn direct messages off. Our bot can then no longer reach you either, so reminders and invitations stop too.</p>
          </details>
        </div>
      </section>
    </>
  );
}
