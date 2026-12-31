import Link from "next/link";
import { connection } from "next/server";
import { EventCalendar } from "../../../components/event-calendar";
import { PastEvents } from "../../../components/past-events";
import { withPages } from "../../../lib/event-pages";
import { getPastEvents, lookBack } from "../../../lib/past-events";
import { getEvents } from "../../../lib/public-data";
import { memberEditEnabled } from "../../../lib/public-site";

export const metadata = {
  title: "Gaming events on Discord",
  description: "Game nights and community events of the next two weeks, in your time zone. Pick one and join in on the GamerHQ Discord.",
  alternates: { canonical: "/calendar" },
};

export default async function CalendarPage() {
  await connection();
  const now = new Date().getTime();
  const [events, ended] = await Promise.all([getEvents(), getPastEvents()]);
  const past = lookBack(ended ?? [], withPages(events ?? []), now);
  return (
    <section className="page">
      <h1>Event calendar</h1>
      <p>All public events of the next two weeks. Join from the event card in our Discord and the bot reminds you before it starts.</p>
      {events === null ? (
        <div className="empty">
          <h2>The live calendar is taking a break</h2>
          <p>You find all current dates in #event-calendar in our Discord.</p>
        </div>
      ) : events.length ? (
        <EventCalendar events={withPages(events)} now={now} />
      ) : (
        <div className="empty">
          <h2>No events planned right now</h2>
          <p>New ones are added all the time. Have an idea? Suggest an event in the server.</p>
        </div>
      )}
      {!!events?.length && <p>Want to tell your friends? <Link className="textlink" href="/week">Share the events of this week</Link>.</p>}
      {memberEditEnabled(process.env) && (
        <p>Already a member? <Link className="textlink" href="/me/events" prefetch={false}>Join events here on the website</Link>.</p>
      )}
      {past.length > 0 && <PastEvents events={past} />}
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
