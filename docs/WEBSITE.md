# GamerHQ website guide

The public community website at `/` and the member area under `/me`. The Skill dashboard in
this repository is a separate, frozen product ([PROJECT_STATUS.md](PROJECT_STATUS.md)).

```text
Browser → this Next.js server → private network → public API in the bot → Discord, SQLite
```

The browser never talks to the bot and never sees a secret or a Discord token. The website
has no database: the bot stays the only place that stores or changes community data.

## Pages

| Path | What it shows | Data | Code |
| --- | --- | --- | --- |
| `/` | Landing page with the number of people online, next events and news | Built in, bot, and the online number of the Discord invite (`lib/discord-online.ts`, includes bots; left out while Discord does not answer). Most chosen games and the totals of the last days from `/public/v1/pulse` (`lib/community-pulse.ts`, `components/community-numbers.tsx`); each game links to its page or to the list of games. The totals of the last days appear only once at least two of them are worth telling (`BUSY`: 50 hours, 25 achievements, 3 events; owner 2026-12-25) | `app/(site)/page.tsx`, `lib/site-content.ts`, `components/houses.tsx` |
| `/join` | Redirects to the Discord invite. Programs that draw link previews (`isLinkPreview`) get a small page with our own picture, because Discord's preview names the number of members | `GAMERHQ_DISCORD_INVITE_URL` or the built-in invite | `lib/public-site.ts` |
| `/join/<channel>` | The same for one channel, such as `/join/tiktok`, with a Discord invite of its own, so Discord counts how many people it brings. A channel without an invite and unknown names use the normal invite. The website counts nothing | the invites in `lib/join-links.json` | `lib/join-links.ts` |
| `/vision` | What GamerHQ wants to be and what money is used for, without amounts | Built in | `components/money-order.tsx` |
| `/support` | Way to donate. A 404 while `GAMERHQ_DONATION_URL` is empty; nothing links to it then | `GAMERHQ_DONATION_URL` | `lib/donations.ts` |
| `/week` | Public events from now to Sunday (Berlin), with a Share button and **Save as picture**: an upright picture of 1080 × 1350 for social media, drawn on the server from titles, games and times, without covers and names. The bot does not send events that are over, so save the picture on Monday to have the whole week | bot | `lib/event-week.ts`, `components/week-picture.tsx` |
| `/calendar` | Public events of the next 14 days, counts only. Visitors can filter by game, spoken language, kind and free places, like members on `/me/events`, who can also filter by host and player (players only with a visible member card); a field shows only while it changes the list, and an event without a language counts as English | Bot | `lib/public-data.ts`, `components/event-filter.tsx`, `lib/event-filter.ts` |
| `/calendar`, "Past events" | Public events that took place, below the calendar: game, date and how many signed up, never names. The bot does not store who really came, so the page never says "took part". Dates with the same title are one entry, with a link to the next date. Hidden until there are three (`ENOUGH`) and while the bot does not offer `/public/v1/past-events` | Bot | `lib/past-events.ts`, `components/past-events.tsx` |
| `/calendar/<title>-<day>` | One public event: time, game, languages, number of players, Share button. No names, like the calendar. The address is made from title and day in Berlin, because the bot names no public IDs. An address that is not in the calendar never says whether such an event exists. Not in the sitemap and `noindex` | Bot | `lib/event-pages.ts`, `app/(site)/calendar/[event]/`, `components/share-picture.tsx` |
| `/calendar/<title>-<day>/event.ics` | The same event as a file for Apple Calendar, Outlook and others; its page also links to Google Calendar. A weekly event in Berlin time becomes a series until its last date, one in another zone only its next session. The page offers both once the bot returns `minutes` (and `repeat`). A skipped session of a series stays in the calendar of the visitor | Bot | `lib/event-file.ts` |
| `/event-box`, `/event-box/embed` | A box with the next three public events for the websites of streamers, with the code to copy. The box is a finished page without cookies, sign-in, covers (publishers allowed them for our website only) or names. It is the only address other websites may embed (`boxHeaders`): never add anything to it that needs a sign-in, and never loosen the headers of another page for it. The privacy page describes it | Bot | `lib/event-box.ts`, `app/event-box/embed/route.ts`, `components/box-code.tsx` |
| `/games` | Game library with search and filters (kind, co-op), pictures and a link to the official website. `?q=<name>` opens it with one game | Bot, otherwise `lib/game-library.json`; kinds, co-op and links from `lib/game-info.ts` | `lib/public-data.ts`, `components/game-browser.tsx` |
| `/games/kind/<kind>` | A page per kind of game (co-op, survival, shooter, RPG, MMO, horror, party, strategy, simulation): three games for a first evening, tips, the next events and all games of that kind. No numbers of members. A kind needs at least six games and texts of its own, else it has no page; add a kind in `lib/kind-pages.ts` | Bot for games and events; kinds from `lib/game-info.ts` | `lib/kind-pages.ts`, `components/kind-links.tsx` |
| `/games/<game>` | Every game of the bot's list: what it is, what playing it with others looks like, how to find a group (links to the member area, sign-in returns to the page wanted) and the next events. No numbers of members, here or in any other list of games (owner 2026-12-30). A game without a text in `lib/game-texts.ts` has a shorter page that asks search engines to stay out and is not in the sitemap, because pages that only differ in the name are rated as spam: add a text for every new game | Bot: `/public/v1/games`, `players` only for the order of the list; texts from `lib/game-texts.ts` | `lib/game-pages.ts`, `app/(site)/games/[game]/page.tsx` |
| `/join/games` | Joining the Discord server with games already chosen; `?pick=<game>` fills in one. Discord asks for `guilds.join`, only on this way (`/api/auth/discord/join`), and returns to the address of the normal sign-in. The callback hands the token to the bot once (`PUT /public/v1/join`) and keeps nothing: no session starts. The choice and the result travel in sealed cookies of ten minutes. While the bot sends no `id` in `/public/v1/games`, nothing links here and the page leads to `/join`. Such joins do not count for links of friends, streamers or channels. The rules on the page are a short form of `#rules`: change both together | Bot, changes too | `lib/join-games.ts`, `components/join-games.tsx` |
| `/streamers` | Streamers who agreed to appear. `/leaderboard` is off for now; to bring it back, revert the change that removed it | Bot | `lib/public-data.ts` |
| `/streamers/<channel>` | One streamer card with a Share button, only while its streamer shows it on the website. `noindex`, because search engines keep copies longer than a consent may last. The address is the name of the channel, so it survives a new server name. The next events appear once `/public/v1/streamers` returns `events`. Other channels (known networks only) and the next planned streams come from `links` and `nextStreams` | Bot | `lib/streamer-pages.ts`, `app/(site)/streamers/[streamer]/` |
| `/achievements` | The achievements that are not hidden, with how to get them, the ones for thanks last because they give no XP (`groupsOf`); below, how many are hidden, which of those were found and the share of members who have each. No names, no dates (owner 2026-12-24), and never a hint, picture or emoji that gives a hidden one away. Every achievement on the website links to its entry here or in `/me/progress` (`anchorOf`, `components/go-to-entry.tsx`; owner 2026-12-25) | Bot, `/public/v1/achievements`; until it sends `achievements`, the ones in `lib/site-content.ts` | `lib/achievement-discoveries.ts` |
| `/streamers/apply` | "Join as a streamer" (owner 2026-12-31: not "Apply", because streamers are not a team role). Streamer application: public link to promote, members of the server sign in with Discord and get the same private chat as *Apply as Streamer*. Others leave an email address or sign in (owner 2026-12-28), once the bot offers `/public/v1/applications`. Below the form: the four steps after an application. They describe what the bot and the team really do (`docs/STREAMER_HUB.md` in the GamerHQ repository), so change them together | Bot, changes too | `components/streamer-form.tsx`, `lib/streamer-application.ts` |
| `/team` | Applications as caster, event manager or moderator, with one link to promote. Only positions that are open in Discord can be picked | Bot, changes too | `components/team-form.tsx`, `lib/team-application.ts`, `components/application-steps.tsx` |
| `/news/<ID>` | One announcement with a Share button, in the sitemap. The address is the ID of the bot, which survives an edit. An announcement that was deleted or is older than the last 20 is a 404 that leads to all news | Bot | `lib/news-pages.ts`, `app/(site)/news/[news]/` |
| `/news` | The owner's announcements that the bot sent to `#announcements` (owner 2026-12-24); the latest three are on the home page. Links to it appear only while there are news | Bot | `lib/public-data.ts`, `lib/news-text.ts`, `components/news-text.tsx` |
| `/vote` | Links to vote for the server on Discord server lists. Keep them equal to `data/support/links.json` in the bot repository | Built in | `lib/site-content.ts` |
| `/legal-notice`, `/privacy`, `/delete-data` | Operator details, and how to have your data deleted (the store entry of the app links there, so keep the address and the name of the app); 404 until all are set on the server | `GAMERHQ_LEGAL_*` | `lib/legal.ts` |
| `/me` | Home: rank, Dailies, last unlocked and nearly finished achievements, next events, invitations, players looking for a game, news, links to vote. Only level, rank, XP and achievements while the member features are off | Bot | `app/(site)/me/page.tsx`, `components/dashboard.tsx` |
| `/me/progress` | Level, rank, today's Dailies, XP sources, XP history (left out while the bot does not return them), achievement gallery with a picture, a progress bar, the date and time the member unlocked it and the share of members who have it (left out while the bot does not return `percent`) | Bot | `components/progress-view.tsx`, `components/xp-details.tsx`, `lib/member-dailies.ts`, `lib/member-achievements.ts`, `components/achievement-art.tsx`. Pictures are matched by name in `lib/achievement-pictures.ts`; a renamed or new achievement gets the picture of its category |
| `/me/games`, `/me/games/<id>` | Game library where members pick their own games; one page per game with events, players and its Discord channel | Bot, changes too | `app/(site)/me/games/`, `components/game-picker.tsx` |
| `/me/streamer` | A streamer's own card, and whether the website shows it. Linked from the profile for members with the Streamer role | Bot, changes too | `components/streamer-card-editor.tsx`, `lib/member-streamer.ts` |
| `/me/recap` | Look back at one of the last twelve months, also as a picture drawn in the browser. Without the bot's numbers it shows the achievements only | Bot | `lib/member-month.ts`, `components/recap-share.tsx` |
| `/me/legends` | Top 100 Legends, linked from the progress page once the bot returns them. Members who hid their card have no name | Bot | `lib/member-legends.ts` |
| `/me/profile` | Member card with its parts in the order of the card in Discord, then hobbies, notifications, age, gender and the leaderboard choice | Bot, changes too | `components/profile-editor.tsx`, `components/profile-save.tsx`, `lib/member-profile.ts`, `lib/profile-changes.ts` |
| `/me/notifications` | Which private messages the bot sends: one switch per topic, saved at once, and a guide. No pings, because Discord has its own settings for them; new topics are off until the member switches them on (owner 2026-12-29). Shows only the switches that `/public/v1/me/messages` lists; the reminders come from `me/events` | Bot, changes too | `components/notification-settings.tsx`, `lib/member-messages.ts` |
| `/me/invite` | Own invite link for friends, created on a press, with the numbers joined, stayed for 7 days and in the first 7 days. Never names. A 404 and no link on `/me` while `/public/v1/me/invite` is missing or says `available: false` | Bot, changes too | `components/invite-link.tsx`, `lib/member-invite.ts` |
| `/me/events` | Join, skip or leave events, invitations, reminders | Bot, changes too | `components/event-board.tsx`, `lib/member-events.ts` |
| `/me/requests` | Support ticket, event idea, team application, suggestion, game | Bot, changes too | `components/request-desk.tsx`, `lib/member-requests.ts` |
| `/me/members`, `/me/members/<card>` | Browse member cards by name, game and platform; look for players now, also in any game on Steam (owner 2027-01-01) once the bot sends `steam`; hide the own card | Bot, changes too | `components/card-browser.tsx`, `components/steam-game-finder.tsx`, `lib/member-cards.ts`, `lib/steam-games.ts` |

