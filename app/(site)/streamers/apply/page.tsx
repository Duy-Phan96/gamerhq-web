import Link from "next/link";
import { connection } from "next/server";
import { ApplicationSteps, RunningApplication } from "../../../../components/application-steps";
import { StreamerBenefits } from "../../../../components/streamer-benefits";
import { StreamerForm } from "../../../../components/streamer-form";
import { StreamerJoin, StreamerWelcome } from "../../../../components/streamer-join";
import { allBenefits } from "../../../../lib/streamer-benefits";
import { getOpenPositions } from "../../../../lib/public-data";
import { openApplication, STREAMER } from "../../../../lib/streamer-application";

export const metadata = {
  title: "Join as a streamer",
  description: "Do you stream? Join or organize events with us: your own recurring slot, a streamer card and people who play along. Every streamer is welcome.",
  alternates: { canonical: "/streamers/apply" },
};

const PAUSED = "We are not taking new streamers right now. Please look in again later.";

export default async function StreamerApplicationPage() {
  await connection();
  const joining = (await getOpenPositions())?.streamer ?? null;
  return (
    <section className="page">
      <h1>Join as a streamer</h1>
      <p>Do you stream? Join or organize events with us. Every streamer is welcome. Our community language is English.</p>
      <p><a className="textlink" href="#form">Go to the form</a> · <a className="textlink" href="#next">See what happens next</a></p>
      <h2 className="how">What you get</h2>
      <StreamerBenefits benefits={allBenefits} />
      <h2 className="how" id="form">{joining ? "Join now" : "Tell us about you"}</h2>
      {joining && !joining.open ? <p>{PAUSED}</p> : <ApplicationSteps path="/streamers/apply" button="Join as a Streamer" joining={joining !== null} guest={(positions, signedIn) =>
        positions.some(({ position }) => position === STREAMER) && <StreamerForm guest={{ signedIn }} />}>
        {(requests) => {
          if (requests.streamer?.joined) return <StreamerWelcome text="You are one of our streamers." />;
          if (requests.streamer) return requests.streamer.open ? <StreamerJoin /> : <p>{PAUSED}</p>;
          const open = openApplication(requests);
          if (open) return <RunningApplication ticket={open} what="Your application" />;
          if (!requests.applications.some(({ position }) => position === STREAMER)) {
            return <p>{PAUSED}</p>;
          }
          return <><p>The team reads your application and answers in a private chat in our Discord.</p><StreamerForm /></>;
        }}
      </ApplicationSteps>}
      <h2 className="how" id="next">What happens next</h2>
      <ol className={joining ? "path" : "path four"}>
        {!joining && <li><h3>The team answers</h3><p>In a private chat in our Discord. If you wrote to us without joining it, we use the contact you left.</p></li>}
        <li><h3>You get the Streamer role</h3><p>{joining ? "Right away." : "Once you are accepted and in our Discord."} It opens the streamer guide and the lounge with our other streamers.</p></li>
        <li><h3>Set up your streamer card</h3><p><Link className="textlink" href="/me/streamer" prefetch={false}>Fill it in here</Link> or in Discord. You decide if this website shows it too.</p></li>
        <li><h3>Plan your first event</h3><p>Request a slot in the streamer guide. The event team plans it with you and creates it. Then you host it, and members find it in the <Link className="textlink" href="/calendar">event calendar</Link>.</p></li>
      </ol>
      <p className="zone">Questions first? See <Link className="textlink" href="/streamers">our streamers</Link> or ask in our Discord.</p>
    </section>
  );
}
