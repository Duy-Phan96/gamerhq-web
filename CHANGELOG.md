# Changelog

All notable changes to GamerHQ Web will be documented in this file.

The project has not published a tagged GitHub release yet. Everything below remains **Unreleased** until a reviewed release candidate is accepted, tagged and accompanied by release notes.

This changelog records product and engineering outcomes. Pull requests and GitHub Issues remain the detailed operational history.

## [Unreleased]

### Public GamerHQ website

- "Join our team" replaces the applications on `/team`: each role has its own button ("Join as an event manager", "Join as a moderator") that picks it in the form. The team still talks to people before it gives a role. Casters are on hold (`ON_HOLD` in `lib/member-requests.ts`): hidden everywhere, and back once the list is empty.
- The ranks show what each one adds: hosting events from Silver, more monster hits from Gold, a boss from Platinum, an own monster from Diamond, card colour and title from Master. The Daily for messages names 2 instead of 10, as in the bot.
- Private messages from the bot have a page of their own, `/me/notifications`, with a button on the home page of My GamerHQ: one
  switch per topic, which messages always come, and a short guide. New topics are off until a member switches them on.
- "Join as a streamer" replaces "Apply as a streamer". The home page has that button and quick links to its sections at the top, and shows the streamers right after the first cards. Our channels on Twitch, YouTube, TikTok and Reddit are linked in the footer and at the end of the home page.
- The benefits for streamers stand out: four with pictures on the home page, all six on "Join as a streamer". Clips, ideas, streamers to team up with and people to play with come first.
- On the home page no text or button lies on the houses any more, and a game without a cover shows only its name there. "About the game covers" in the footer says why covers are missing.
- The app can show Monster Hunt, hit the monster (`/api/app/v1/me/hunt`) and list the running deals (`/api/app/v1/deals`). The
  website itself has no page for either. The privacy page covers both.
- Before a player search starts, the Members page says who hears about it, and the search also appears in the Discord channel of the game.
  Messages on the phone are prepared but off (`PHONE_MESSAGES`), with their privacy texts. Once they are on, the app can
  start a search and turn these messages on (`/api/app/v1/me/looking`, `/api/app/v1/me/looking-alerts`).
- The app learns how often a member can hit the monster per hour, and an event idea beyond the limit of a rank gets a clear answer.
- The home page has new pictures for the three cards and the streamers, and new symbols for XP in the look of the achievement badges.
- The page for an unknown address inside the website shows the header only once.
- Nine kinds of games have a page for people who look for company but have no game in mind yet, such as `/games/kind/co-op`: games for
  a first evening, tips for the group, the next events and all games of that kind. The list of games and every game link to them.
- On the Members page, members can look for players in any game on Steam, not only in the games of our list. The choice shows once the
  bot takes such games.
- Members can create their own invite link for friends at `/me/invite` and see how many of them joined and stayed, never who. The page
  and the link to it stay hidden until the bot offers the links. The privacy page covers them.
- The look back at December 2026 says that voice time, events and XP count from 17 December.
- On phones, the long lists of games are drawn bit by bit, the first picture of a page loads at once, pictures stay on the device for a
  day, and the names of games and the links in the footer are easier to tap.
- Every game has a page of its own with a text about playing it together. "How you find a group" shows pictures and leads to the
  games, the members and the event ideas; the sign-in returns to the page wanted. Numbers of members per game are gone everywhere.
- The leaderboard is off the website for now. The choices of members are kept, and who agreed to be listed can still switch
  it off in their profile.
