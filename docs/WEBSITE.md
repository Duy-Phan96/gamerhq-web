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
| `/` | Landing page | Built in | `app/(site)/page.tsx`, `lib/site-content.ts` |
| `/join` | Redirects to the Discord invite | `GAMERHQ_DISCORD_INVITE_URL` or the built-in invite | `lib/public-site.ts` |
| `/calendar` | Public events of the next 14 days, counts only | Bot | `lib/public-data.ts` |
| `/games` | Game library with search | Bot, otherwise `lib/game-library.json` | `lib/public-data.ts` |
| `/leaderboard`, `/streamers` | Members and streamers who agreed to appear | Bot | `lib/public-data.ts` |
| `/legal-notice`, `/privacy` | Operator details; 404 until all are set on the server | `GAMERHQ_LEGAL_*` | `lib/legal.ts` |
| `/me` | Home: next events, invitations, players looking for a game, level. Only level, rank, XP and achievements while the member features are off | Bot | `app/(site)/me/page.tsx` |
| `/me/progress` | Level, rank, XP sources, achievement gallery with progress | Bot | `components/progress-view.tsx`, `lib/member-achievements.ts` |
| `/me/games`, `/me/games/<id>` | Game library; one page per game with events, players and its Discord channel | Bot | `app/(site)/me/games/` |
| `/me/profile` | Games, platforms, hobbies, notifications, age, gender, member card, leaderboard choice | Bot, changes too | `components/profile-editor.tsx`, `lib/member-profile.ts`, `lib/profile-changes.ts` |
| `/me/events` | Join, skip or leave events, invitations, reminders | Bot, changes too | `components/event-board.tsx`, `lib/member-events.ts` |
| `/me/vote` | Weekly vote for the next game night, counts only | Bot, changes too | `components/vote-box.tsx`, `lib/game-vote.ts` |
| `/me/requests` | Support ticket, event idea, team application, suggestion, game | Bot, changes too | `components/request-desk.tsx`, `lib/member-requests.ts` |
| `/me/members`, `/me/members/<card>` | Browse member cards by name, game and platform; look for players now; hide the own card | Bot, changes too | `components/card-browser.tsx`, `lib/member-cards.ts` |

If the bot is off or does not answer, the public pages stay usable and say so.

## Switches

Everything is off by default; [.env.example](../.env.example) explains each value.

| Website | Bot | Opens |
| --- | --- | --- |
| `GAMERHQ_PUBLIC_API_URL`, `GAMERHQ_PUBLIC_API_SECRET` | `GAMERHQ_PUBLIC_API_ENABLED` | Live data on the public pages |
| `GAMERHQ_MEMBER_LOGIN_ENABLED` | `GAMERHQ_PUBLIC_API_CLIENT_ID` | Sign-in and `/me` |
| `GAMERHQ_MEMBER_EDIT_ENABLED` | `GAMERHQ_PUBLIC_API_MEMBER_WRITES` | `/me/profile`, `/me/events`, `/me/requests`, `/me/members`, `/me/games`, `/me/progress`, `/me/vote` |

On the server nobody edits these by hand. The scripts in the GamerHQ repository set both
sides together and undo a failed step:
[WEBSITE_SERVER.md](https://github.com/Duy-Phan96/GamerHQ/blob/develop/docs/WEBSITE_SERVER.md).

## Member area: how a change is made

1. The member signs in with Discord (scope `identify` only). The sign-in is kept in an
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

- Streamers and members appear publicly only after their own consent.
- Member cards are visible only to signed-in members of the server. Everyone can hide their
  own (owner 2026-12-23).
- Public events show a number of players, never names.
- No tokens, `.env` values or live member data in this repository, an issue or a chat.
- Discord messages are not shown on the website. A link opens Discord in a new tab
  (owner 2026-12-23).

## Add a page or a member feature

1. Contract first: add the route in the GamerHQ repository, with tests and
   `docs/public-api.md`. It must be on `develop` before the website uses it.
2. Read it in a small `lib/` file that checks the answer before use. Unknown error codes
   become `unavailable`.
3. A new member path must be added to `lib/public-site.ts`, otherwise it is a 404.
4. Cover it in `tests/`, extend `scripts/public-http-smoke.mjs`, update this page and the
   changelog.

Look: colours and sizes are the variables at the top of `components/site.css`. Site text is English.

## Check locally

```bash
npm ci
npm run lint && npm run typecheck && npm test
npm run build
```

`next build` can rewrite `next-env.d.ts` and `tsconfig.json`; do not commit that.

## Operate

- Release, status and rollback: [WEBSITE_RELEASE.md](WEBSITE_RELEASE.md). Only the owner starts a run.
- Server, sign-in switches, HTTPS: `docs/WEBSITE_SERVER.md` in the GamerHQ repository.
- Plans: [website roadmap](https://github.com/Duy-Phan96/GamerHQ/blob/develop/docs/ROADMAP.md#website).
