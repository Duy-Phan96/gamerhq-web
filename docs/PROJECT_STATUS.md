# GamerHQ Web — Project Status

> Updated: 2026-12-23
>
> This document records the evidence-based project status and current execution focus. Update it at meaningful milestones; use GitHub Issues and Pull Requests for day-to-day task tracking.

## Executive summary

**Status: public website in development.** On 2026-12-22 the owner resumed Web
development for a public GamerHQ community website in this repository. Planned
order: landing page, read-only bot API (GamerHQ repository), event calendar, games
and streamer cards, leaderboard, Discord login with member card. These parts are built;
since 2026-12-23 the site runs on Staging, where the owner tests it. It is not public.
Domain (`gamerhq.app`) and invite are decided. Before the public launch the site still
needs the legal details on the server, DNS and a first Production release.
What exists and how it works: [WEBSITE.md](WEBSITE.md). What comes next:
[website roadmap](https://github.com/Duy-Phan96/GamerHQ/blob/develop/docs/ROADMAP.md#website).

**The Skill dashboard stays FROZEN** and is off by default
(`GAMERHQ_DASHBOARD_ENABLED`). The GamerHQ Discord server is the immediate priority.
Dashboard feature development, deployment, and domain, DNS, HTTPS, OAuth and staging
activation work are paused. The platform's final brand and commercial domain
are undecided. Existing Web work and public Host contracts are retained.
During the freeze, essential security fixes or narrowly scoped compatibility
changes require explicit justification. Only the owner can resume dashboard
development. The staging handoff remains recorded in [Host #166](https://github.com/Duy-Phan96/GamerHQ/issues/166).

The owner-authorized platform transformation is tracked in
[Host #172](https://github.com/Duy-Phan96/GamerHQ/issues/172).
The Event Manager V2 candidate consumes additive public collection metadata
from [Host #173](https://github.com/Duy-Phan96/GamerHQ/pull/173).
This client now supports revision-safe collection edits/deletes, mandatory fresh
preview confirmation, stable creation request IDs and touch-friendly checkbox
multi-selects. Event Manager 0.1.2 is installed on the isolated Host staging
environment, where manual Discord acceptance is pending. Web presents
successful Host package history for installed Skills. Package update and
removal are Host operator operations. Live Web acceptance requires the staging
HTTPS/OAuth path and private deployment access tracked in GamerHQ #166.

`gamerhq-web` is the user-facing web client for the GamerHQ Skill Platform. It allows Discord administrators to authenticate, choose manageable servers, inspect and add Host-available Skills, configure them through declarative schemas, and control their lifecycle.

The project is an **advanced Alpha with a reproducible self-hosted deployment baseline**.

The core workflow is live rather than mock-driven. Dependencies are reproducible, and CI validates install, lint, typecheck, regression tests, the Next.js production build, the production container, its liveness/security boundary and a container-side private Host preflight. Authentication, Discord authorization, Marketplace provenance, Management contract selection, server-action boundaries and Skill lifecycle policies have focused automated coverage.

The remaining work is primarily owner-controlled release acceptance:

- repository-level protection of `main`;
- production domain, reverse proxy and private Docker-network configuration;
- controlled Discord/Host acceptance in the target environment;
- rollback rehearsal;
- the first reviewed and tagged Web Alpha release.

The immediate strategy remains:

> Accept and release the existing core workflow before adding new platform surfaces.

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
- per-request reauthorization for guild-scoped writes;
- tested rejection of absent sessions before guild resolution;
- tested rejection of unauthorized guild contexts before Host reads or writes.

### Live platform integration

- My Servers backed by live Discord and Host state;
- server dashboard backed by live Host state;
- dashboard Skill totals aggregated from live Host state across authorized servers;
- My Skills backed by live Runtime state;
- Skill detail and health state;
- Add-to-Server for Host-available packages;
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
- tested server-side collection-contract resolution;
- tested schema-driven document payload construction;
- tested lifecycle and Host-error policies;
- tested route revalidation after successful configuration, lifecycle and collection writes;
- Progression as a document-style reference Skill;
- Recurring Posts as a collection-style reference Skill.

### Marketplace boundary

- Catalog presentation is distinct from Runtime state;
- Marketplace actions do not download arbitrary code at runtime;
- Add-to-Server succeeds only for packages already available in the Host deployment;
- catalog/runtime version mismatches can be displayed explicitly;
- external package entries record immutable provenance;
- Progression and Recurring Posts reflect accepted Host `main` package availability;
- Awin Affiliate is visible only as a reviewed preview until an accepted Host release includes it;
- catalog availability and provenance rules are documented and tested;
- Marketplace install authorization and affected-route revalidation are tested.

### Engineering baseline

- committed npm lockfile and deterministic `npm ci` installation;
- ESLint Core Web Vitals and TypeScript rules with zero-warning enforcement;
- strict TypeScript checking;
- dependency-free TypeScript/JavaScript tests through Node's built-in test runner;
- regression coverage for OAuth return paths, session cryptography and Discord management permissions;
- regression coverage for Marketplace catalog and install policy;
- regression coverage for Management contract routing, payloads, conflicts and lifecycle policy;
- regression coverage for server-action session, authorization and revalidation boundaries;
- regression coverage for production environment validation, Host authentication rejection and empty-scope response policy;
- Next.js production build validation;
- production Docker image build validation;
- production-container liveness and security-header smoke test;
- production-container preflight against an isolated private-network Host mock;
- read-only CI permissions in the final workflow.

### Deployment baseline

- Next.js standalone production output;
- multi-stage non-root Docker image;
- loopback-only Compose example;
- explicit private Host-network requirement;
- minimal no-cache `/api/health` liveness endpoint;
- private owner-run `scripts/production-preflight.mjs` command;
- runtime release identifier;
- production environment template without real credentials;
- documented HTTPS reverse-proxy boundary;
- documented manual acceptance and rollback procedure;
- release checklist with explicit decision states.

The production preflight validates configuration, rejects loopback Host origins and placeholder release identities, verifies that invalid Host credentials receive HTTP 401, and confirms that an authenticated empty guild scope returns no server data. It is not a public readiness endpoint and does not replace manual OAuth, guild, Skill or rollback acceptance.

### Documentation and governance

- repository ownership and handoff rules;
- evidence-based project status;
- strategic milestone roadmap;
- authentication and integration contracts;
- Marketplace catalog governance;
- contribution and pull-request workflow;
- Unreleased changelog baseline;
- deployment and rollback guide;
- reusable release checklist;
- concrete GitHub Issues for dependency, branch-protection and release acceptance work.

## Incomplete or provisional areas

### Repository settings

The complete Web Checks gate exists, but `main` is not yet protected by repository rules. Required owner configuration is tracked in Issue #33.

### Account and Developer surfaces

The placeholder pages still exist in source code, but they are no longer presented as mature primary-navigation features. No account-preference or public Skill-submission scope has been approved.

### Deployment acceptance and first release

The first deployment topology, private container preflight and rollback process are documented and validated in CI. The production domain, exact reverse-proxy configuration, accepted private Host network, Discord production callback, manual environment acceptance and first immutable tag remain tracked in Issue #34.

No production deployment or tagged GitHub release has been completed.

### Dependency maintenance

ESLint 9.39.5 is pinned because the official Next.js 16.3.8 plugin chain is not yet compatible with ESLint 10. The later upgrade is tracked in Issue #32.

## Project health

| Dimension | Rating | Assessment |
| --- | ---: | --- |
| Product maturity | 3/5 | Advanced Alpha with a reproducible image; no accepted live release yet |
| Architecture | 4/5 | Clear Host/web/Skill boundaries and generic schema model |
| Feature completeness | 4/5 | Primary management workflow exists; deferred surfaces remain intentionally out of scope |
| Documentation | 4/5 | Product, contracts, status, roadmap, contribution, deployment, rollback and release gates are documented |
| Code quality | 4/5 | Strict types, lint gate and tested policy/action modules; renderer complexity remains technical debt |
| Testing | 4/5 | Critical auth, Marketplace, Management, lifecycle, action and production-preflight boundaries are covered |
| CI/CD | 4/5 | Deterministic checks, image build, liveness/security checks and private-network preflight; no automatic production deployment |
| Security | 4/5 | Strong boundaries and targeted regression coverage; live environment acceptance remains |
| Deployment | 2/5 | Reproducible container, preflight and rollback procedure exist; domain, infrastructure and rehearsal remain |
| User experience | 3/5 | Coherent core flow and safe navigation; real-user usability testing remains |
| Business readiness | 2/5 | Clear value proposition; no controlled beta or operating evidence yet |

## Most important strengths

1. **Clear ownership boundaries** — web, Host and Skills have distinct responsibilities.
2. **Strong security architecture** — OAuth, encrypted server-side sessions, repeated authorization and schema-resolved contracts are built into the design and regression-tested.
3. **Real generic configuration proof** — substantially different Skills use the same schema-driven renderer and Management API model.

## Highest-impact weaknesses

1. No accepted live deployment, rollback rehearsal or tagged Web release.
2. `main` does not yet enforce required checks through repository settings.
3. Production domain, reverse proxy and private Host-network values remain owner decisions.
4. No controlled-beta or real-user acceptance evidence exists.
5. `components/schema-renderer.tsx` remains a large concentration of UI behavior.

## Current risks and technical debt

### P1 — Production acceptance and first release

Issue #34 must complete the domain, Host API connectivity, HTTPS, OAuth callback, secrets, owner-run preflight, manual smoke tests, rollback rehearsal and accepted tag before external testing.

### P1 — Branch protection

Issue #33 requires owner configuration so failing or unreviewed changes cannot reach `main`.

### P2 — ESLint 10 compatibility

Issue #32 tracks the dependency-chain upgrade once the official Next.js plugins support ESLint 10 without peer overrides or runtime failures.

### P2 — Renderer complexity

`components/schema-renderer.tsx` contains field rendering, schedules, collections, review flows and mutation feedback. Decompose it gradually only when tests protect the affected behavior.

## Strategic direction

Continue:

- schema-driven UI;
- Host as authoritative source of truth;
- server-side authorization;
- Catalog/Runtime separation;
- capability transparency;
- independent repository releases and handoffs;
- immutable, explicitly accepted web deployments.

Change now:

- configure branch protection;
- select the production domain and private network values;
- configure the reverse proxy and Discord production callback;
- run the production preflight in the accepted environment;
- rehearse deployment and rollback;
- publish the first reviewed Alpha release only after manual acceptance.

Postpone:

- billing and revenue sharing;
- public Skill submission;
- AI Skill Builder;
- enterprise multi-tenant features;
- broad analytics;
- complex account preferences;
- multi-instance deployment until a single accepted instance has operating evidence.

## Current execution order

1. Apply the owner repository rule in Issue #33.
2. Configure the controlled environment described in Issue #34.
3. Run the container-side production preflight.
4. Perform the manual acceptance and rollback rehearsal.
5. Prepare and publish the first tagged Web Alpha release.
6. Revisit renderer decomposition and ESLint 10 maintenance after the Alpha baseline.

## Status vocabulary

Use these states in project reports:

- `READY FOR REVIEW`
- `READY FOR RELEASE`
- `READY FOR MANUAL ACCEPTANCE`
- `ACCEPTED FOR RELEASE`
- `RELEASED`
- `ROLLED BACK`
- `BLOCKED BY HANDOFF`
- `WAITING FOR PUBLIC CONTRACT`
- `COMPATIBLE WITH HOST API / SCHEMA VERSION`

A green web PR never implies that the GamerHQ production server should update.