- The tile of Warframe says that we wait for the permission of its publisher, who has been asked now.
- Members can save or share a picture of an achievement they unlocked, with its badge and their rank. It is drawn in their browser, holds no name and is never offered for hidden achievements.
- `/join/tiktok` and the like lead to an invite of their own for each channel: Instagram, Reddit, TikTok, Twitch, X and YouTube.
- `/event-box` gives streamers a small box with our next public events for their own website. It is the only page other websites may embed.
- `/week` shows the public events of this week, to share as a link or as a picture for social media.
- The privacy page describes Follow for streamers only and names events they host. Say Hi is gone from it, because it was never switched on.
- Members can look back at a month under My GamerHQ, Progress: voice time, events, new achievements and XP, also as a picture without their name.
- Achievements nobody has say “Be the first”. Members can open an event in Discord from their event list, once the bot sends the link.
- `/vision` says what GamerHQ wants to be and what money is used for. `/support` exists only while a donation address is set, which it is not.
- Every announcement has a page of its own with a picture for shared links and a Share button, listed in the sitemap. Old links to
  the news page still work. The pages of games have a picture and a Share button too, with our own drawing and never a cover.
- The page of a streamer links to all their channels and lists their next planned streams. The privacy page and the consent text say so.
- The home page speaks to players instead of explaining the server, shows the games once, folds up the details of ranks and XP and leaves out the vote links. The Dailies there name the monster hunt instead of a post in #hobbies.
- The app no longer shows the Top 100 Legends: its route is gone and the privacy page names only the website.
- Monster Hunter Wilds shows the plain tile, because Capcom does not allow unchanged official pictures.
- Games without a cover show a plain tile with their name instead of a drawing, and say why the cover is missing, for example
  "Cover not shown: waiting for the publisher's permission".
- 15 games show our own drawing instead of their cover, because their publishers do not allow official pictures on fan sites
  without a written yes, for example Warhammer 40,000 and Roblox. The footer has the notices of six more publishers.
- Nine more games show their cover, and all 15 new games have their kinds and their official website. Fallout 76 and Starfield
  show our own drawing again, because their publisher wants a licence first. The footer has the notices that publishers ask for.
- The app gets a stable `key` with every public achievement, never with a hidden one.
- Every public achievement has its own badge. The rim shows how hard it is: bronze, silver or gold, violet for GamerHQ Legend.
- Names and drawings of hidden achievements are no longer part of the code. A member who unlocked one sees the drawing of its category.
- Every open achievement can have a designed picture of its own (`public/achievements`). Until it is there, the drawing stays.
- Pictures for shared links are kept on the server for five minutes, so apps do not wait for the same picture twice.
- The privacy page says what the bot stores for Say Hi and Follow on member cards in Discord.
- New logo: the house with the neon edge in the header, the browser tab, the home screen icon and the pictures of shared links.
  The front row of houses has thin roof edges in the colours of the logo, and lit windows are a clearer yellow.
- Visitors can add a public event to Google Calendar or, as a file, to any other calendar, a weekly one with all its dates. The
  buttons appear once the bot returns how long an event takes.
- Every streamer whose card is on the website has a page of their own to share, with a picture for shared links. Hiding the card
  closes the page too. It lists the streamer's next public events once the bot returns them.
  The privacy page says so.
- The calendar looks back at past public events with game, date and number of sign-ups, once the bot offers `/public/v1/past-events`.
- Every public event has a page of its own with a picture for shared links and a Share button, linked from the calendar, the
  home page and the game pages. An old link says that the event is over and leads to the next one with the same title.
- The privacy page says what the bot keeps when somebody joins through a streamer's invite link.
- `/streamers/apply` and `/team` also take applications from people who are not in our Discord, with a contact: an email address,
  or the Discord sign-in. This form appears once the bot offers `/public/v1/applications`.
  After sending, members read where their application is: in a private channel in Discord, with a button to it. After joining, a link leads on with the application.
- The home page, games, calendar and achievements no longer wait for the bot when the last answer is younger than ten minutes.
  They show it and fetch the new one for the next visitor. News do the same for five minutes.
  Leaderboard and streamers still wait, because a withdrawal counts there.
