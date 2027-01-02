import Link from "next/link";
import { connection } from "next/server";
import { ApplicationSteps, RunningApplication } from "../../../components/application-steps";
import { TeamForm } from "../../../components/team-form";
import { chatName, roleName, teamState, WANTED } from "../../../lib/team-application";

export const metadata = {
  title: "Join our team",
  description: "GamerHQ is looking for event managers and moderators. Tell us about you, with your Discord account or your email address.",
  alternates: { canonical: "/team" },
};

export default async function TeamPage({ searchParams }: { searchParams: Promise<{ as?: string | string[] }> }) {
  await connection();
  const { as } = await searchParams;
  const chosen = WANTED.find(({ position }) => roleName(position) === as)?.position;
  return (
    <section className="page">
      <h1>Join our team</h1>
      <p>We are always looking for people who help make GamerHQ a good place to play together. Our community language is English.</p>
      <h2 className="how">Who we are looking for</h2>
      <ul className="cards">
        {WANTED.map(({ position, title, text, join }) => (
          <li key={position}><h3>{title}</h3><p>{text}</p><Link className="cta" href={`/team?as=${roleName(position)}#form`}>{join}</Link></li>
        ))}
      </ul>
      <h2 className="how" id="form">Tell us about you</h2>
      <p>The team reads your answers and talks to you first. You get the role once you both agree.</p>
      <ApplicationSteps path="/team" returnTo={chosen && `/team?as=${roleName(chosen)}`} button="the button of your position" guest={(open, signedIn) => {
        const { positions, paused } = teamState({ eventRequests: false, applications: open, tickets: [], suggestions: [] });
        return positions.length > 0 && (
          <>
            {paused.length > 0 && <p className="zone">Not open right now: {paused.join(", ")}.</p>}
            <TeamForm positions={positions} chosen={chosen} guest={{ signedIn }} />
          </>
        );
      }}>
        {(requests) => {
          const { running, positions, paused } = teamState(requests);
          return (
            <>
              {running.map((ticket) => <RunningApplication key={ticket.createdAt} ticket={ticket} what={`Your request “${chatName(ticket.type)}”`} />)}
              {positions.length ? <p>The team answers in a private chat in our Discord.</p>
                : !running.length && <p>All positions are filled right now. Please look in again later.</p>}
              {positions.length > 0 && paused.length > 0 && <p className="zone">Not open right now: {paused.join(", ")}.</p>}
              <TeamForm positions={positions} chosen={chosen} />
            </>
          );
        }}
      </ApplicationSteps>
      <p className="zone">Do you stream? <Link className="textlink" href="/streamers/apply">Join as a streamer</Link> instead.</p>
    </section>
  );
}
