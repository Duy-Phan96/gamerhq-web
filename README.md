# GamerHQ Web

> **Current main platform implementation:** [Duy-Phan96/GamerHQ](https://github.com/Duy-Phan96/GamerHQ). GamerHQ is the first reference customer/default gaming consumer of the architecture, not the long-term platform boundary. This repository is the user-facing web client, not a second backend.

User-facing web dashboard and Skill Marketplace for the GamerHQ Skill Platform.

## Product model

```text
Discord Account
      ↓
GamerHQ User
      ↓
My Servers
      ↓
Selected Server
      ↓
My Skills / Marketplace
      ↓
Generic Skill Configuration
```

Skill installation, enablement and configuration are server-scoped. The web app
must not create a second source of truth for Runtime enablement or Skill config.

## Prototype V1

The first slice proves the information architecture before live backend wiring:

- real server-side Discord OAuth entry with PKCE/state protection
- user dashboard
- My Servers backed by live Discord authorization + GamerHQ Host intersection
- server dashboard backed by live Host state
- My Skills backed by live Runtime state
- Marketplace
- Available / Installed / Enabled / Configured / Healthy states
- capability display from live Skill detail
- generic Management UI Schema V1 renderer backed by live schema/read contracts
- revision-aware Review step
- Progression as the first schema-backed reference Skill
- Recurring Posts intentionally shown without a custom page until its schema is connected

## Architecture boundary

The web app is a client of GamerHQ host/platform APIs.

It must not import:

- GamerHQ bot cogs
- GamerHQ database helpers
- private Skill implementations
- Discord.py
- arbitrary frontend code supplied by Marketplace Skills

The target flow is:

```text
Skill manifest
→ Management UI Schema V1
→ gamerhq-web generic renderer
→ versioned read/write Management APIs
→ Skill-owned config
```

## Skill states

These are intentionally separate:

- **Available** — discoverable in Marketplace
- **Installed** — added to the selected server
- **Enabled** — Runtime may execute it
- **Configured** — required setup is complete
- **Healthy** — host/runtime checks pass

## Security direction

Marketplace Skills provide declarative schemas, not arbitrary React/JavaScript
executed inside the GamerHQ dashboard.

The live authentication boundary now ensures:

- Discord OAuth is exchanged server-side
- OAuth state and PKCE verifier are stored only in an encrypted HttpOnly cookie
- Discord tokens are sealed inside the server-readable HttpOnly session cookie
- browser React code never receives Discord access or refresh tokens

The live server authorization path now ensures:
- manageable Discord guilds are resolved only on the server
- only guilds also connected to the GamerHQ Host are returned to My Servers
- the browser never supplies the trusted authorized-guild list

The remaining live backend integration must ensure:
- every Skill action is explicitly guild-scoped
- capability review happens before installation
- writes preserve revision/stale-state protection

## Local development

Copy the example environment and configure a Discord application redirect:

```bash
cp .env.example .env.local
npm install
npm run dev
```

For local Discord OAuth, configure the exact redirect URI:

```text
http://localhost:3000/api/auth/discord/callback
```

Generate a long random `SESSION_SECRET` and keep `DISCORD_CLIENT_SECRET` server-only.
Configure `GAMERHQ_HOST_API_URL` and set `GAMERHQ_HOST_API_SECRET` to the same
server-to-server secret configured as `GAMERHQ_WEB_API_SECRET` on the GamerHQ Host.
Never prefix any of these secrets with `NEXT_PUBLIC_`.

Checks:

```bash
npm run typecheck
npm run build
```

## Current dependency baseline

- Next.js 16.3.8
- React 19.3.0
- TypeScript 5.9.x

## Next slices

1. connect schema write calls with revision-safe Review / Confirm
2. wire enable / disable through the Host API with explicit review UX
3. replace remaining mock Marketplace presentation with a distinct catalog source
4. connect Recurring Posts to Management UI Schema V1
5. connect Marketplace/catalog state separately from Runtime registry state
6. connect schema reads/writes to versioned Management APIs
7. implement installation capability review
8. add a richer generic collection editor after two real Skills need it


## Integration contract

See [docs/integration-contract.md](docs/integration-contract.md).

The authoritative Host Web API contract is defined in the main GamerHQ
repository. This project keeps a matching typed client in
`lib/gamerhq-api.ts`.


## Collection schema proof

The generic renderer now supports two substantially different reference Skills:

- Progression & Achievements — document-style configuration with revision-safe save.
- Recurring Posts — CRUD collection configuration with list/create/get/validate/update/pause/delete contracts.

Both use the same Skill detail route and the same generic `SchemaRenderer`.

Recurring Posts does not have a dedicated React configuration page.

Its collection schema supplies:

- item fields;
- list/create/update/delete operation contracts;
- display paths;
- max item count.

This is the first concrete proof that the web architecture can adapt to a new Skill through declarative contracts rather than Skill-specific frontend code.


Collection-driven Skills can declare CRUD operations and item field types in
Management UI Schema V1. The web renderer uses those contracts to build the
list/create/edit/pause/delete affordances; it does not encode Recurring Posts
business rules.
