# GamerHQ Integration Contract

## Project ownership

**GamerHQ owns the Host / Runtime / SDK repository.**

Repository:

`Duy-Phan96/GamerHQ`

It owns its public and private Host-side architecture, including:

- Discord host integration;
- Skill Runtime / SDK;
- Skill registry;
- per-guild enablement;
- Skill health;
- capabilities;
- Management UI Schema;
- Skill-owned configuration routing;
- versioned Management API routing.

**gamerhq-web is an independent web client repository.**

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

Neither repository owns the other's internal implementation or release lifecycle.

## Communication boundary

### Event Manager V2 candidate collection extensions

The authorized transformation is tracked by Host issue #172 and Host PR #173.
Management UI Schema 1 collection metadata may additionally declare:

- `revisionPath` and `expectedRevisionKey`: read the current item revision from
  the fresh `getContract` response (after `itemReadPath`) and include it in writes;
  delete previews must return the same revision path. Missing revisions block the
  UI action with a reload message rather than silently omitting the guard.
- `previewRequired`: require a successful `validateContract` response for the
  exact current draft before enabling confirmation. Any changed field invalidates
  the preview. Domain validation remains the Skill's responsibility.
- `createRequestIdKey`: inject one client-generated request ID per open create
  editor and retain it across submission retries. The Skill implements persistent
  idempotency; the browser does not become a second state authority.

Older schemas may omit these fields. Weekday multi-select options remain strings
through the generic renderer; the Skill normalizes its own domain representation.
Checkboxes support independent keyboard/touch selection without modifier keys.
Create and edit use the same fields and validation; no Event Manager domain is
implemented in React.

Event Manager candidate source is
`Duy-Phan96/gamerhq-skill-event-manager`, PR #1. The catalog is preview-only;
package availability, install state and health still come from the Host.
There are no fake update/uninstall/deployment-history actions: the current Host
API does not expose those operations.

The intended dependency direction is:

```text
public GamerHQ Host/API contract
    ↓
gamerhq-web
```

At runtime the request path is:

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

The web project must never import private Python Skill code or Host internals.

## API client

`lib/gamerhq-api.ts` mirrors the public GamerHQ Host Web API V1 contract.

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

For document-style forms, optional schema document bindings describe the
read path, write path, revision path and expected-revision payload key. The web
client must derive the Management API payload from those bindings rather than
hard-coding a Skill-specific shape.

The save action re-checks the Discord session, guild authorization, current Skill
state and current Management UI Schema on the server before calling the declared
write contract.

A stale revision is returned by the Host API as HTTP 409 with machine code
`management_conflict`. The UI surfaces that as a reload/review state instead of
silently overwriting a newer Discord or web change.

## Marketplace boundary

The current Runtime API exposes Skills available in the Host deployment.

A Marketplace catalog is a separate concern.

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
breaking the consumer.

The Host and web client release independently. Compatibility is expressed through
public contract versions, released versions and immutable commits, not by a central
cross-repository release controller.

## Local prototype mode

Until a required public integration is available, the web UI may use typed mock data
for explicitly prototype-only surfaces.

Mock data must remain behind the same platform concepts and must not introduce
web-only business rules or pretend that an unavailable upstream contract exists.

## Handoff rule

Changes that affect only presentation belong in gamerhq-web.

Examples:

- dashboard layout;
- Marketplace cards;
- generic field rendering;
- responsive navigation;
- form UX.

If a web feature requires authoritative behavior that the current public Host/API
contract does not provide, gamerhq-web must not implement that behavior inside
GamerHQ or another Skill repository.

Instead:

1. finish everything possible inside gamerhq-web;
2. describe the missing public contract and why it is required;
3. produce a `HANDOFF REQUIRED` prompt for the repository that owns that contract;
4. stop the cross-repository portion of the work;
5. consume the released public contract only after the owning repository provides it.

Examples of upstream-owned requirements include:

- new Skill capability;
- new Runtime state;
- different enablement semantics;
- new Management API;
- new schema field type.

The handoff specifies the required public outcome and compatibility constraints.
The receiving repository owns the implementation decision.

## Platform neutrality and GamerHQ as first customer

The GamerHQ community is the first real consumer of the platform, not the
platform itself.

The long-term model is:

```text
Neutral Platform
├── Runtime / SDK
├── Host API
├── Web dashboard
├── Marketplace
└── Skill ecosystem
        ↑
        │
   GamerHQ
   first reference customer
```

The web application must therefore avoid hard-coding GamerHQ-specific:

- server names;
- channel names;
- categories;
- roles;
- gaming-only navigation assumptions;
- Skill availability.

GamerHQ may remain the default Gaming template and may also temporarily host
platform support/community areas, but those are product choices rather than
platform requirements.

A future user should be able to sign in and manage unrelated Discord
communities through the same dashboard.

GamerHQ-specific defaults should eventually be expressed as templates and
installed Skills, not as assumptions inside the generic renderer or API client.

When a web feature needs behavior that only GamerHQ currently exposes, first ask
whether that behavior belongs in:

1. a reusable Skill;
2. a generic host contract;
3. a GamerHQ Gaming template;
4. truly GamerHQ-specific presentation.

If the answer points outside gamerhq-web, create a handoff rather than modifying
that repository from this project.

Do not silently push GamerHQ-specific business logic into shared web code.
