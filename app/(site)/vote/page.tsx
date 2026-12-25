import { voteLinks } from "../../../lib/site-content";

export const metadata = {
  title: { absolute: "Vote for GamerHQ on Discord server lists" },
  description: "Vote for the GamerHQ Discord server on server lists and help more players find us.",
  alternates: { canonical: "/vote" },
};

export default function VoteForServerPage() {
  return (
    <section className="page">
      <h1>Vote for GamerHQ</h1>
      <p>Players look for new communities on Discord server lists. Every vote moves GamerHQ up, so more people find us and you find more mates to play with.</p>
      <ul className="lists">
        {voteLinks.map(({ site, label, url }) => (
          <li key={url}>
            <h2>{site}</h2>
            <a className="cta small" href={url} target="_blank" rel="noopener noreferrer">{label}</a>
          </li>
        ))}
      </ul>
      <p className="zone">The links open the server list in a new tab. You may have to sign in there; its own privacy policy applies.</p>
      <h2 className="how">Other ways to help</h2>
      <p>Bring a friend: share <strong>gamerhq.app/join</strong>, it leads straight to our Discord.</p>
    </section>
  );
}
