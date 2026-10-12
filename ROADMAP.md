# GamerHQ Web Roadmap

This roadmap turns the verified project audit into milestone-based execution. It distinguishes committed stabilization work from proposed future opportunities.

Operational tasks belong in GitHub Issues and Pull Requests. This file records direction, milestone outcomes and acceptance criteria rather than duplicating every task.

## Product principles

- Deliver a small, reliable core product before expanding scope.
- Keep GamerHQ Host, web and external Skills independently owned and released.
- Consume public contracts; use handoffs when a required upstream contract is missing.
- Keep the Host authoritative for Skill installation, enablement, configuration and health.
- Do not execute arbitrary Marketplace frontend code.
- Treat security, reproducibility and rollback as product requirements.
- Do not infer production readiness from a successful build alone.

## Scope classification

### Committed scope

- Discord authentication and server authorization;
- My Servers and server dashboard;
- My Skills and Marketplace;
- Add-to-Server for host-available Skills;
- generic schema-driven configuration;
- Skill enable/disable lifecycle;
- live Host and Runtime state;
- stabilization, tests, deployment and release baseline.

### Proposed scope

- richer Account experience;
- Developer tooling;
- improved catalog automation;
- additional generic schema field types when real Skills require them.

Proposed scope is not automatically approved for the next release.

### Future opportunities

- public Skill submission;
- managed hosting plans;
- premium Skills;
- Marketplace revenue sharing;
- AI-assisted Skill development;
- team and agency administration.

### Out of scope for the current alpha/beta path

- GamerHQ Host internals;
- GamerHQ production infrastructure;
- external Skill implementation work;
- billing and revenue sharing;
- enterprise administration;
- broad analytics;
- arbitrary Skill-provided React or JavaScript.

---

## Milestone 1 — Functional Platform Prototype

**Status:** Completed

### Objective

Prove the end-to-end product and architecture model.

### User value

A Discord administrator can authenticate, select a manageable server, inspect Skills, add host-available Skills, configure them generically and control activation.

### Delivered

- server-side Discord OAuth with state and PKCE;
- encrypted HttpOnly sessions;
- server-side guild authorization;
- My Servers and server dashboard;
- live Skill state;
- Marketplace and capability review;
- per-guild Add-to-Server;
- configure-before-enable;
- Management UI Schema V1 renderer;
- revision-safe document save;
- generic collection CRUD flows;
- live channel and role selectors;
- schema-driven schedule hints;
- Progression and Recurring Posts as reference Skills.

### Definition of Done

The repository contains working implementations of the primary information and management flow, backed by public Host contracts rather than only mock screens.

### Residual risk

The milestone proved architecture and functionality, not production readiness.

---

## Milestone 2 — Alpha Stabilization

**Status:** In Progress

**Priority:** P0/P1

### Objective

Turn the functional prototype into a reliable, internally releasable alpha.

### Business and user value

Reduces regression risk, removes misleading prototype behavior and makes the product reproducible for contributors and evaluators.

### Deliverables

- complete PR #25 with live dashboard Skill summaries;
- remove mock data from primary user flows;
- add a dependency lockfile;
- switch CI to deterministic installation;
- add linting and automated tests;
- test security-critical authentication and authorization behavior;
- remove hard-coded guild navigation;
- hide or clearly label placeholder Account and Developer surfaces;
- synchronize Marketplace catalog provenance;
- document current project status and roadmap;
- protect `main` with required checks;
- clean merged/stale branches.

### Dependencies

- existing Host API V1;
- existing Management UI Schema V1;
- independently released Skill metadata for catalog accuracy.

### Acceptance criteria

- typecheck, lint, tests and production build pass in CI;
- dependency installation is reproducible through a committed lockfile;
- no mock data remains in the primary dashboard/server/Skill workflow;
- every visible primary navigation item resolves to a valid authorized route;
- security-critical utilities and authorization decisions have regression coverage;
- catalog entries do not claim incorrect source or install status;
- `main` requires successful checks before merge.

### Definition of Done

A clean checkout can install, validate and build the same alpha deterministically, and all primary user paths are live or explicitly marked unavailable.

### Risks

- introducing a test stack without protecting behavior first;
- over-refactoring the schema renderer during stabilization;
- catalog drift caused by independent Skill releases.

---

## Milestone 3 — Closed Beta Readiness

**Status:** Planned

**Priority:** P1

### Objective

Prepare the web application for controlled use by real Discord server administrators.

### Business and user value

Creates the first credible environment for feedback, operational learning and adoption validation.

### Deliverables

- choose and document the production hosting model;
- secure environment and secret configuration;
- deployment and rollback documentation;
- production health checks and structured error handling;
- loading, empty and failure states for core routes;
- baseline observability and incident notes;
- smoke or end-to-end coverage for the core workflow;
- privacy and data-handling documentation;
- controlled acceptance with at least one real test server;
- first reviewed tagged web release.

### Dependencies

- Milestone 2 complete;
- reachable and compatible GamerHQ Host API;
- a production Discord OAuth application and HTTPS origin.

### Acceptance criteria

- a new operator can deploy the application from documented steps;
- OAuth callback, session cookies and Host connectivity work in the target environment;
- core actions fail safely with user-understandable messages;
- rollback is documented and rehearsed;
- the released commit and environment are identifiable;
- a controlled user can complete login → server → Skill → configure → enable.