Events and streamer cards show their spoken languages (`components/languages.tsx`, names in
`lib/languages.ts`, flag pictures in `public/flags`, MIT). The list follows `services/event_languages.py`
in the bot repository; a language the website does not know is left out. Until the bot returns
`languages`, nothing is shown.

Ranks, steps, XP values and what a rank brings are in `lib/ranks.ts` and mirror the bot; the sources are named there. List
only benefits the bot really gives. The badges (`components/rank-badge.tsx`) show the step as lit windows: one is IV, four is I.

If the bot is off or does not answer, the public pages stay usable and say so.

## Switches

Everything is off by default; [.env.example](../.env.example) explains each value.

| Website | Bot | Opens |
| --- | --- | --- |
| `GAMERHQ_PUBLIC_API_URL`, `GAMERHQ_PUBLIC_API_SECRET` | `GAMERHQ_PUBLIC_API_ENABLED` | Live data on the public pages |
| `GAMERHQ_MEMBER_LOGIN_ENABLED` | `GAMERHQ_PUBLIC_API_CLIENT_ID` | Sign-in and `/me` |
| `GAMERHQ_MEMBER_EDIT_ENABLED` | `GAMERHQ_PUBLIC_API_MEMBER_WRITES` | `/me/profile`, `/me/notifications`, `/me/events`, `/me/requests`, `/me/members`, `/me/games`, `/me/progress`, `/me/legends`, `/me/invite`, `/me/streamer` |
| `GAMERHQ_APP_API_ENABLED` | `GAMERHQ_PUBLIC_API_CLIENT_ID` | `/api/app/v1` for the mobile app, see [app API](app-api.md) |

