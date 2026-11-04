# Contributing to GamerHQ Web

GamerHQ Web is the independent web client for the GamerHQ Skill Platform. It consumes public GamerHQ Host/API contracts and must not become a second source of truth for Runtime, Skill configuration or package availability.

Read [`AGENTS.md`](AGENTS.md), [`ROADMAP.md`](ROADMAP.md), [`docs/PROJECT_STATUS.md`](docs/PROJECT_STATUS.md) and [`SECURITY.md`](SECURITY.md) before making substantial changes.

## Progressive enhancement

Preserve working behavior and established UX by default. Extend existing systems
incrementally rather than replacing them wholesale. This policy applies to Host,
Skills, Web and future platform components.

1. Inspect existing functionality, presentation and interaction flows.
2. Identify the smallest compatible extension and reuse existing controls/services.
3. Preserve established interaction patterns and terminology.
4. Avoid broad redesigns unless explicitly requested.
5. Document unavoidable breaking UX changes and compatibility impact.
6. Explain alternatives before major changes requiring product-owner decisions;
   obtain that direction before implementing the new product flow.
7. Add regression tests for previously supported workflows and snapshots where useful.

Keep Host/Skill state authoritative and consume public contracts. An internal
architecture change does not authorize a replacement UI. The compact Discord
Event Manager compatibility work is owned by [Host #208](https://github.com/Duy-Phan96/GamerHQ/issues/208);
this Web change is development policy only and changes no application or release.

## Repository scope

This repository owns:

- Discord login and session UX;
- My Servers, server dashboard, My Skills and Marketplace UX;
- schema-driven Skill configuration rendering;
- browser/BFF behavior;
- its typed client for public Host APIs;
- its tests, CI, releases and documentation.

It does not own GamerHQ Host, Runtime, SDK, production infrastructure or external Skill implementations. Missing upstream behavior requires a documented handoff rather than a cross-repository change from this project.

## Local setup

```bash
cp .env.example .env.local
npm ci
npm run dev
```

Keep all real credentials in local or deployment environment storage. Never commit `.env.local`, Discord credentials, Host service secrets, session secrets or private user data.

## Branches

Create a focused branch from the current reviewed `main`.

Recommended prefixes:

- `feat/` — user-facing behavior;
- `fix/` — defects;
- `test/` — regression coverage;
- `ci/` — build and quality gates;
- `docs/` — documentation only;
- `chore/` — maintenance without product behavior changes.

Do not perform substantial work directly on `main`.

## Pull requests

Each substantial change should have a pull request containing:

- the problem and intended outcome;
- user, security or operational impact;
- architecture and ownership implications;
- validation evidence;
- migration or compatibility impact, when relevant;
- linked Issue or handoff, when one exists;
- explicit non-goals for potentially broad work.

The repository pull-request template provides the expected evidence structure. Complete the relevant sections and use `None` explicitly rather than deleting security, compatibility or release-impact questions without explanation.

Prefer small, coherent pull requests. Do not combine unrelated refactoring, feature work and dependency changes without a concrete reason.

## Required validation

Before merge, the complete Web Checks workflow must pass:

```bash
npm ci --no-audit --no-fund
npm run lint
npm run typecheck
npm test
npm run build
```

The workflow also validates deployment Compose, the production image, security headers and the container-side private Host preflight. It is intentionally read-only. A green build does not by itself mean the application is accepted for production deployment.

### Dependency changes

- update `package.json` and commit the resulting `package-lock.json`;
- use deterministic `npm ci` in validation;
- do not merge unresolved peer-dependency overrides;
- document compatibility pins that cannot yet be upgraded;
- track deferred upgrades through GitHub Issues.

ESLint is currently pinned for compatibility with the official Next.js plugin chain. See Issue #32 before changing that pin.

Dependabot checks npm and GitHub Actions weekly. Related minor and patch updates are grouped to reduce noise; major updates remain explicit for focused review. ESLint major updates stay ignored until Issue #32 is resolved. Dependabot pull requests are never auto-merged: they require the same complete Web Checks gate and review as human-authored dependency changes, including security updates.

## Security expectations

Changes touching authentication, sessions, authorization, guild-scoped actions, Management API routing or Marketplace installation require focused regression tests.

Preserve these boundaries:

- Discord tokens and service secrets never enter browser JavaScript;
- every guild-scoped write is reauthorized server-side;
- the server reloads authoritative Skill state and Management UI Schema before writes;
- browser code does not choose arbitrary Management contract IDs;
- Marketplace entries do not download executable code at runtime;
- preview-only Skills cannot be installed;
- disabling a Skill does not delete Skill-owned configuration.

Follow `SECURITY.md` for vulnerability reporting, data handling, logging evidence and incident response. Do not open a public Issue with exploit details, secrets, access tokens, private Discord IDs or private API responses.

Do not include secrets, access tokens, private Discord IDs or private API responses in Issues, pull requests, logs or screenshots.

## Review and merge policy

The intended merge flow is:

```text
Issue / approved task
→ focused branch
→ pull request
→ Web Checks
→ review
→ squash merge to main
```

`main` should require the complete Web Checks status before merge. Repository-level enforcement is tracked in Issue #33.

Do not force-push `main`, bypass failing checks, or merge a red pull request because GitHub reports it as conflict-free.

## Issues and priorities

Use GitHub Issues for operational work rather than duplicating every task in Markdown.

Priority meanings:

- **P0** — security, data integrity, active incident or release blocker;
- **P1** — Alpha/Beta milestone blocker or essential product functionality;
- **P2** — important maintainability or product improvement;
- **P3** — optional polish or future opportunity.

An Issue should describe the outcome, priority, dependencies and measurable acceptance criteria.

## Cross-repository handoffs

When a required public Host, Runtime, SDK or Skill contract is missing:

1. finish all possible work inside `gamerhq-web`;
2. identify the exact blocker;
3. write a `HANDOFF REQUIRED` prompt using the format in `AGENTS.md`;
4. stop the cross-repository portion;
5. consume only the reviewed public contract or released immutable package later.

Do not create branches, commits or pull requests in another repository from this project.

## Releases

GamerHQ Web releases independently from GamerHQ Host and external Skills.

A release candidate must identify:

- the exact web commit;
- included changes and linked Issues/PRs;
- required environment and public Host contract compatibility;
- complete CI evidence;
- manual acceptance checks;
- deployment and rollback procedure;
- an explicit release decision.

The self-hosted Alpha deployment baseline exists, but production acceptance remains tracked in Issue #34. Do not tag or deploy solely because CI and the container-side preflight pass in an isolated test environment.
