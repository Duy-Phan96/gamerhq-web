import { connection } from "next/server";
import { EventCalendar } from "../../../components/event-calendar";
import { getEvents } from "../../../lib/public-data";

export const metadata = {
  title: "Event calendar",
  description: "All public GamerHQ events of the next two weeks, in your time zone.",
};

export default async function CalendarPage() {
  await connection();
  const now = new Date().getTime();
  const events = await getEvents();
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
        <EventCalendar events={events} now={now} />
      ) : (
        <div className="empty">
          <h2>No events planned right now</h2>
          <p>New ones are added all the time. Have an idea? Suggest an event in the server.</p>
        </div>
      )}
      <a className="cta after" href="/join">Join us on Discord</a>
    </section>
  );
}