- The app API returns the member cards to signed-in members (`/api/app/v1/me/members`), and the privacy page says so.
- `/achievements` shows the achievements for thanks last, in the group "Say Thanks", with the note that they give no XP.
- An achievement that no member has says "Nobody has it yet" instead of "0% of members have it".
- The website is dark for everyone who has not chosen light with the night mode switch. Before, it followed the device.
- Games show their real covers on the home page, in the games list, on game pages and on events. Our server fetches them from
  IGDB. Games whose publishers want a written yes first keep our own drawing.
- Games link to their official website instead of Steam. The filters of the games list are one bar, and an empty box shows
  that "Co-op" is off. The filter "On Steam" is gone.
- The event filter leaves out a field when every event has the same players or languages.
- A click on an achievement leads to its entry in the list: from the home page to `/achievements`, from My GamerHQ to the own
  progress, from a member card to either. `/achievements` now also lists achievements that are not hidden and how to get them.
- The event calendar and the events of the member area can be filtered by game, spoken language, kind and free places, in the member area also by host and player.
- The home page and My progress show first what earns XP and how much, then the ranks. Every rank has its own badge and can
  be chosen: it shows its steps with level and XP, and what the rank brings. Members see where they are.
- My GamerHQ appears at once and fills in part by part, instead of waiting for the slowest answer of the bot. Every page of
  the member area shows a placeholder right after a click.
- My profile follows the order of the member card. Members pick their games on the Games page instead.
- Hidden achievements a member unlocked are marked, and the end of the list shows how many are left to discover.
- New page `/achievements`: how many hidden achievements there are, which ones have been found and how many percent of the
  members have them, once the bot returns them. My progress shows it for every
  achievement, and the member's own unlock date and time.
- Home page and event calendar show a picture for every game and event. The most chosen games, all games and all events are
  links, and the three ways to play have buttons: find a game, open Discord, see all events.
- The totals of the last seven days say what they count and stay hidden until a week has enough to tell.
- The list of games has filters (kind, co-op, on Steam), a drawing for every game and a link to Steam or to the official
  website. A link can open the list with one game (`/games?q=Valheim`).
- New public pages for the most played games (`/games/<game>`): how many members play it, what else they play, the next
  events and how to find a group. Only from 10 members on and without names, once the bot returns the numbers.
- A shared `gamerhq.app/join` shows the GamerHQ picture and text instead of Discord's preview; people still go straight to Discord.
- Search results say what a page is about: clearer titles and descriptions for the home page, games, events and `/vote`,
  and the home page tells search engines the name and logo of the website.
- The home page shows the most chosen games and the totals of the last seven days, once the bot returns them.
- The home page shows how many people are online on the Discord server; the more, the more windows are lit. News moved up,
  achievements stand next to the ranks, and the links to vote for the server are on the page and in the menu.
- My GamerHQ opens with the rank, the Dailies, the last unlocked and the nearly finished achievements, then events,
  players, news and the links to vote.
- The game night vote (`/me/vote`) is gone. The page `/vote` for server lists stays.
- Joining or leaving an event is shown as done as soon as it is saved, without a note that Discord follows.
- The app API returns the Top 100 Legends to signed-in members, and the privacy page says so.
- The app API returns the owner's announcements for the News tab of the app.
- The app API lets members change their own texts, games and platforms.
- My progress shows today's Dailies and the XP history, My GamerHQ how many Dailies are done, once the bot returns them.
- New page `/me/streamer`: streamers edit their card and choose whether the website shows it, once the bot returns it.
- New page `/news` with the owner's announcements, the latest three on the home page and a link in the footer, once the bot returns them.
- The streamer pages say "Join or organize events with us".
- New page `/me/legends`: signed-in members see the Top 100 Legends, once the bot returns them.
- `/team` names the positions whose applications are paused.
- The streamer pages invite every streamer and no longer mention the size of a channel.
- New page `/team`: casters, event managers and moderators apply on the website, like streamers.
- Events and streamer cards show the spoken languages with flags, once the bot returns them.
- New page `/streamers/apply`: streamers apply on the website after signing in with Discord. The
  sign-in leads back to the page, and the team answers in the same private chat as before.
