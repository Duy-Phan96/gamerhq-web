# GamerHQ Web — Project Status

> Updated: 2026-10-12
>
> This document records the evidence-based project status and current execution focus. Update it at meaningful milestones; use GitHub Issues and Pull Requests for day-to-day task tracking.

## Executive summary

`gamerhq-web` is the user-facing web client for the GamerHQ Skill Platform. It allows Discord administrators to authenticate, choose manageable servers, inspect and install host-available Skills, configure them through declarative schemas, and control their lifecycle.

The project is currently an **advanced alpha / functional platform prototype**.

The architecture is stronger than the engineering and release process. Core product flows are implemented, the primary dashboard uses live Host-backed Skill summaries, dependencies are reproducible, and the first security regression suite now protects session cryptography, OAuth return paths and Discord management permissions. The remaining stabilization work is broader test coverage, linting, deployment documentation, release governance and user-facing polish before a controlled beta.

The immediate strategy is:

> Stabilize and release the existing core workflow before adding new platform surfaces.

## Repository responsibility

This repository owns:

- Discord login and session UX;
- My Servers and server dashboard UX;
- My Skills and Marketplace UX;
- schema-driven Skill configuration rendering;
- browser/BFF interaction patterns;
- the typed client for public GamerHQ Host APIs;
- its own tests, CI, versioning, releases and documentation.

This repository does not own:

- GamerHQ Host, Runtime or SDK internals;
- GamerHQ production infrastructure;
- external Skill implementations;
- another repository's release lifecycle.

Missing upstream contracts must be handled through a documented handoff rather than cross-repository implementation.

## Product vision

### Target users

- Discord server owners;
- community managers;
- moderators with server-management permissions;
- creators and small community teams;
- later, external Skill developers.

### Core problem

Discord community functionality is usually spread across separate bots, commands, dashboards and configuration models. GamerHQ Web provides one consistent management flow:

```text
Discord login
→ manageable servers
→ installed Skills
→ Marketplace
→ configuration
→ activation
```

### Core value proposition

The main differentiator is a secure, generic management UI for independently developed Skills.

Skills expose declarative Management UI Schemas and versioned Management APIs. The web application renders those contracts without importing private Skill code or executing arbitrary Marketplace-provided frontend code.

## Verified implementation

### Authentication and authorization

- server-side Discord OAuth;
- OAuth state and PKCE S256;
- encrypted HttpOnly session cookies;
- origin-safe local OAuth return paths;
- server-side Discord guild lookup;
- owner, Administrator and Manage Server permission checks;
- server-side intersection with guilds connected to the GamerHQ Host;
- per-request reauthorization for guild-scoped writes.

### Live platform integration

- My Servers backed by live Discord and Host state;
- server dashboard backed by live Host state;
- dashboard Skill totals aggregated from live Host state across authorized servers;
- My Skills backed by live Runtime state;
- Skill detail and health state;
- Add-to-Server for host-available packages;
- configure-before-enable lifecycle;
- reviewed enable and disable flow;
- capability and missing-capability display.

### Generic Skill management

- Management UI Schema V1 rendering;
- document-style configuration;
- revision-safe save and conflict handling;
- generic collection create, validate, read, edit, pause/resume and delete flows;
- live Discord channel and role selectors;
- schema-driven schedule modes, presets, limits and help text;
- Progression as a document-style reference Skill;
- Recurring Posts as a collection-style reference Skill.

### Marketplace boundary

- Catalog presentation is distinct from Runtime state;
- Marketplace actions do not download arbitrary code at runtime;
- Add-to-Server succeeds only for packages already available in the Host deployment;
- catalog/runtime version mismatches can be displayed explicitly.

### Engineering baseline

- strict TypeScript checking;
- committed npm lockfile and deterministic `npm ci` installation;
- dependency-free TypeScript tests through Node's built-in test runner;
- regression coverage for local return paths, Discord management permissions and session cryptography;
- typecheck, test and production build validation in CI.

## Incomplete or provisional areas

### Test depth and linting

The initial security suite is established, but management writes, revision conflicts, unauthorized guild actions, Skill lifecycle controls and Marketplace restrictions still need focused regression coverage. A lint gate is not yet configured.

