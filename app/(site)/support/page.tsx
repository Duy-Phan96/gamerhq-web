import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MoneyOrder } from "../../../components/money-order";
import { donationLink } from "../../../lib/donations";

export const metadata = { title: "Support GamerHQ", robots: { index: false } };

/** Exists only while a donation address is set. */
export default async function SupportPage() {
  await connection();
  const link = donationLink(process.env.GAMERHQ_DONATION_URL);
  if (!link) notFound();
  return (
    <section className="page">
      <h1>Support GamerHQ</h1>
      <p>GamerHQ is free and stays free. If you like it here and want to help, you can give something. It is up to you, and it changes nothing about how you are treated.</p>
      <h2 className="how">What we use it for</h2>
      <MoneyOrder />
      <div className="buttons">
        <a className="cta" href={link} target="_blank" rel="noopener noreferrer">Support GamerHQ</a>
        <Link className="ghost" href="/vision">Our vision</Link>
      </div>
      <p>The button opens the payment provider in a new tab. Its own terms and privacy policy apply there. We cannot issue a donation receipt for your taxes, and you get no rank, role or advantage in return.</p>
      <h2 className="how">Help without money</h2>
      <p>Bring a friend, <Link className="textlink" href="/vote">vote for us</Link> or <Link className="textlink" href="/team">join the team</Link>.</p>
    </section>
  );
}
