# GamerHQ Web

> **Public website (since 2026-12-22):** this repository also serves the public GamerHQ community website at `/`. The owner resumed Web development for it. The Skill dashboard described below is off unless `GAMERHQ_DASHBOARD_ENABLED=true`. Guide: [docs/WEBSITE.md](docs/WEBSITE.md).

> **Platform relationship:** [Duy-Phan96/GamerHQ](https://github.com/Duy-Phan96/GamerHQ) currently provides the authoritative Host, Runtime and public web API. GamerHQ is the first reference customer/default gaming consumer, not the long-term platform boundary. This repository is the user-facing web client, not a second backend.

GamerHQ Web is the Discord-authenticated dashboard and Skill Marketplace client for the GamerHQ Skill Platform.

## Current status

The project is an **advanced Alpha with a reproducible self-hosted container baseline**.

The primary workflow is live rather than mock-driven:

- server-side Discord OAuth with state and PKCE;
- encrypted HttpOnly sessions;
- server-side manageable-guild authorization;
- My Servers and server dashboard from live Discord/Host state;
- My Skills from live Runtime state;
- Marketplace catalog kept separate from Runtime state;
- capability review and per-guild Add-to-Server;
- generic Management UI Schema V1 configuration;
- revision-safe document writes;
- generic collection create, validate, edit, pause/resume and delete;
- live Discord channel and role selectors;
- configure-before-enable lifecycle controls;
- production Docker image, health route, security headers and rollback guidance.

The repository is **not yet a released production service**. Remaining release blockers are tracked in GitHub Issues, especially:

- branch protection and required checks;
- private GamerHQ Host container connectivity;
- production domain, HTTPS proxy and Discord callback configuration;
- owner-run manual acceptance and rollback rehearsal;
- first immutable tag and GitHub pre-release/release.

A green web build does not imply a Host deployment or a production release.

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

Skill installation, enablement and configuration are server-scoped. The web application must not create a second source of truth for Runtime enablement, Skill health or Skill-owned configuration.

## Architecture boundary

The web application consumes public GamerHQ Host/API contracts.

It must not import:

- GamerHQ bot cogs;
- GamerHQ database helpers;
- private Skill implementations;
- Discord.py;
- arbitrary frontend code supplied by Marketplace Skills.

The management flow is:

```text
Skill manifest
→ Management UI Schema V1
→ gamerhq-web generic renderer
→ versioned read/write Management APIs
→ Skill-owned configuration
```

Missing Host, Runtime, SDK or Skill behavior is handled through a repository handoff. This project does not modify another repository's implementation or release lifecycle.

## Skill states

These states are intentionally separate:

- **Available** — discoverable in the Marketplace catalog;
- **Installed** — added to the selected Discord server;
- **Enabled** — Runtime may execute the Skill;
- **Configured** — required setup is complete;
- **Healthy** — Host/Runtime checks pass.

## Security model

Marketplace Skills provide declarative schemas, not arbitrary React or JavaScript executed inside the dashboard.

The authentication and authorization boundary ensures:

- Discord OAuth is exchanged server-side;
- OAuth state and PKCE verifier are stored only in an encrypted HttpOnly cookie;
- Discord tokens are sealed inside the server-readable HttpOnly session cookie;
- browser React code never receives Discord access or refresh tokens;
- manageable Discord guilds are resolved only on the server;
- only guilds also connected to the GamerHQ Host appear in My Servers;
- the browser never supplies the trusted authorized-guild list;
- guild authorization is rechecked before server-scoped writes.

The management boundary ensures:

- every Skill write is explicitly guild-scoped;
- the BFF reloads the authoritative Skill and schema before mutation;
- payload shape and Management contract selection come from schema bindings;
- browser code cannot select arbitrary Host contracts;
- expected revisions are sent when declared;
- stale writes surface as conflict/review states instead of overwriting newer data;
- installed disabled Skills remain configurable;
- enablement is blocked until the Host reports the Skill configured and compatible;
- disabling does not delete Skill-owned configuration.

The production web boundary additionally provides:

- Content Security Policy and frame denial;
- MIME-sniffing, referrer and browser-capability restrictions;
- production-only HSTS;
- finite private Host request timeouts;
- user-safe transport failures without socket, address or secret details;
- loopback-only web-container exposure behind an HTTPS reverse proxy.

See [docs/authentication.md](docs/authentication.md), [docs/integration-contract.md](docs/integration-contract.md) and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Local development

Copy the example environment and configure a Discord application redirect:

```bash
cp .env.example .env.local
npm ci
npm run dev
```

For local Discord OAuth, configure this exact redirect URI in the Discord Developer Portal:

```text
http://localhost:3000/api/auth/discord/callback
```

Generate a long random `SESSION_SECRET` and keep `DISCORD_CLIENT_SECRET` server-only. Configure `GAMERHQ_HOST_API_URL` and set `GAMERHQ_HOST_API_SECRET` to the same server-to-server secret configured as `GAMERHQ_WEB_API_SECRET` on the GamerHQ Host. Never prefix a secret with `NEXT_PUBLIC_`.

Complete local quality gate:

```bash
npm ci --no-audit --no-fund
npm run lint
npm run typecheck
npm test
npm run build
```

The pull-request workflow additionally validates Compose, builds the production container and smoke-tests its release identity, health response and security headers.

## Production baseline

The first supported Alpha topology is one Next.js standalone container:

```text
Browser
  ↓ HTTPS
Reverse proxy
  ↓ 127.0.0.1:3000
GamerHQ Web container
  ↓ private Docker network
GamerHQ Host Web API
```

No production environment is implied by the repository assets alone. Follow:

- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md);
- [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md);
- [CHANGELOG.md](CHANGELOG.md).

