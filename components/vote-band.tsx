import { voteLinks } from "../lib/site-content";

/** The links to vote for the server, ready to press. */
export function VoteBand({ title, text }: { title: string; text: string }) {
  return (
    <section className="votes" aria-labelledby="votes">
      <div>
        <h2 id="votes">{title}</h2>
        <p>{text}</p>
      </div>
      <div className="vote-links">
        {voteLinks.map(({ label, url }) => <a key={url} className="ghost" href={url} target="_blank" rel="noopener noreferrer">{label}</a>)}
      </div>
    </section>
  );
}
