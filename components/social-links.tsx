import { socialLinks } from "../lib/site-content";

/** Our own channels, by name and without the logos of the platforms. */
export function SocialLinks({ label }: { label: string }) {
  return (
    <div className="socials">
      <strong>{label}</strong>
      <ul>
        {socialLinks.map(({ name, url }) => <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{name}</a></li>)}
      </ul>
    </div>
  );
}