On the server nobody edits these by hand. The scripts in the GamerHQ repository set both
sides together and undo a failed step:
[WEBSITE_SERVER.md](https://github.com/Duy-Phan96/GamerHQ/blob/develop/docs/WEBSITE_SERVER.md).

## Member area: how a change is made

1. The member signs in with Discord (scope `identify` only; `/join/games` is the one exception and starts no session). The sign-in is kept in an
   encrypted HttpOnly cookie: [authentication.md](authentication.md).
2. The page sends `PUT /api/me/<section>` to this server. `proxy.ts` lets only the listed
   paths and methods through (`publicSiteDecision` in `lib/public-site.ts`), and
   `fromOurSite` refuses requests from other websites.
3. This server passes the change to the bot with its own secret and the member's Discord
   token. No request names a member.
4. The bot asks Discord whose token it is, applies the same rules as in Discord and makes the
   change through the services behind the Discord buttons. Contract, limits and error
   codes: [public-api.md](https://github.com/Duy-Phan96/GamerHQ/blob/develop/docs/public-api.md).

If an answer is missing, the page never claims success: the change may have
arrived, so it asks the member to reload.

## Privacy rules (owner)

- Every application carries a contact: a Discord sign-in or an email address (owner 2026-12-28, replaces "no email addresses" of
  2026-12-24). The website passes the address to the bot and neither stores nor logs it. It lets each visitor send five applications an hour
  (IP address in memory only, `lib/open-applications.ts`), because the bot has one limit for everyone. Wording on `/privacy`: owner first.
- Streamers and members appear publicly only after their own consent.
- Member cards are visible only to signed-in members of the server. Everyone can hide their
  own (owner 2026-12-23).
- Public events show a number of players, never names.
- No tokens, `.env` values or live member data in this repository, an issue or a chat.
- Discord messages are not shown on the website, except the owner's announcements on `/news`
  (owner 2026-12-24). A link opens Discord in a new tab
  (owner 2026-12-23).

## Add a page or a member feature

1. Contract first: add the route in the GamerHQ repository, with tests and
   `docs/public-api.md`. It must be on `develop` before the website uses it.
2. Read it in a small `lib/` file that checks the answer before use. Unknown error codes
   become `unavailable`.
3. A new member path must be added to `lib/public-site.ts`, otherwise it is a 404.
4. Cover it in `tests/`, extend `scripts/public-http-smoke.mjs` and `scripts/site-check.mjs`, update this page and the
   changelog.

Site text is English.

## Look

The website uses the GamerHQ brand (a house where someone is home) on [Material Design 3](https://m3.material.io):
calm surfaces, blue for what can be pressed, amber only as light. It is dark for everyone, whatever the device is set to (owner 2026-12-25), until the
visitor chooses light with the night mode switch in the top bar. The choice is kept in the cookie
`gamerhq_theme` (`light` or `dark`, one year), which the server reads, so no page flashes in the wrong colours.
The brand guide with logos and colours is the owner's design system
[GamerHQ](https://claude.ai/artifact/9MHZoL3cUUsPQXFJovfhDC) (private).

- **Colours** are the block at the top of `components/site.css`, named after the Material roles (`--primary`,
  `--surface-container` …), plus the brand and rank colours. Use the roles, never a fixed colour. Text on
  `--x` is always `--on-x`. Only the evening picture on the home page and the achievement pictures have fixed colours.
- **Amber** (`--light`) is a lit window or a taken place: never a button, a large area or text.
- **Logo**: `components/logo.tsx`, the round house with the neon edge (`public/logo-96.png`, `logo-192.png`) in its own colours by day and night,
  next to the name in the colour of the text. Never recolour it or add a glow.
- **Turquoise and violet** exist only in the logo and as the thin roof edges of the front houses (`ROOF_EDGE` in `components/houses.tsx`):
  never on a button, an area or text.
- **Font**: Hanken Grotesk for everything (`app/fonts`, SIL Open Font License). Headings 700, titles and buttons 600.
- **Icons and share picture**: `app/favicon.ico`, `icon.png`, `apple-icon.png`, `opengraph-image.png`. Pages with a picture of their own draw it with
  `components/share-picture.tsx`. It needs static TTF files (Latin letters only, made from the WOFF2 with fontTools) and leaves out
  emojis and other scripts, which the renderer would load from other servers. Finished pictures stay in memory for five minutes (`lib/keep.ts`).
  The picture of an own achievement on `/me/progress` is drawn in the browser instead (`lib/achievement-card.ts`), so no member data is sent or kept for it.
- **Buttons**: `cta` for the one main action, `ghost` for the second, `plain` for the rest.
- **Our channels**: `<SocialLinks>` in the footer and at the end of the home page, from `socialLinks` in `lib/site-content.ts`. Keep them equal to
  `data/support/gamerhq_channels.json` in the bot repository.
- **Lists** (`days`, `own`, `stats` …) are one group with round outside corners. Choices are chips (`picks`).
- **Navigation**: the bar on top has the public pages. The member area has a rail on the left, and on
  a phone a bar at the bottom with four pages and "More" (`MemberTabs` in `components/member-area.tsx`).
- **Icons** come from `components/icon.tsx` (Material Symbols, Apache 2.0) and always have text next to them.

*Web checks* open phone and laptop in dark, tablet and desktop in light;
`SITE_CHECK_SCHEME=light` or `dark` checks all four in one.

### Pictures of achievements

- `<AchievementArt name category? />` shows the designed picture of an achievement, else the symbol of its
  category. `<Symbol name>` (`components/symbol.tsx`) is for XP and numbers of the week: white with one yellow detail, like the badges.
- A designed picture is `public/achievements/<key>.webp`: 384 x 384 pixels, WebP, transparent around the badge, at most 60 kB.
  The key is the name in small letters with hyphens; `OPEN_ACHIEVEMENTS` in `lib/achievement-pictures.ts` has all of them.
  All 26 are there, drawn by GamerHQ Design (style "Medaille"). A new achievement shows a symbol until its picture is made:
  then add the file and its key. A test checks list, names, format, size and weight.
- The rim shows the difficulty (bronze, silver, gold, violet only for GamerHQ Legend), not the rank of the member. Don't recolour
  a badge and put no glow behind it.
- The badge must be recognisable at 40 pixels (member card) and as a grey, half transparent picture (not unlocked yet).
- Never put the name or a picture of a hidden achievement into this repository: it is open to everyone, like `public`. The website has no
  place for those yet; members who unlocked one see the symbol of its category. They need a source that checks the
  sign-in first, best the bot, so that the app can use it too.

### Our own pictures

`<Scene name>` (`components/scene.tsx`) shows a picture from `public/pictures`: the three cards and the streamers on the home page.
Evening blue, houses, white shapes, yellow only as light or as the taken place, no logos of games or platforms. A new one keeps
these colours, is an SVG file and stands in the list with its size.

The benefits for streamers (`lib/streamer-benefits.ts`) use the same texts as the Discord server, approved by the owner on 2026-12-31.
Change both together, and promise only what exists.

### Pictures and links of games

- `<GamePicture name? />` (`components/game-picture.tsx`) shows the cover of a game, else a plain tile with its name in our
  font (owner 2026-12-29: drawings looked unprofessional; no logos, lettering or symbols of our own for a game). Small tiles show the
  same sign for every game, an event without a game a calendar. `noCover(name)` says why there is no cover: on large tiles outside the home page, in the
  games list and on the page of the game. `ASKED` in `lib/game-covers.ts` holds only games whose publisher was really asked. `gameHref(name, games)` is where a click on a game leads.
- Covers come from IGDB, the game database of Twitch (owner 2026-12-25: "yes, except where it is forbidden"). The repository
  holds only their IDs (`lib/game-covers.json`), never the pictures. `/covers/<small|big>/<id>` fetches a cover once, keeps it
  in memory and serves nothing outside the list, so visitors send no data to IGDB. If IGDB does not answer, the tile stays.
- **No cover without a written yes of the publisher.** A test keeps these games out; they show the tile. Requests are the
  owner's (Riot and Larian were asked on 2026-12-25, others on 2026-12-29). Rules read on 2026-12-25 and 2026-12-29:

  | Games | What the publisher says |
  | --- | --- |
  | League of Legends, Teamfight Tactics, Valorant | Riot: written licence |
  | Baldur's Gate 3 | Larian: written consent |
  | Elden Ring, ARMORED CORE VI | FromSoftware site policy: pictures and logos only with prior written consent |
  | Fallout 76, Starfield, The Elder Scrolls Online | ZeniMax brand guidelines: logos and illustrations "never without an express license" |
  | Warframe | Digital Extremes content policy: no logo without express written consent |
  | Formula 1 | Formula 1 guidelines: no logo for any purpose without a written licence |
  | Wuthering Waves | Kuro's guidelines allow new fan works only, nothing original may be shared |
  | Warhammer 40,000, Vermintide 2, Total War: Warhammer III | Games Workshop guidelines: fan sites without official artwork, imagery or logos |
  | Roblox | Roblox: logo not for general use, no unsolicited requests |
  | Monster Hunter Wilds | Capcom guidelines of November 2025: no series logo, no unchanged copies (our reading: no covers); single requests are not answered |
  | BeamNG.drive | BeamNG trademark guidelines: logo only with prior written consent |
  | PUBG: Battlegrounds | Krafton: assets for the press only |
  | Hunt: Showdown 1896 | Crytek video policy: no game logos or copyrighted images without written consent |
  | Tekken 8 | Bandai Namco Europe terms: logos and pictures only with prior written authorisation |
  | Path of Exile 2 | Grinding Gear Games terms: showing their material needs prior written approval |
  | Star Citizen | Cloud Imperium terms: only material marked for fan sites |
  | RuneScape, SCUM | Jagex, Gamepires: fan content policy covers in-game content, not trademarks (our reading: no covers) |
  | Honkai: Star Rail, Zenless Zone Zero, Genshin Impact | HoYoverse: own fan works, no plain copies (Genshin Impact: rules for merchandise only, our reading) |

- Some publishers allow it with a notice on every page: `components/game-notices.tsx` in the footer (Epic, Microsoft, Mojang,
  EA, Blizzard, Wargaming, CD PROJEKT RED, Bohemia Interactive, Square Enix,
  ArenaNet, iRacing, Pearl Abyss). A new game of theirs is added there too.
- No rule about covers on fan sites was found for Ubisoft, NetEase (NARAKA), Hi-Rez (SMITE 2) and Warner (terms did not load).
  The other covers of 2026-12-25 were checked on 2026-12-29. For the rest no ban was found, which is
  not a permission, and not every small studio has rules to read. Unclear: EVE Online, Hades II (rules for merchandise only).
- IGDB is free for non-commercial use, and the covers belong to the publishers. Before GamerHQ earns money (planned from April
  2027), check IGDB's partnership and the publishers' rules again. If a publisher objects, remove the line at once.
- New covers: the owner runs `scripts/find-game-covers.py` with the Twitch application "GamerHQ Covers". The website itself
  needs no access. Look at each new cover before release: a series shows the cover of its newest or best known game.
- A new game in the bot's list shows at once. Add a line in `lib/game-info.ts` for its kinds, co-op and link, and its cover ID.
- Links lead to the official website (owner 2026-12-25), else to the page of the studio, and to Steam only as a last resort.
  Open an address before adding it: some names belong to domain traders (`lethalcompany.com` is for sale).
- The links are plain links without a partner code. Links that earn money need the owner's yes first, see the privacy rules.

## Check locally

```bash
npm ci
npm run lint && npm run typecheck && npm test
npm run build
```

Then open every page as phone, tablet and desktop, the member area with made-up data
(`scripts/site-check-bot.mjs`): `npm run check:site`. It needs Chrome or `CHROME_PATH`;
`SITE_CHECK_SHOTS=<folder>` keeps screenshots to look at.

`next build` can rewrite `next-env.d.ts` and `tsconfig.json`; do not commit that.

## Test and improve: the cycle

Every round, for an improvement as well as a new feature:

1. **Collect**: the owner's feedback, member suggestions and the last site check become a
   short list. Bugs come first, then what most visitors see, then new features.
2. **Build**: one pull request per topic. *Web checks* open every page and fail on text that
   does not fit, script errors, accessibility barriers, dead links, slow or heavy pages. A new page
   is added to `scripts/site-check.mjs`, with its made-up data.
3. **Test on Staging**: the session releases `main` to Staging and tests it in the browser on
   the owner's PC, the only place where Staging opens: phone and desktop size, light and dark.
4. **Release**: passed? The session releases the same version to Production and sends the owner
   a report: what was tested and what is new.
5. **Check live**: Actions → *Site check* → **Run workflow** opens the public pages of
   gamerhq.app. It also runs every Monday and only reads. A red run is the start of the
   next round; GitHub sends the owner an e-mail.

## Operate

- Release, status and rollback: [WEBSITE_RELEASE.md](WEBSITE_RELEASE.md). Who may start a run is written there.
- Server, sign-in switches, HTTPS: `docs/WEBSITE_SERVER.md` in the GamerHQ repository.
- Plans: [website roadmap](https://github.com/Duy-Phan96/GamerHQ/blob/develop/docs/ROADMAP.md#website).
