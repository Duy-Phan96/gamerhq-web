import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "../../../../lib/auth/session";
import { EventAttendance } from "../../../../components/event-attendance";
import { eventMemberAction } from "./actions";

export default async function MemberEvents({ params }: { params: Promise<{ guildId: string }> }) {
  if (!await getSession()) redirect("/login");
  const { guildId } = await params;
  const action = eventMemberAction.bind(null, guildId);
  const [events, invites] = await Promise.all([action("my-events", {}), action("invitations", {})]);
  return <section className="section">
    <Link className="button" href="/events">Switch server</Link>
    <h1>My Events</h1>
    {events.error || invites.error ? <p>{events.error || invites.error}</p> :
      <EventAttendance action={action} events={events.data?.events ?? []} invitations={invites.data?.invitations ?? []} />}
  </section>;
}
