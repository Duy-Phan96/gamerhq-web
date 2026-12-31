import Link from "next/link";
import { BoxCode } from "../../../components/box-code";
import { BOX_HEIGHT, BOX_PATH, boxCode } from "../../../lib/event-box";

export const metadata = {
  title: "Event box for your website",
  description: "Show the next GamerHQ gaming events on your own website. Copy a few lines, the box keeps itself up to date.",
  alternates: { canonical: "/event-box" },
};

export default function EventBoxPage() {
  return (
    <section className="page">
      <p className="back"><Link className="textlink" href="/streamers">Streamers</Link></p>
      <h1>Our next events on your website</h1>
      <p>Do you stream and have your own website? This box shows your visitors the next three public GamerHQ events. It keeps itself up to date.</p>
      <BoxCode height={BOX_HEIGHT} choices={[
        { label: "Dark", path: BOX_PATH, code: boxCode("dark") },
        { label: "Light", path: `${BOX_PATH}?theme=light`, code: boxCode("light") },
      ]} />
      <h2 className="how">Where it works</h2>
      <ul className="cards">
        <li><h3>Your own website</h3><p>Paste the code where the box should appear. In WordPress on your own web space, use the block “Custom HTML”.</p></li>
        <li><h3>Website builders</h3><p>Look for “Embed” or “HTML”, for example in Wix. Some builders offer it only in a paid plan, such as Carrd from Pro Standard on.</p></li>
        <li><h3>Twitch, Linktree and social media</h3><p>They do not take code like this. Link to <Link className="textlink" href="/week">gamerhq.app/week</Link> instead. That page also has a picture you can post.</p></li>
      </ul>
      <h2 className="how">For your privacy policy</h2>
      <p>The box sets no cookies and does not track anyone. It still comes from our server, so mention it if your website has a privacy policy. You can use this text:</p>
      <p className="notice">This website shows a box with events from GamerHQ (gamerhq.app). To load it, your browser sends your IP address and technical details to the GamerHQ server. The box sets no cookies. More: https://gamerhq.app/privacy#event-box</p>
    </section>
  );
}