### Account surface

The Account page is currently a placeholder. No account preference or session-management product scope has been approved.

### Developer surface

The Developer page is currently a placeholder. Skill creation, validation, submission and publication are future opportunities, not committed beta scope.

### Marketplace catalog

The static catalog requires a clear synchronization rule with independently released Skills. Provenance and availability must not drift from reviewed Skill releases and Host availability.

### Deployment and release

No complete production deployment, rollback or first tagged web release is documented yet.

## Project health

| Dimension | Rating | Assessment |
| --- | ---: | --- |
| Product maturity | 2/5 | Functional alpha prototype; not yet release-operational |
| Architecture | 4/5 | Clear Host/web/Skill boundaries and generic schema model |
| Feature completeness | 3/5 | Core workflow exists; some visible surfaces remain provisional |
| Documentation | 3/5 | Product, contracts, status and roadmap are documented; operational docs remain |
| Code quality | 3/5 | Strict TypeScript and clear layers; renderer complexity is growing |
| Testing | 2/5 | Initial security regression suite exists; broader product coverage remains |
| CI/CD | 3/5 | Deterministic install, typecheck, tests and build; no lint or release automation yet |
| Security | 3/5 | Strong design and first regression coverage; more write-path tests remain |
| Deployment | 1/5 | No reproducible production and rollback baseline yet |
| User experience | 3/5 | Coherent base UI; navigation and placeholders need cleanup |
| Business readiness | 2/5 | Clear value proposition, but no controlled beta evidence yet |

## Most important strengths

1. **Clear ownership boundaries** — web, Host and Skills have distinct responsibilities.
2. **Strong security architecture** — OAuth, encrypted server-side sessions and repeated authorization checks are built into the design and now partially regression-tested.
3. **Real generic configuration proof** — substantially different Skills use the same schema-driven renderer.

## Highest-impact weaknesses

1. Automated tests do not yet cover management writes and lifecycle operations.
2. No documented production deployment, rollback or release process.
3. Visible navigation includes provisional or hard-coded surfaces.
4. Marketplace catalog metadata can drift from independent Skill releases and Host availability.
5. `main` does not yet enforce a complete professional quality gate.

## Current risks and technical debt

### P1 — Expand regression coverage

Next test targets:

- unauthorized guild access on server actions;
- schema-declared collection contract resolution;
- revision conflicts;
- configure-before-enable;
- preview-only Marketplace restrictions;
- Host/API error normalization.

### P1 — Navigation correctness

The global Marketplace link must not assume a hard-coded guild. Account and Developer should not appear as mature product surfaces while they remain placeholders.

### P1 — Catalog accuracy

Marketplace source, version and installation metadata must be reviewed against independent Skill releases and the public Host contract.

### P2 — Renderer complexity

`components/schema-renderer.tsx` has accumulated field rendering, schedules, collections, review flows and mutation feedback. It should be decomposed gradually only after behavior is protected by tests.

## Strategic direction

Continue:

- schema-driven UI;
- Host as authoritative source of truth;
- server-side authorization;
- Catalog/Runtime separation;
- capability transparency;
- independent repository releases and handoffs.

Change now:

- expand tests and add linting;
- track planned work through Issues and milestones;
- protect `main` with required checks;
- remove provisional navigation from primary flows;
- document deployment and rollback;
- publish the first reviewed alpha release.

Postpone:

- billing and revenue sharing;
- public Skill submission;
- AI Skill Builder;
- enterprise multi-tenant features;
- broad analytics;
- complex account preferences.

## Current execution order

1. Add linting and expand management/lifecycle regression tests.
2. Clean up user-facing navigation and provisional surfaces.
3. Synchronize Marketplace catalog provenance and availability.
4. Protect `main` and formalize Issues/milestones.
5. Establish the first deployable and tagged web alpha release.

## Status vocabulary

Use these states in project reports:

- `READY FOR REVIEW`
- `READY FOR RELEASE`
- `RELEASED`
- `BLOCKED BY HANDOFF`
- `WAITING FOR PUBLIC CONTRACT`
- `COMPATIBLE WITH HOST API / SCHEMA VERSION`

A green web PR never implies that the GamerHQ production server should update.
