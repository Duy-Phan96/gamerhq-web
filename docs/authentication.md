# Authentication Boundary

GamerHQ Web uses Discord OAuth through server-side Next.js route handlers.

## Flow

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

## Security properties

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

The next integration slice must:

1. fetch the signed-in user's Discord guilds server-side;
2. keep only guilds where the user has the required management permission;
3. intersect those IDs with guilds connected to the authoritative GamerHQ Host;
4. authorize every guild-scoped Host API request again on the server.

The browser must never provide the trusted list of authorized guild IDs.

## Environment

Required values are documented in `.env.example`.

For local development, the Discord Developer Portal redirect URI must exactly match:

```text
http://localhost:3000/api/auth/discord/callback
```

Use a unique, long `SESSION_SECRET` for each deployment environment.
