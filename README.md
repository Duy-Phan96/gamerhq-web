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
- Marketplace backed by a catalog source separate from Runtime state
- capability review before Add-to-Server
- real per-guild Add-to-Server for host-available Skill packages
- configure-before-enable lifecycle enforced by authoritative Runtime state
- Available / Installed / Enabled / Configured / Healthy states
- capability display from live Skill detail
- generic Management UI Schema V1 renderer backed by live schema/read contracts
- live revision-safe Review / Confirm save flow
- reviewed enable / disable lifecycle control backed by live Runtime state
- live generic collection Create / Validate / Edit / Pause-Resume / Delete flows
- live Discord channel/role selectors driven by authorized Host resources
- schema-driven schedule modes, presets and constraints loaded from Skill describe contracts
- Progression as the first document-style schema-backed reference Skill
- Recurring Posts as the second CRUD-collection reference Skill, without a custom React page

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

The live management write path now ensures:
- every document-style Skill write is explicitly guild-scoped
- the BFF reloads the authoritative schema before saving
- write payload shape comes from schema document bindings, not Skill-specific frontend code
- expected revisions are sent when declared
- stale writes surface as a conflict/reload state instead of overwriting newer changes

The live Skill lifecycle now also ensures:
- installed disabled Skills remain configurable through Management APIs
- enabling is blocked until the authoritative Host reports configured=true
- disabling never deletes Skill-owned configuration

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

1. improve resource filtering/display only when real Skills require more metadata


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


## Collection operation security

Collection actions do not accept arbitrary Management contract IDs from browser
code. The server action receives a collection path plus a symbolic operation,
reloads the authoritative Management UI Schema, resolves the declared contract
server-side, and only then calls the GamerHQ Host API.

Item identity is also schema-driven: `itemIdPath` reads the ID from returned
items while `itemIdPayloadKey` controls how that ID is sent back to public
Management APIs.


## Discord resource selectors

Management UI fields of type `discord_channel` and `discord_role` are rendered
from live, server-scoped resources returned by the GamerHQ Host Web API.

The web client requests channels or roles only when the active Skill schema
actually contains the corresponding field type, including nested collection item
fields.

Discord snowflake IDs remain strings throughout the web client.

The resource endpoints are read-only presentation helpers. They do not replace
Skill-side validation of whether a selected channel or role is allowed for a
specific operation.


## Marketplace catalog boundary

The Marketplace catalog is intentionally separate from live GamerHQ Runtime
state.

Catalog state answers:

- is this Skill discoverable?
- who publishes it?
- which version is presented?
- which platform capabilities does it request?
- is it available or only a preview?
- where does it come from?
- was it platform-reviewed?
- is it built in, host-pinned, or preview-only?
- which immutable external commit was reviewed when applicable?

Runtime state answers:

- is the Skill package present in the host?
- is it enabled for this guild?
- is it configured?
- is it healthy?

The Marketplace page joins these two sources only by stable Skill ID.

The capability-review screen uses a dedicated per-guild Add-to-Server contract
separate from Runtime enable/disable.

The Add action succeeds only when the Skill package is already present in the
current host deployment. It never downloads arbitrary Marketplace code at
runtime.

The GamerHQ Host now owns the reviewed package-deployment boundary for external
Skills. Approved executable packages are represented by immutable reviewed pins
in the Host release/deployment flow, validated before image/release work. The
web application does not install packages and does not become a second package
registry.

After Add, Management APIs are available while the Skill is still disabled so
the user can configure it before enabling execution.


## Schema-driven schedule hints

Collection Skills may declare a `describeContract` plus `scheduleHintsPath`.
The server-side page calls that contract and follows the declared path before
passing portable schedule metadata into the generic renderer.

The renderer can use those hints for:

- supported schedule modes;
- human-readable mode and field labels;
- quick presets;
- numeric minimum/maximum values;
- select options such as weekdays;
- help text;
- input/payload unit conversion such as minutes → seconds.

The browser does not choose the describe contract or response path. Both come
from the authoritative Management UI Schema.


## Collection edit freshness

Generic collection Edit uses the schema-declared `getContract` before opening
the editor when one is available. The response is normalized through
`itemReadPath`.

This keeps compact list projections separate from full editable item data and
avoids assuming that a list card contains every writable field.


## Marketplace provenance

Marketplace provenance is catalog presentation metadata, not Runtime state.

Each catalog entry may describe:

- source kind: built-in, external package, or concept;
- source repository;
- package distribution name;
- platform review status;
- installation policy;
- immutable reviewed commit for pinned external Skills.

For installed Skills, the Marketplace also compares the catalog version with the
live Host Runtime version. A mismatch is shown explicitly rather than silently
treating catalog and Runtime state as the same thing.