## Current dependency baseline

- Next.js 16.5.3;
- React 19.3.1;
- TypeScript 5.9.x;
- Node.js 24 for CI and the production container.

Dependency versions are locked through `package-lock.json`; CI uses deterministic `npm ci`.

## Project documentation

- [Project status](docs/PROJECT_STATUS.md) — evidence-based maturity, risks and current execution focus;
- [Roadmap](ROADMAP.md) — milestones, priorities, committed scope and deferred opportunities;
- [Contributing](CONTRIBUTING.md) — branches, pull requests, quality gates and handoffs;
- [Integration contract](docs/integration-contract.md) — public Host/API dependency model;
- [Marketplace catalog governance](docs/marketplace-catalog.md) — provenance and availability rules;
- [Deployment](docs/DEPLOYMENT.md) — production topology, acceptance and rollback;
- [Release checklist](RELEASE_CHECKLIST.md) — candidate evidence and decision states.

GitHub Issues and Pull Requests remain the operational source of truth for concrete work.

## Integration contract

The authoritative Host Web API contract is defined in the GamerHQ repository. This project keeps a matching typed client in `lib/gamerhq-api.ts`.

The browser does not call the internal Host API directly. GamerHQ Web acts as the trusted BFF, creates the Bearer service request server-side and passes only server-resolved authorized guild IDs.

## Generic schema proof

The generic renderer supports two substantially different reference Skills:

- **Progression & Achievements** — document-style configuration with revision-safe save;
- **Recurring Posts** — CRUD collection configuration with list/create/get/validate/update/pause/delete contracts.

Both use the same Skill detail route and the same generic `SchemaRenderer`. Recurring Posts does not have a dedicated React configuration page.

Collection schemas can provide:

- item fields;
- list/create/update/delete operation contracts;
- item identity and response paths;
- display paths;
- maximum item count;
- schedule modes, presets and constraints.

This proves that a new Skill can integrate through declarative contracts rather than Skill-specific frontend code.

## Collection operation security

Collection actions receive a collection path plus a symbolic operation. The server action reloads the authoritative Management UI Schema, resolves the declared contract server-side and only then calls the Host API.

Item identity is schema-driven: `itemIdPath` reads the ID from returned items while `itemIdPayloadKey` controls how that ID is sent to public Management APIs.

## Discord resource selectors

Management UI fields of type `discord_channel` and `discord_role` are rendered from live, server-scoped resources returned by the GamerHQ Host Web API.

The web client requests channels or roles only when the active Skill schema contains the corresponding field type, including nested collection item fields. Discord snowflake IDs remain strings throughout the web client.

The resource endpoints are read-only presentation helpers. They do not replace Skill-side validation of whether a selected channel or role is valid for a specific operation.

## Marketplace catalog boundary

The Marketplace catalog is intentionally separate from live Runtime state.

Catalog state answers:

- whether a Skill is discoverable;
- who publishes it;
- which version and capabilities are presented;
- whether it is available or preview-only;
- where it comes from and whether it was reviewed;
- which immutable external commit was reviewed when applicable.

Runtime state answers:

- whether the package is present in the Host deployment;
- whether the Skill is installed for this guild;
- whether it is enabled and configured;
- whether it is healthy.

The Marketplace joins these sources only by stable Skill ID. Add-to-Server succeeds only when the package already exists in the accepted Host deployment; the web application never downloads arbitrary Marketplace code at runtime and never becomes a second package registry.

## Schema-driven schedule hints

Collection Skills may declare a `describeContract` plus `scheduleHintsPath`. The server-side page calls that contract and follows the declared path before passing portable schedule metadata into the renderer.

Hints can describe:

- supported schedule modes;
- human-readable labels;
- quick presets;
- numeric minimum and maximum values;
- select options such as weekdays;
- help text;
- input/payload unit conversion such as minutes to seconds.

The browser does not choose the describe contract or response path. Both come from the authoritative Management UI Schema.

## Collection edit freshness

Generic collection Edit uses the schema-declared `getContract` before opening the editor when one is available. The response is normalized through `itemReadPath`.

This keeps compact list projections separate from full editable item data and avoids assuming that a list card contains every writable field.

## Marketplace provenance

Marketplace provenance is catalog presentation metadata, not Runtime state. Each catalog entry may describe:

- source kind: built-in, external package or concept;
- source repository;
- package distribution name;
- platform review status;
- installation policy;
- immutable reviewed commit for pinned external Skills.

For installed Skills, the Marketplace compares the catalog version with the live Host Runtime version. A mismatch is shown explicitly rather than silently treating catalog and Runtime state as identical.
