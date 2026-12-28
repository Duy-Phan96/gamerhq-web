import Link from "next/link";
import { connection } from "next/server";
import { ApplicationSteps, RunningApplication } from "../../../components/application-steps";
import { TeamForm } from "../../../components/team-form";
import { TEAM, teamState } from "../../../lib/team-application";

export const metadata = {
  title: "Join the team",
  description: "GamerHQ is looking for casters, event managers and moderators. Apply with your Discord account.",
  alternates: { canonical: "/team" },
};

export default async function TeamPage() {
  await connection();
  return (
    <section className="page">
      <h1>Join the team</h1>
      <p>We are always looking for people who help make GamerHQ a good place to play together. Our community language is English.</p>
      <h2 className="how">Who we are looking for</h2>
      <ul className="cards">
        {Object.values(TEAM).map(({ title, text }) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
      </ul>
      <h2 className="how">Apply</h2>
      <ApplicationSteps path="/team" button="the button of your position" guest={(open, signedIn) => {
        const { positions, paused } = teamState({ eventRequests: false, applications: open, tickets: [], suggestions: [] });
        return positions.length > 0 && (
          <>
            {paused.length > 0 && <p className="zone">Not open right now: {paused.join(", ")}.</p>}
            <TeamForm positions={positions} guest={{ signedIn }} />
          </>
        );
      }}>
        {(requests) => {
          const { running, positions, paused } = teamState(requests);
          return (
            <>
              {running.map((ticket) => <RunningApplication key={ticket.createdAt} ticket={ticket} what={`Your ${ticket.type}`} />)}
              {positions.length ? <p>The team reads your application and answers in a private chat in our Discord.</p>
                : !running.length && <p>All positions are filled right now. Please look in again later.</p>}
              {positions.length > 0 && paused.length > 0 && <p className="zone">Not open right now: {paused.join(", ")}.</p>}
              <TeamForm positions={positions} />
            </>
          );
        }}
      </ApplicationSteps>
      <p className="zone">Do you stream? <Link className="textlink" href="/streamers/apply">Apply as a streamer</Link> instead.</p>
    </section>
  );
}
