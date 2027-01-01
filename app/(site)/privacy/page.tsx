import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { readOperator } from "../../../lib/legal";
import { getOpenPositions } from "../../../lib/public-data";
import { PHONE_MESSAGES } from "../../../lib/member-cards";
import { memberEditEnabled, memberLoginEnabled } from "../../../lib/public-site";

export const metadata = { title: "Privacy policy", robots: { index: false } };

export default async function PrivacyPage() {
  await connection();
  const operator = readOperator(process.env);
  if (!operator) notFound();
  const memberLogin = memberLoginEnabled(process.env.GAMERHQ_MEMBER_LOGIN_ENABLED);
  const memberEdit = memberEditEnabled(process.env);
  const openPositions = memberEdit ? await getOpenPositions() : null;
  const streamersJoin = Boolean(openPositions?.streamer);
  return (
    <section className="page legal">
      <h1>Privacy policy</h1>
      <p>We collect as little as possible: no tracking, no advertising networks, no analytics and no content loaded from other companies. Updated in December 2026.</p>

      <h2>Who is responsible</h2>
      <address>
        {operator.name}<br />
        {operator.street}, {operator.city}, {operator.country}<br />
        Email: <a href={`mailto:${operator.email}`}>{operator.email}</a>
      </address>

      <h2>When you open this website</h2>
      <p>Your browser sends your IP address and technical details such as the page you want. Our server needs them to answer. We keep no access log. If something fails, a short technical error message can be stored until newer messages overwrite it. The legal basis is our legitimate interest in running a secure website (Art. 6(1)(f) GDPR).</p>
      <p>The website runs on a server of {operator.hosting}, which processes this data on our behalf (Art. 28 GDPR).</p>
      <p id="event-box">Some streamers show a box with our next events on their own website. When you open such a page, your browser loads the box from our server and sends it the same data. We use it only to deliver the box and do not store which website you were on. The box sets no cookies and does not recognise you. The legal basis is our legitimate interest in making our events known (Art. 6(1)(f) GDPR).</p>

      <h2>Cookies</h2>
      {memberLogin
        ? <p>Browsing sets no cookies. If you use the night mode switch, one cookie remembers light or dark for a year. When you sign in, we set two more cookies that the sign-in needs: one for the way to Discord and back, for ten minutes, and one that keeps you signed in until the access from Discord expires, usually after seven days, or until you sign out. They need no separate consent (§ 25(2) TDDDG).</p>
        : <p>Browsing sets no cookies. If you use the night mode switch, one cookie remembers light or dark for a year. It needs no separate consent (§ 25(2) TDDDG).</p>}

      {memberLogin && (
        <>
          <h2>When you sign in with Discord</h2>
          <p>Discord tells us your user ID, your names and your profile picture reference. Together with the access that Discord grants us, they are stored encrypted in a cookie in your browser, not in a database of this website. With them, our Discord bot shows you your own level, rank, XP and achievements, your Dailies and when you earned XP. The legal basis is providing the feature you asked for (Art. 6(1)(b) GDPR). You can also remove our access in Discord under Settings, Authorized Apps.</p>
        </>
      )}

      {memberEdit && (
        <>
          <h2>What you do in the member area</h2>
          <p>Our Discord bot saves your choices as if you had made them in Discord. The legal basis is providing the features you use (Art. 6(1)(b) GDPR). For age group and gender, which are optional, it is your consent (Art. 6(1)(a) GDPR). You withdraw it by choosing “Prefer not to say”.</p>
          <ul>
            <li>Profile: games, platforms, hobbies and optional details become roles. Your texts appear on your member card. Other members can see both.</li>
            <li>Events: the host and the other players see in Discord that you take part.</li>
            <li>Requests: your ticket, idea or application goes to our team in Discord.</li>
            {streamersJoin && <li>Joining as a streamer: our bot stores the link to your channel and when you joined, and prepares your streamer card with that link. Only you see this draft until you post it. Our team already gets your name and the link in a private message when you join. You get the Streamer role, which others in our Discord can see, and the bot greets you by name in the forum for streamers and our team.</li>}
            <li>Looking for players: other signed-in members see your name, your game and the end time, here and in our app. For many games they also appear in the game&apos;s channel in our Discord, and members who picked the game can get a ping there. {PHONE_MESSAGES && "Members who asked for it can get a message on their phone, which names the game but not you. "}The search ends at the time you chose, or when you stop it.</li>
          </ul>
          {streamersJoin && <><p>If our team takes the Streamer role away from you, the bot keeps a note of that and of who decided it while you are on the server, so that you cannot simply join again. The legal basis is our legitimate interest in a safe community (Art. 6(1)(f) GDPR).</p>
          <p>When you leave the server, we automatically delete your channel link, the date you joined as a streamer, your draft, your streamer card, your card in the search for other streamers, the message to our team and any note about a removed role. Copies in our backups are gone after 14 days. The greeting, a marker that you were greeted, your own invite link with its numbers, your own posts, events you hosted and earlier applications stay until you ask us to <Link href="/delete-data" prefetch={false}>delete your data</Link>.</p></>}

          <h2>Member cards</h2>
          <p>Signed-in members of our Discord can see member cards here and in our app: server name, texts, games, platforms, rank, level, achievements and the month of joining. Visitors without sign-in cannot. The Top 100 Legends show signed-in members here the server name, place and level of members with the highest rank. Signed-in members see here who hosts an event and which members with a visible member card take part. We have a legitimate interest in helping members find each other (Art. 6(1)(f) GDPR). You can object at any time without giving a reason: press “Hide my card” on the Members page. It then applies here and in our app. That also removes your name from the Top 100 Legends.</p>
        </>
      )}

      {memberEdit && (
        <>
          <h2 id="app-hunt-deals">Monster Hunt and deals in our app</h2>
          <p>Monster Hunt and deals are not in the Google Play version yet.</p>
          <p>Monster Hunt: a hit in the app counts as if you had made it in Discord. Our bot stores when you hit, your damage and the XP you get. Other members who can open the Monster Hunt channel see your server name and your damage in the list of last hits, in the app and in Discord. If you hide your member card, the app shows your hit without your name. The legal basis is providing the feature you use (Art. 6(1)(b) GDPR).</p>
          <p>Deals: they are advertising and labelled as such. We do not store which deals you open. When you open one, the privacy policy of the shop applies, and the link tells the shop that you come from GamerHQ.</p>
        </>
      )}

      {memberEdit && PHONE_MESSAGES && (
        <>
          <h2 id="app-player-messages">Messages about player searches in our app</h2>
          <p>In our app you can ask for a message when somebody looks for players in one of your games. This is voluntary and off until you turn it on. You get at most one message in 30 minutes and five a day. You can turn them off in the app at any time. The legal basis is your consent (Art. 6(1)(a) GDPR and § 25(1) TDDDG).</p>
          <p>For this, our bot stores your Discord user ID, the address of your phone for messages (push token), the language of the app and the time of its last contact. We delete them when you turn the messages off, when you leave our Discord server, when you ask us to, and when the app has not contacted us for 60 days. To keep to the limits and to notice phones that no longer take part, the bot also remembers for a while who started a search for which game, who got a message and when. This is only in its working memory, not in our database.</p>
          <p>The messages reach your phone through Firebase Cloud Messaging from Google. Google receives the push token and the text of the message and processes them on our behalf (Art. 28 GDPR), also in the USA and other countries outside the EU. Google takes part in the EU-U.S. Data Privacy Framework (Art. 45 GDPR). Where that does not apply, the standard contractual clauses of the EU do (Art. 46 GDPR). To deliver messages, Firebase also gives the app on your phone an ID of its own. The text names the game, never the member who is looking.</p>
        </>
      )}

      {openPositions && (
        <>
          <h2 id="applications">Applications without joining our Discord</h2>
          <p>You can apply {streamersJoin ? "" : "as a streamer or "}for the team without being a member of our Discord. We then receive your answers and a way to reach you: your email address, or your Discord name and user ID if you signed in. Only the people in our team who decide about applications can see them, in a private area of our Discord server. Discord therefore processes them too, also in the USA. We use them only to handle your application and to answer you. The legal basis is Art. 6(1)(b) GDPR.</p>
          <p>To stop mass submissions, our server remembers the IP address of an application for up to one hour, only in its working memory. The legal basis is our legitimate interest in a working form (Art. 6(1)(f) GDPR).</p>
          <p>We delete your application and your contact details no later than three months after our answer, or earlier if you ask us to. If you join the team or become one of our streamers, we keep what we need for working together.</p>
        </>
      )}

      <h2>Leaderboard and streamer cards</h2>
      <p>Members of our Discord server appear on the public pages only after they switched it on themselves. We have taken the leaderboard off the website for now. We keep the choice of members who switched it on, but nobody sees an entry. A streamer card shows their server name, stream link, links to their other channels, games, languages, usual times, planned streams and their own text. Each streamer card also has its own page that can be shared. It can show the streamer&apos;s next public events. Apps where someone shared the link may keep its preview for some time. The legal basis is their consent (Art. 6(1)(a) GDPR).</p>
      <p>You can withdraw it at any time in the same place. The entry disappears within a few minutes. It also disappears when you leave the server.</p>

      <h2 id="app">Our app “GamerHQ”</h2>
      <p>The app shows the same data as this website. The app has no analytics and no tracking. The only advertising is the deals, which are labelled. Monster Hunt and deals are not in the Google Play version yet. Events, streamers and news work without a sign-in. Like a browser, the app sends your IP address to our server, which needs it to answer.</p>
      <ul>
        <li>Sign-in: you sign in with Discord in your phone&apos;s browser. Discord tells us your user ID, your names and your profile picture reference. The app then receives an encrypted access key. It is stored only on your phone, not in a database of ours, and works until the access from Discord expires, usually after seven days. When you sign out, the app deletes it.</li>
        <li>What you do in the app: if you change your profile or join an event, our Discord bot saves it as if you had done it in Discord.</li>
        <li>Your profile picture: the app loads it directly from Discord. Discord sees your IP address when it does.</li>
        <li>Only on your phone: event reminders and the list of members you hide. We never receive them, and the hidden members do not learn about it. They are gone when you uninstall the app.</li>
        <li>Reports: if you report a member card or a streamer, your phone opens an email to us that you send yourself. We then receive your email address and what you write, and use them only to check the report and to answer you. Our mailbox is with Microsoft (Outlook). We delete the report no later than three months after the case is closed.</li>
      </ul>
      <p>The legal basis is providing the features you use (Art. 6(1)(b) GDPR). For reports and the technical connection it is our legitimate interest in a safe community and a secure service (Art. 6(1)(f) GDPR). If you install the app from Google Play, the <a href="https://policies.google.com/privacy" rel="noreferrer">Google Privacy Policy</a> applies to the store. You can <Link href="/delete-data" prefetch={false}>ask us to delete your data</Link> with or without the app.</p>

      <h2 id="say-hi-follow">Follow on streamer cards in Discord</h2>
      <p>Members can follow a streamer only if the streamer allows it. Followers then get a private message when the streamer joins or hosts a public event, never for a private one. The bot stores who follows whom and since when, and which of the streamer&apos;s events it has already announced. Streamers see how many members follow them, but not who. They can turn this off at any time, which removes all their followers. A follow also ends when the member or the streamer leaves the server.</p>
      <p>Only our bot stores this data, and Discord delivers the messages. The legal basis for being followed is the streamer&apos;s consent (Art. 6(1)(a) GDPR). For following someone it is providing the feature you use (Art. 6(1)(b) GDPR).</p>

      <h2 id="bot-messages">Private messages from our bot</h2>
      <p>On the Notifications page in My GamerHQ you choose what our bot writes to you about in Discord: new events, giveaways, gaming news and gaming deals. Messages about deals are advertising and can contain partner links that earn us a commission. You get messages on a topic only after you switch it on.</p>
      <p>The bot stores which topics you switched on. You can switch each one off on the same page at any time. The messages then stop and the bot deletes that choice. It deletes all of them when you leave the server. If you turn off event reminders, the bot remembers that too.</p>
      <p>Only our bot stores this data, and Discord delivers the messages. The legal basis for the topics you switch on is your consent (Art. 6(1)(a) GDPR). For event reminders it is providing the event you joined (Art. 6(1)(b) GDPR).</p>

      <h2>Discord</h2>
      <p>The Join buttons lead to Discord. From there, the <a href="https://discord.com/privacy" rel="noreferrer">privacy policy of Discord</a> applies. Discord also processes data in the USA.</p>
      <p>If you join via a streamer&apos;s invite link, our bot keeps your user ID for up to 7 days to count who stays. The team sees only numbers.</p>
      <p>If you create your own invite link for friends, our bot keeps your user ID, the link and weekly totals until you leave the server. Then it deletes the link too. If you join via a friend&apos;s link, it keeps your user ID for up to 7 days to count who stays. Your friend sees only numbers, never names. If you are the only one who joined, they can still work out that it was you.</p>

      <h2 id="youtube">Our YouTube uploads</h2>
      <p>With our internal app “GamerHQ YouTube” we upload our own videos to our own YouTube channel. The app uses YouTube API Services. Only the operator of GamerHQ connects a Google account to it. Visitors and members never do, and we receive no Google data about them.</p>
      <ul>
        <li>What the app accesses: only the permission to upload videos to our own channel. For each upload we store the video ID, the publishing date and whether it worked.</li>
        <li>How we use it: only to publish our videos and to check that the upload worked. Not for advertising, not to train AI models.</li>
        <li>Who receives it: nobody besides Google. We do not sell or share it.</li>
        <li>How it is protected and deleted: the access key is stored encrypted on our own server, which only the operator can reach, and is sent only over encrypted connections. We delete it when the app is no longer used or the access is withdrawn. Backups that contain it are replaced after 14 days.</li>
      </ul>
      <p>The access can be withdrawn at any time in the <a href="https://myaccount.google.com/permissions" rel="noreferrer">Google security settings</a>. For YouTube, the <a href="https://policies.google.com/privacy" rel="noreferrer">Google Privacy Policy</a> and the <a href="https://www.youtube.com/t/terms" rel="noreferrer">YouTube Terms of Service</a> apply. Write to the email address above with questions, complaints or a request for deletion.</p>

      <h2>How long we keep data</h2>
      <p>{memberLogin ? "This website itself stores nothing about you besides the cookies in your browser. What our Discord bot stores" : "This website itself stores nothing about you besides that cookie in your browser. What our Discord bot stores about members"} is kept while you are a member. When you leave the server, your card texts and your choices for this website are deleted. Your XP, level and achievements stay, so that you can go on if you come back. Requests stay as long as we need them to handle them. You can ask us to delete the rest at any time: <Link href="/delete-data" prefetch={false}>Delete your data</Link>.</p>

      <h2>Your rights</h2>
      <p>You can ask us for access to your data, for correction, deletion, restriction or a copy of it, and you can withdraw a consent at any time for the future. <strong>You can object to any use that is based on our legitimate interest (Art. 21 GDPR).</strong> Write to the email address above. You can also complain to a data protection authority, for example the one where you live. You do not have to give us any data, but without the sign-in the member area does not work. We make no automated decisions about you.</p>
    </section>
  );
}
