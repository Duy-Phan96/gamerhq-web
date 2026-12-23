import { notFound } from "next/navigation";
import { connection } from "next/server";
import { readOperator } from "../../../lib/legal";
import { memberEditEnabled, memberLoginEnabled } from "../../../lib/public-site";

export const metadata = { title: "Privacy policy", robots: { index: false } };

export default async function PrivacyPage() {
  await connection();
  const operator = readOperator(process.env);
  if (!operator) notFound();
  const memberLogin = memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED);
  return (
    <section className="page legal">
      <h1>Privacy policy</h1>
      <p>We collect as little as possible: no tracking, no advertising, no analytics and no content loaded from other companies.</p>

      <h2>Who is responsible</h2>
      <address>
        {operator.name}<br />
        {operator.street}, {operator.city}, {operator.country}<br />
        Email: <a href={`mailto:${operator.email}`}>{operator.email}</a>
      </address>

      <h2>When you open this website</h2>
      <p>Your browser sends your IP address and technical details such as the page you want. Our server needs them to answer and does not write them to an access log. The legal basis is our legitimate interest in running a secure website (Art. 6(1)(f) GDPR).</p>
      <p>The website runs on a server of {operator.hosting}, which processes this data on our behalf.</p>

      <h2>Cookies</h2>
      {memberLogin
        ? <p>Browsing sets no cookies. Only when you sign in, we set cookies that the sign-in needs. They need no separate consent (§ 25(2) TDDDG).</p>
        : <p>This website sets no cookies.</p>}

      {memberLogin && (
        <>
          <h2>When you sign in with Discord</h2>
          <p>Discord tells us your user ID, your name and your profile picture reference. Together with the access that Discord grants us, they are stored encrypted in a cookie in your browser, not in a database of this website. We use them only to show you your own level, rank, XP and achievements. {memberEditEnabled(process.env) && "When you change your profile here, our Discord bot saves the change exactly as if you had made it in Discord: as roles and as texts on your member card, which other members can see. Age and gender are optional. The same goes for events you join or leave here: the host and the other players see it in Discord. Requests go to our team as a private ticket or suggestion in Discord. "}The cookie ends when the sign-in expires or when you sign out. The legal basis is providing the feature you asked for (Art. 6(1)(b) GDPR).</p>
        </>
      )}

      <h2>Leaderboard and streamer cards</h2>
      <p>Members of our Discord server appear on this website only after they switched it on themselves. The leaderboard then shows their server name, rank, level and XP. A streamer card shows their server name, stream link, games, usual times and their own text. The legal basis is their consent (Art. 6(1)(a) GDPR).</p>
      <p>You can withdraw it at any time in the same place. The entry disappears within a few minutes. It also disappears when you leave the server.</p>

      <h2>Discord</h2>
      <p>The Join buttons lead to Discord. From there, the <a href="https://discord.com/privacy" rel="noreferrer">privacy policy of Discord</a> applies.</p>

      <h2>Your rights</h2>
      <p>You can ask us for access to your data, for correction, deletion, restriction or a copy of it, and you can object to its use. Write to the email address above. You can also complain to a data protection authority, for example the one where you live.</p>
    </section>
  );
}
