# Authentication and Authorization Boundary

GamerHQ Web uses Discord OAuth through server-side Next.js route handlers and authorizes every guild-scoped operation through server-owned state.

## Authentication flow

```text
Browser
  ↓
GET /api/auth/discord/start
  ↓ state + PKCE
Discord OAuth
  ↓ authorization code
GET /api/auth/discord/callback
  ↓ server-side token exchange
Discord /users/@me
  ↓
encrypted HttpOnly GamerHQ session
  ↓
authenticated server components / BFF routes
```

## Authentication security properties

- Discord client secrets never enter browser JavaScript.
- Discord access and refresh tokens are never returned to React client components.
- OAuth attempts use a random `state` value and PKCE S256 verifier/challenge.
- OAuth attempt state is short-lived.
- Authenticated session data is encrypted and authenticated with AES-256-GCM.
- Session and OAuth cookies are HttpOnly and SameSite=Lax.
- Cookies are Secure in production.
- Return paths are restricted to local absolute paths to avoid open redirects.

## Authorization is separate from authentication

A valid Discord identity does not automatically authorize access to a Discord server.

The implemented server-side authorization path:

1. fetches the signed-in user's Discord guilds server-side;
2. keeps guilds owned by the user or carrying Discord Administrator / Manage Server permission;
3. intersects those guild IDs with servers connected to the authoritative GamerHQ Host;
4. passes the resulting guild IDs to the Host only from the trusted BFF request;
5. rechecks the requested guild before every guild-scoped read or write.

The browser never provides the trusted list of authorized guild IDs and never receives the Host service secret.

If the Discord session is absent or expired, protected routes return to login. If the user is authenticated but cannot manage the requested guild, the action fails before Host Skill state is read or changed.

## Trusted Host request boundary

GamerHQ Web calls the private Host API with:

```http
Authorization: Bearer <server-only service secret>
X-GamerHQ-Authorized-Guild-Ids: <server-resolved guild IDs>
```

Both headers are created only by the server-side BFF. Trusted Host requests use a finite timeout, and transport failures are converted to user-safe messages rather than exposing network addresses or socket details.

## Environment

Required values are documented in `.env.example`.

For local development, the Discord Developer Portal redirect URI must exactly match:

```text
http://localhost:3000/api/auth/discord/callback
```

Production uses the exact public HTTPS callback for the selected domain.

Use a unique, long `SESSION_SECRET` for each deployment environment and keep it stable across normal application updates and rollbacks. Keep every Discord and Host credential server-only; do not use a `NEXT_PUBLIC_*` name for secrets.

## Verification

Automated tests protect:

- local-only OAuth return paths;
- session sealing and tamper rejection;
- supported Discord management permissions;
- missing-session rejection;
- unauthorized-guild rejection before Host reads or writes;
- user-safe Host timeout and network failure mapping.

Manual release acceptance still verifies the real Discord callback, Secure/HttpOnly cookie behavior, manageable-server listing and unauthorized-guild denial in the target environment.
