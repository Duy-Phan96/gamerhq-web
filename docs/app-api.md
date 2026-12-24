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
    "achievements": [{"name": "First Steps", "times": 1}]
  }
}
```

`member` is `false` and `progress` is `null` for people who are not in the server.

Errors use `{"code", "message"}`: `400 invalid_challenge`, `400 invalid_code`,
`401 sign_in_required`, `404 not_found`, `503 unavailable`.
