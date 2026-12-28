import Link from "next/link";
import { connection } from "next/server";
import { ApplicationSteps, RunningApplication } from "../../../../components/application-steps";
import { StreamerForm } from "../../../../components/streamer-form";
import { openApplication, STREAMER } from "../../../../lib/streamer-application";

export const metadata = {
  title: "Apply as a streamer",
  description: "Do you stream? Join or organize events with us: your own recurring slot, a streamer card and people who play along. Every streamer is welcome.",
  alternates: { canonical: "/streamers/apply" },
};

export default async function StreamerApplicationPage() {
  await connection();
  return (
    <section className="page">
      <h1>Stream with GamerHQ</h1>
      <p>Do you stream? Join or organize events with us. Every streamer is welcome. Our community language is English.</p>
      <h2 className="how">What you get</h2>
      <ul className="cards">
        <li><h3>Your own slot</h3><p>A recurring time to play with the community. It is in our streamer schedule, and members can join in.</p></li>
        <li><h3>Your streamer card</h3><p>Your channel, your games and your usual times in our Discord, and on this website if you want.</p></li>
        <li><h3>Other streamers</h3><p>A lounge to talk about setup, tools and growth, and to plan streams together.</p></li>
      </ul>
      <h2 className="how">Apply</h2>
      <ApplicationSteps path="/streamers/apply" button="Apply as Streamer" guest={(positions, signedIn) =>
        positions.some(({ position }) => position === STREAMER) && <StreamerForm guest={{ signedIn }} />}>
        {(requests) => {
          const open = openApplication(requests);
          if (open) return <RunningApplication ticket={open} what="Your application" />;
          if (!requests.applications.some(({ position }) => position === STREAMER)) {
            return <p>We are not taking new streamers right now. Please look in again later.</p>;
          }
          return <><p>The team reads your application and answers in a private chat in our Discord.</p><StreamerForm /></>;
        }}
      </ApplicationSteps>
      <p className="zone">Questions first? See <Link className="textlink" href="/streamers">our streamers</Link> or ask in our Discord.</p>
    </section>
  );
}
