# API for the GamerHQ mobile app

`/api/app/v1` serves the mobile app (`Duy-Phan96/gamerhq-app`). It is a thin layer over
what the website already has: the Discord sign-in and the bot's read-only public API.
It stores nothing.

```text
App → gamerhq-web /api/app/v1 → private network → GamerHQ public API
```

Off unless `GAMERHQ_APP_API_ENABLED=true`; every route then answers `404`. It needs the
same settings as the member sign-in: `GAMERHQ_PUBLIC_API_URL`, `GAMERHQ_PUBLIC_API_SECRET`,
`DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, `DISCORD_REDIRECT_URI` and `SESSION_SECRET`.
The Discord application needs no extra redirect address.

## Sign-in

1. The app creates a random verifier and opens
   `GET /api/app/v1/login?challenge=<base64url SHA-256 of the verifier>` in the phone's browser.
2. The member signs in with Discord (scope `identify`). The browser returns to
   `gamerhq://login?code=…`, or `gamerhq://login?error=…`.
3. The app sends `POST /api/app/v1/token` with `{"code", "verifier"}` and gets
   `{"token", "expiresAt"}`. A code works for one minute and only with its verifier.

The token is encrypted; the Discord token inside never reaches the app. It ends together
with Discord's (about a week), then the member signs in again. Changing `SESSION_SECRET`
signs everyone out.

## Data

`GET /api/app/v1/events` needs no sign-in: `{"events": [...]}` with the fields of the
bot's `/public/v1/events`.

`GET /api/app/v1/me` needs `Authorization: Bearer <token>`:

```json
{
  "user": {"name": "Example", "avatarUrl": null},
  "member": true,
  "progress": {
    "level": 13, "totalXp": 9200, "levelXp": 200, "levelXpNeeded": 1300,
    "rank": "Gold III", "nextRank": {"name": "Gold II", "level": 15},
    "sources": [{"label": "🎙️ Voice", "xp": 6000}],
    "achievements": [{"name": "Voice Regular", "times": 1, "key": "voice-regular"}]
  }
}
```

Every public achievement has a `key` here, in `/me/achievements` and on a member card: the name of its badge.
Hidden achievements never have one, also not once they are unlocked, and neither has a public one that is
new or renamed until the website knows it. Then show the picture of the category or a neutral one.

`member` is `false` and `progress` is `null` for people who are not in the server.

`GET /api/app/v1/streamers` needs no sign-in: `{"streamers": [{"name", "link", "platform",
"games", "when", "about", "languages"}]}`, the same cards as `/streamers` on the website.

Events and streamer cards carry `languages`, at most two codes such as `"en"` with the main one
first. The list is empty while none is set, or while the bot is too old to send it.

`GET /api/app/v1/news` needs no sign-in: `{"news": [{"id", "title", "text", "publishedAt"}]}`, newest
first, the same announcements as `/news` on the website. `text` is Markdown. It answers `503` while
the bot is too old to send news.

`GET /api/app/v1/deals` needs no sign-in: `{"deals": [...]}` with the fields of the bot's `/public/v1/deals`, newest first,
but without `image`: phones would load it from the shop, which the privacy page does not cover. `?category=Mouse%20%26%20Keyboard`
(URL-encoded) returns one category; an unknown one gives an empty list. It answers `503` while the bot is too old. Every place
that shows `url` must label it with `Anzeige · Ad` and the sentence about the commission (`docs/PARTNERS.md` in the GamerHQ repository).

These routes also need the token, and the bot's `GAMERHQ_PUBLIC_API_MEMBER_WRITES`. Without
that switch they answer `503`:

| Route | Answer or body |
| --- | --- |
| `GET /api/app/v1/me/profile` | `{"about", "games", "platforms"}`: the member's own choices as names, and `choices`: the three texts with their limits, all games and all platforms with `selected` |
| `PUT /api/app/v1/me/profile` | `{"section", "change"}` with `games` or `options` and `{"add", "remove"}`, or `texts` and all three texts; answers `{"saved": true}` |
| `GET /api/app/v1/me/achievements` | The bot's `/public/v1/me/achievements` without `kind` and `unlockedAt` |
| `GET /api/app/v1/me/members` | The bot's `/public/v1/me/members`: `{"visible", "own", "games", "cards"}`. Cards that members hid are left out |
| `GET /api/app/v1/me/members/{id}` | One card as in `/public/v1/me/members/{id}`. `since` is always the first day of the month of joining, in UTC: the privacy page names only the month. `404 gone` if the member hid the card or left |
| `GET /api/app/v1/me/looking` | The member's own player search: `{"games", "hours", "now", "card", "inDiscord"}`, see below |
| `PUT /api/app/v1/me/looking` | `{"game", "hours", "informed"}` starts a search, `{"game": null, "hours": null}` ends it. Answers the new state as with `GET` |
| `PUT /api/app/v1/me/looking-alerts` | `{"token", "on", "language", "platform"}` turns messages about player searches on or off for one phone; answers `{"saved": true}`. This server passes the token on and stores nothing |
| `GET /api/app/v1/me/events` | The bot's `/public/v1/me/events` with `joined` and `needsApplication` for this member, without `hosts` and `playerNames`: the privacy page does not cover these names in the app yet |
| `PUT /api/app/v1/me/events` | `{"event", "start", "action"}` with `join`, `leave` or `leave-event`; answers `{"saved": true, "pending": true}`. `pending` means that Discord follows within seconds: show it as done |
| `GET /api/app/v1/me/hunt` | The bot's `/public/v1/me/hunt`: the monster of `#monster-hunt`, `nextAt`, `readyAt`, `hitsPerHour`, `awayUntil` and `url`. All times are Unix seconds. `hitsPerHour` is `null` with an older bot; follow `readyAt` for the next hit |
| `PUT /api/app/v1/me/hunt` | Always `{}`: hits once and answers `{"hunt", "damage", "xp", "defeated"}`. After a lost answer send it again: a hit that already counted answers `409 resting` |

Both routes answer `404 not_found` while `PHONE_MESSAGES` in `lib/member-cards.ts` is off. Afterwards `/me/looking` answers `404 not_found` until the bot can send messages (`"alerts": true` in `/public/v1/me/members`). `/me/looking-alerts` does so
only with an older bot; without a key for Google the bot answers `409 not_offered` to `"on": true`, and `"on": false` still removes the phone.
`platform` is `android`.
`games` are the member's own games as `{"id", "name", "discord"}`. `discord` is true when a search for that game also appears in its
Discord channel, and `inDiscord` when that is so for at least one of them. `card` is `shown`, `hidden` or `missing`; only `shown` can start a search.
`informed: true` means that the member has read who sees the search. Without it nobody gets a message and nothing appears in Discord.
Refusals: `400 invalid`, `409 no_card`, and `409 changed` when the game is no longer one of the member's own. An unknown `language` becomes `en`.

Refusals of Monster Hunt, all `409`: `resting`, `no_monster`, `away`, and `hunt_off` when the member cannot open the channel (also for `GET`).

The bot decides every change and names the reason of a refusal as `code`, for example
`409 full`; see `docs/public-api.md` in the GamerHQ repository.

Errors use `{"code", "message"}`: `400 invalid_challenge`, `400 invalid_code`,
`401 sign_in_required`, `404 not_found`, `404 gone`, `503 unavailable`.
