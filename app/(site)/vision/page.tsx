import Link from "next/link";
import { connection } from "next/server";
import { MoneyOrder } from "../../../components/money-order";
import { donationLink } from "../../../lib/donations";

export const metadata = {
  title: "Our vision",
  description: "What GamerHQ wants to be: a home for players, open to everyone, where everything that comes in goes back into the community.",
  alternates: { canonical: "/vision" },
};

export default async function VisionPage() {
  await connection();
  const donate = donationLink(process.env.GAMERHQ_DONATION_URL) !== null;
  return (
    <section className="page">
      <h1>A home for players</h1>
      <p>You come home, someone is already there, and you play. That is what we are building.</p>
      <h2 className="how">What we want</h2>
      <ul className="lists">
        <li><h3>Nobody has to play alone</h3><p>You find people who like the same games, and a place to meet them.</p></li>
        <li><h3>Everyone is welcome</h3><p>Beginner or veteran, one game or many. We speak English, and there is room for other languages.</p></li>
        <li><h3>Streamers belong here</h3><p>Do you stream? Join or organize events with us. Every streamer is welcome.</p></li>
      </ul>
      <h2 className="how">Everything goes back into the community</h2>
      <p>If GamerHQ takes in money, it is used in this order:</p>
      <MoneyOrder />
      <p>Once there is money, we show at the end of every year what came in, what it was used for and what is left.</p>
      {donate
        ? <p>Do you want to help? <Link className="textlink" href="/support">Support GamerHQ</Link></p>
        : <p>Being here is free. We do not take donations at the moment.</p>}
      <div className="buttons">
        <a className="cta" href="/join">Join us on Discord</a>
        <Link className="ghost" href="/team">Join the team</Link>
      </div>
    </section>
  );
}
