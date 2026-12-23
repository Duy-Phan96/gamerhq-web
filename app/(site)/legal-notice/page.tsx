import { notFound } from "next/navigation";
import { connection } from "next/server";
import { readOperator } from "../../../lib/legal";

export const metadata = { title: "Legal notice (Impressum)", robots: { index: false } };

export default async function LegalNoticePage() {
  await connection();
  const operator = readOperator(process.env);
  if (!operator) notFound();
  return (
    <section className="page legal">
      <h1>Legal notice</h1>
      <p lang="de">Impressum, Angaben gemäß § 5 DDG</p>
      <h2>Responsible for this website</h2>
      <address>
        {operator.name}<br />
        {operator.street}<br />
        {operator.city}<br />
        {operator.country}
      </address>
      <h2>Contact</h2>
      <p>Email: <a href={`mailto:${operator.email}`}>{operator.email}</a></p>
      <h2>Names and trademarks</h2>
      <p>GamerHQ is a community on Discord and is not affiliated with Discord Inc. Game names and trademarks belong to their owners.</p>
    </section>
  );
}
