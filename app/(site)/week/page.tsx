import Link from "next/link";
import { connection } from "next/server";
import { EventCalendar } from "../../../components/event-calendar";
import { ShareLink } from "../../../components/share-link";
import { withPages } from "../../../lib/event-pages";
import { weekOf } from "../../../lib/event-week";
import { getEvents } from "../../../lib/public-data";

export const metadata = {
  title: "This week at GamerHQ",
  description: "All public gaming events of this week on the GamerHQ Discord, with a picture to share.",
  alternates: { canonical: "/week" },
};

export default async function WeekPage() {
  await connection();
  const now = new Date().getTime();
  const all = await getEvents();
  // Addresses come from the whole calendar, so that every link leads to the same page as there.
  const { monday, label, events } = weekOf(withPages(all ?? []), now);
  return (
    <section className="page">
      <p className="back"><Link className="textlink" href="/calendar">All events</Link></p>
      <h1>This week at GamerHQ</h1>
      <p>{label}. Join from the event card in our Discord and the bot reminds you before it starts.</p>
      {all === null ? (
        <div className="empty">
          <h2>The live calendar is taking a break</h2>
          <p>You find all current dates in #event-calendar in our Discord.</p>
        </div>
      ) : events.length ? (
        <EventCalendar events={events} now={now} filters={false} />
      ) : (
        <div className="empty">
          <h2>No more public events this week</h2>
          <p>{all.length ? <>The next ones are in the <Link className="textlink" href="/calendar">event calendar</Link>.</> : "New ones are added all the time. Have an idea? Suggest an event in the server."}</p>
        </div>
      )}
      <div className="buttons">
        <a className="cta" href="/join">Join us on Discord</a>
        {events.length > 0 && <a className="ghost" href="/week/picture" download={`gamerhq-week-${monday}.png`}>Save as picture</a>}
        <ShareLink title="This week at GamerHQ" />
      </div>
    </section>
  );
}