- The home page no longer names level 100 as the end: since the bot's RC57 there is no level cap.
- New GamerHQ brand: the house with headphones and a lit window as logo, app icon and share picture,
  houses in the evening on the home page, one new font (Hanken Grotesk), and calmer rank and achievement colours.
- On phones the bar with unsaved profile changes fits in one row. The home page has one filled join button.
- Night mode switch in the top bar, on every page and on phones. It remembers the choice.
- Calmer look after Material Design 3, light or dark like the visitor's device: one blue instead of
  neon gradients, one font, rounded lists and buttons. Colours are roles in one place, ready for a new brand.
- Simpler navigation: four public pages and My GamerHQ on top, ranks and FAQ in the footer. The member area has a
  rail on the left, on a phone a bar at the bottom with "More".
- The home page shows the next public events right at the top.
- Every achievement has its own picture, in the gallery and on member cards, and every one in
  the gallery has a progress bar. Voice achievements count in hours, like their description.
- Phones and tablets get a menu button; before, half of the navigation and the sign-in were
  off-screen. Long names and labels no longer get cut off or overlap on member cards.
- Until our fonts are loaded, a system font of the same width is shown, so pages no longer
  jump on laptop-sized windows.
- New page `/vote` with links to vote for the GamerHQ server on Top.gg and Discords.com.
- "Vote" in the member menu is now "Game night vote", and the page says what the vote decides.
  `npm run check:site` also votes, changes the vote and takes it back.
- The member menu takes two rows on a phone instead of three.
- Laptop-sized windows keep more space at the left and right edge.
- Shared links show a large preview picture. Search engines get `robots.txt`, a sitemap and
  canonical addresses; browsers get a `favicon.ico` and a home screen icon.
- The home page names the real number of games. The sign-in, leaderboard and FAQ texts
  mention what now works on the website.
- `npm run check:site` opens every page in a browser as phone, tablet and desktop. It runs in
  *Web checks*, and *Site check* runs it against gamerhq.app.
- New public landing page: how to play together, ranks, Dailies, games, streamers and FAQ.
- Sharp GamerHQ emblem and tab icon, redrawn from the approved branding.
- `/join` redirects to the public Discord invite and never to another host.
- `/calendar` lists the public events of the next two weeks in the visitor's time zone,
  `/games` is the searchable game library. Both read the bot's read-only public API
  and stay usable while it is off or unreachable.
- `/streamers` shows the cards of streamers who chose to appear on the website.
- `/leaderboard` lists the members with the most XP who chose to appear on the website.
- `/me` shows signed-in members their own level, rank, XP and achievements. The
  Discord sign-in asks only for the identity. Off unless `GAMERHQ_MEMBER_LOGIN_ENABLED=true`.
- `/api/app/v1` lets the GamerHQ mobile app sign in with Discord and read the member's
  progress and the public events. Off unless `GAMERHQ_APP_API_ENABLED=true`.
- The app API also serves streamer cards and the member's own profile choices, achievements
  and events, and lets the app join and leave events.
- `/me/profile` lets signed-in members choose games, platforms, hobbies and notifications,
  edit their member card with a live preview and decide about the public leaderboard. The
  bot applies every change. Off unless `GAMERHQ_MEMBER_EDIT_ENABLED=true`.
- `/me/events` lets signed-in members join, skip or leave events, answer invitations and
  switch reminder messages. Same switch as the profile.
- `/me/requests` lets signed-in members open a support ticket, suggest events, games and
  improvements, and apply for open team positions. Same switch as the profile.
- `/me` is a personal home: next events, invitations, who is looking for players in the own
  games, and the level. `/me/progress` adds an achievement gallery that shows what is closest
  to done. `/me/games` has a page per game with its events, players and Discord channel.
