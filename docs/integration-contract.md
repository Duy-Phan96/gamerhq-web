# GamerHQ Integration Contract

## Project ownership

**GamerHQ is the main platform project.**

Repository:

`Duy-Phan96/GamerHQ`

It owns:

- Discord host integration;
- Skill Runtime / SDK;
- Skill registry;
- per-guild enablement;
- Skill health;
- capabilities;
- Management UI Schema;
- Skill-owned configuration;
- versioned Management API routing.

**gamerhq-web is a web client project.**

Repository:

`Duy-Phan96/gamerhq-web`

It owns:

- Discord login UX;
- user session UX;
- My Servers;
- server dashboard;
- My Skills;
- Marketplace UI;
- schema-driven configuration rendering;
- browser/web interaction patterns.

It must not become a second source of truth.

## Communication boundary

The intended direction is:

```text
gamerhq-web
    ↓
GamerHQ Host Web API V1
    ↓
GamerHQ Host Service
    ↓
Skill Runtime
    ↓
Skill Management APIs
    ↓
Skill-owned configuration
```

The web project must never import private Python Skill code.

## API client

`lib/gamerhq-api.ts` mirrors the GamerHQ Host Web API V1 contract.

It supports:

- `listServers()`
- `listSkills(guildId)`
- `getSkill(guildId, skillId)`
- `getManagementSchema(guildId, skillId)`
- `callManagement(...)`
- `setSkillEnabled(...)`

All server and Skill identifiers are URL encoded.

Errors use a stable machine code plus a user-safe message.

## Authentication / BFF rule

The browser must not talk directly to the Discord bot process with a Discord
access token.

Recommended deployment:

```text
Browser
   ↓ secure session cookie
gamerhq-web / BFF
   ↓ trusted server-to-server request
GamerHQ Host Web API
```

The BFF/session layer:

1. completes Discord OAuth server-side;
2. stores only secure session state;
3. obtains manageable Discord guilds;
4. passes trusted identity/authorization to the GamerHQ Host API;
5. never accepts a browser-supplied list of authorized guild IDs.

## Guild authorization

Every Skill operation is scoped by `guildId`.

A user may only see or mutate a guild when the server-side Discord session says
the user can manage it and the GamerHQ host is present there.

The web UI is not an authorization boundary by itself.

## Management UI Schema

The website renders Skill configuration from the portable schema.

Target flow:

```text
GET Skill
→ GET Management Schema
→ call schema.readContract
→ render generic fields
→ user edits
→ Review
→ call schema.writeContract
→ Skill validates
→ revision-safe save
```

A stale revision must surface as a review/reload state, not silently overwrite a
newer Discord or web change.

## Marketplace boundary

The first Runtime API lists Skills installed in the GamerHQ host deployment.

A future Marketplace catalog is separate.

Keep these concepts distinct:

- catalog Available;
- package Installed in host deployment;
- added/installed for a guild;
- Enabled for a guild;
- Configured for a guild;
- Healthy.

The web prototype may visually demonstrate future Marketplace Skills with mock
data, but production APIs must not mislabel registry state as Marketplace state.

## Versioning

The current shared transport contract is:

`/api/v1`

Management UI Schema version is:

`1`

Changing either shape incompatibly requires a new version rather than silently
breaking the other repository.

## Local prototype mode

Until the HTTP transport and Discord OAuth BFF are connected, the web UI may use
typed mock data.

Mock data must remain behind the same platform concepts and must not introduce
web-only business rules.

## Handoff rule

Changes that require new authoritative behavior belong first in GamerHQ.

Examples:

- new Skill capability;
- new Runtime state;
- different enablement semantics;
- new Management API;
- new schema field type.

Changes that only affect presentation belong in gamerhq-web.

Examples:

- dashboard layout;
- Marketplace cards;
- generic field rendering;
- responsive navigation;
- form UX.

When a web feature exposes a missing platform contract, define that contract in
GamerHQ first, then consume it here.