### Definition of Done

The product can be operated and rolled back safely for a limited beta cohort.

### Risks

- hosting architecture may expose the internal Host API incorrectly;
- insufficient monitoring may hide failed writes or authentication issues;
- beta scope may expand before reliability is proven.

---

## Milestone 4 — Marketplace Beta

**Status:** Planned

**Priority:** P2

### Objective

Operate a credible, reviewable catalog of independently released Skills.

### Business and user value

Improves discovery and trust while preserving the Host's reviewed package boundary.

### Deliverables

- explicit catalog ownership and update process;
- stable publisher identity and provenance presentation;
- release and compatibility metadata;
- consistent Preview, Available and Installed semantics;
- update and retirement policy;
- catalog/runtime mismatch handling;
- reviewed process for adding independently released Skills.

### Dependencies

- Closed Beta foundation;
- stable Skill release metadata;
- clear ownership decision for the catalog source.

### Acceptance criteria

- every available entry maps to a reviewed, identifiable Skill release;
- preview entries cannot be installed;
- catalog and Runtime state remain visibly distinct;
- version and provenance drift is detected rather than silently hidden;
- catalog updates follow a documented review process.

### Definition of Done

Administrators can discover and evaluate Skills without being misled about availability, trust or installed state.

---

## Milestone 5 — Developer Ecosystem

**Status:** Future Opportunity

**Priority:** P3 until beta evidence exists

### Objective

Allow external developers to prepare, validate and eventually submit Skills.

### Potential deliverables

- developer documentation and SDK onboarding;
- local validation tooling;
- submission/review workflow;
- publication status;
- developer identity and support;
- later commercial and revenue-sharing options.

### Entry criteria

Do not start this milestone until:

- the closed beta is operational;
- installation/configuration flows are stable;
- catalog governance is defined;
- external developers have a documented public contract;
- there is evidence that developer onboarding creates user value.

---

## Prioritized execution backlog

### P0 — Release blocker

#### Repair PR #25

**Outcome:** Live dashboard Skill summaries compile and build.

**Acceptance criteria:**

- authorized client remains available for Skill requests;
- TypeScript strict mode passes;
- production build passes;
- no mock Skill import remains in the dashboard;
- multi-server and zero-server behavior is safe.

### P1 — Reproducible engineering baseline

#### Lock dependencies and strengthen CI

**Outcome:** Clean checkouts produce deterministic validation.

**Acceptance criteria:**

- committed `package-lock.json`;
- CI uses `npm ci`;
- lint, typecheck, tests and build are required;
- dependency/security review is documented.

#### Add critical regression tests

**Outcome:** Security and lifecycle behavior is protected.

**Initial coverage:**

- OAuth return-path validation;
- session seal/unseal;
- Discord permission evaluation;
- unauthorized guild handling;
- schema contract resolution;
- revision conflicts;
- configure-before-enable;
- preview-only install rejection.

#### Fix navigation and provisional surfaces

**Outcome:** Visible navigation is valid and honest.

**Acceptance criteria:**

- no hard-coded guild Marketplace link;
- Marketplace is entered from a selected server context;
- Account and Developer are hidden or clearly marked as future surfaces;
- mobile navigation remains usable.

#### Synchronize Marketplace metadata

**Outcome:** Catalog provenance matches reviewed independent Skill releases.

**Acceptance criteria:**

- Progression source/provenance is correct;
- current reviewed Skills are intentionally included or excluded;
- immutable release identifiers are recorded when applicable;
- ownership of catalog updates is documented.

### P1 — First release baseline

#### Establish deployment and release governance

**Outcome:** The web application can be released and rolled back professionally.

**Acceptance criteria:**

- `main` protected;
- required CI checks enabled;
- deployment target chosen;
- environment/secret setup documented;
- rollback documented;
- CHANGELOG introduced when the first reviewed release is prepared;
- first GitHub release created from an accepted commit.

### P2 — Maintainability

#### Decompose the schema renderer incrementally

Only begin after regression tests exist. Extract utilities and field/collection modules without changing public behavior.

---

## Decisions required

### Catalog ownership

Choose one initial model:

1. versioned static catalog in `gamerhq-web`;
2. separate catalog artifact/repository;
3. public Host catalog contract;
4. later standalone Marketplace service.

For the first alpha, a static catalog in this repository is acceptable if synchronization ownership is explicit.

### Deployment platform

Choose the first supported target, such as a managed Next.js platform or a controlled Node/container deployment. The choice must account for Host API reachability, HTTPS, server-only secrets, observability and rollback.

### Placeholder surfaces

Decide whether Account and Developer belong to the next active milestone. Otherwise remove them from primary navigation until their scope is approved.

### First beta scope

Recommended committed beta scope:

- authentication;
- server selection;
- Marketplace discovery;
- Add-to-Server;
- generic Skill configuration;
- enable/disable lifecycle.

Developer submission, monetization and enterprise functions remain deferred.

## Recommended next release objective

A first reviewed web alpha after the current `0.1.0` package baseline.

A possible version is `0.2.0-alpha.1`; this is a proposal, not an established release decision.

Release readiness requires:

- no release-blocking CI failures;
- live core dashboard state;
- reproducible dependencies;
- critical regression tests;
- valid navigation;
- accurate catalog metadata;
- documented deployment and rollback;
- successful controlled environment acceptance.