- `/me/vote` lets members vote once a week for the next game night. Only counts are shown.
- `/me/members` lets signed-in members browse member cards, filter them by game and platform,
  and hide their own card. Same switch as the profile.
- Members can show for a few hours that they look for players in one of their games; the
  member list puts them first.
- Saving the profile shows what is being saved and how far it is.
- The signed-in area has a link that opens Discord in a new tab.
- The privacy policy covers the member area, member cards and our own YouTube uploads. The
  legal notice can also show a phone number and a tax number.
- `/legal-notice` and `/privacy` show the operator's details from the server settings.
  They stay hidden until every detail is set.
- **Website release** workflow: the owner starts `status`, `deploy` or `rollback` for
  Staging or Production. Production accepts only the version that runs on Staging. See `docs/WEBSITE_RELEASE.md`.
- The Skill dashboard and its Discord login are off by default. Set
  `GAMERHQ_DASHBOARD_ENABLED=true` to keep using them, for example on staging.
- Next.js 16.5.3, which includes the December 2026 security release.

### Event Manager attendance planning

- Signed-in members can open My Events to review invitations and save attendance
  across two or four weeks of sessions through the installed Skill.
- Member access checks Discord guild membership and permits only member operations.
  Organizers continue to use the existing Skill management page.
- Requires Event Manager 0.1.2 and its companion Host adapter. Live Web connectivity
  remains tracked in GamerHQ #166.

### Event Manager 0.1.1 compatibility

- Display the Skill's first event, next session and upcoming sessions separately
  in its declared time zone.
- Show permanent membership, invitations and recorded participation separately.
  Keep status changes, edits and session cancellation behind the existing
  Host-authorized and revision-checked collection operations.
- Keep existing 0.1.0 responses readable. Live Web acceptance still needs the
  private Host connectivity path tracked in GamerHQ #166.

### Added

- Event Manager candidate catalog entry with explicit preview-only availability;
- generic collection revision bindings for edits/deletes, fresh-preview confirmation and retry-stable creation IDs;
- accessible checkbox groups for independently selectable options such as seven weekdays;
- visible Skill health details and unavailable states for unsupported update/uninstall/history APIs.

- server-side Discord OAuth with state, PKCE and encrypted HttpOnly sessions;
- server-side manageable-guild authorization and Host intersection;
- live My Servers, server dashboard, My Skills and Skill-detail flows;
- Marketplace catalog separated from authoritative Runtime state;
- capability review and per-guild Add-to-Server for Host-available Skills;
- configure-before-enable lifecycle and reviewed enable/disable controls;
- generic Management UI Schema V1 document rendering;
- revision-safe configuration writes and conflict handling;
- schema-driven collection create, validate, read, edit, pause/resume and delete flows;
- live Discord channel and role selectors;
- schema-driven schedule modes, hints, presets and constraints;
- immutable Marketplace package provenance and availability rules;
- reviewed Awin Affiliate preview metadata;
- project status, strategic roadmap and documentation index;
- deterministic npm lockfile and `npm ci` baseline;
- weekly grouped Dependabot maintenance for npm and GitHub Actions with normal review and full Web Checks;
- automated authentication, authorization, Marketplace and management-policy tests;
- direct server-action coverage for absent sessions, unauthorized guilds and successful revalidation paths;
- bounded Discord API timeout and transport-failure regression coverage;
- ESLint Core Web Vitals and TypeScript quality gate;
- contribution and release-governance guidance;
- responsible vulnerability-reporting, data-handling, secret-management and incident-response policy;
- reusable pull-request evidence template for ownership, security, validation and release impact;
- self-hosted Next.js standalone Docker baseline with loopback-only Compose example;
- public minimal `/api/health` liveness endpoint carrying the accepted web release identifier;
- private container-side production preflight for configuration, Host authentication and empty-scope contract verification;
- reusable production HTTP smoke for public pages, authentication redirects, secure OAuth cookies and logout behavior;
- deployment, rollback and manual release-acceptance documentation;
- reusable web release checklist;
- user-safe loading, route-error, global-error and not-found states.

### Changed

- the user dashboard now aggregates live Host-backed Skill totals instead of mock counters;
- primary navigation now contains only globally valid routes and no longer assumes a hard-coded guild;
- Progression is represented as its reviewed external package rather than built-in Host code;
- server actions route schema, lifecycle and Marketplace decisions through tested policy and orchestration helpers;
- Discord OAuth token, profile and guild requests now use a bounded configurable timeout;
- trusted Host API requests now use a bounded configurable timeout;
- Discord and Host transport failures are normalized to stable user-safe states;
- the Host API client avoids TypeScript parameter properties so the lightweight Node test runner can load it directly;
- the generic configuration renderer remounts on authoritative revision changes instead of resetting state synchronously inside an effect;
- the reviewed production dependency baseline now uses Next.js and `eslint-config-next` 16.4.3 plus React and React DOM 19.3.1; ESLint remains cleanly pinned to 9.39.5 until the complete upstream plugin chain supports ESLint 10 without peer overrides;
- Web Checks now use `actions/checkout@v7` and `actions/setup-node@v7`, keeping the CI action runtime aligned with the repository's Node.js 24 baseline;
- CI now requires install, lint, typecheck, tests, production build, Compose validation, production-container build, security-header checks, container health, production HTTP/authentication smoke and private-network preflight smoke testing;
- all local environment-file variants are ignored except the committed `.env.example` template.

### Removed

- unused prototype fixture data that no longer backed any live route;
- deferred Account and Developer placeholder routes from the Alpha surface; both remain future roadmap ideas rather than partially exposed product pages.

### Fixed

- blocked an OAuth return-path edge case involving backslash normalization to an external origin;
- kept logout navigation relative so a standalone container's internal listener origin cannot escape into the browser `Location` header;
- corrected Marketplace provenance drift for Progression;
- prevented reviewed-but-not-accepted Awin integration work from appearing installable in the current Host release;
- escaped invalid JSX copy discovered by the new lint gate;
- corrected the live-dashboard platform-client scope that initially failed TypeScript validation;
- prevented stalled Discord or private Host connections from holding web requests open indefinitely.

### Security

- regression coverage protects session encryption, token tampering, minimum secret length and constant-time equality behavior;
- regression coverage protects Discord owner, Administrator and Manage Server authorization policy;
- server-action tests verify missing sessions and unauthorized guilds fail before Host reads or writes;
- schema-declared Management contracts remain server-resolved rather than browser-selected;
- preview-only Marketplace entries remain non-installable;
- lifecycle tests protect configure-before-enable and missing-capability blocks;
- production responses apply CSP, frame denial, MIME protection, restricted referrer/capability policy, same-origin isolation headers and HSTS;
- Discord timeout/network failures do not expose access tokens, authorization headers, socket details or internal addresses;
- Host timeout and network errors do not expose socket, address or internal transport details to users;
- production HTTP smoke verifies local unauthenticated redirects, PKCE authorization parameters, secure OAuth cookie flags, logout cookie expiry and response-level secret non-exposure;
- production preflight proves that invalid Host credentials receive HTTP 401 and an authenticated empty guild scope returns no server data;
- production preflight rejects loopback Host origins, weak secrets, invalid timeout settings and placeholder release identities without printing secret values;
- the deployment topology keeps the application container on loopback behind an HTTPS reverse proxy and reaches the Host API through a private network;
- production credentials remain runtime-only and excluded from Docker build context and source control.

## Release process

When the first release is accepted:

1. move the relevant Unreleased entries into a dated version section;
2. record the exact commit and compatibility baseline;
3. create matching GitHub release notes and tag;
4. retain any unfinished work under Unreleased;
5. do not infer Host or Skill deployment from the web release.
