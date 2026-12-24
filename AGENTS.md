# gamerhq-web repository instructions

This repository owns the GamerHQ web client and web UX. It consumes public GamerHQ Host/API contracts and must not become a second source of truth for Skill installation, enablement or Skill-owned configuration.

## Repository ownership

One repository = one autonomous worker / one clear responsibility.

### REPOSITORY OWNERSHIP

Repository:
`Duy-Phan96/gamerhq-web`

This project owns:
- Discord login and session UX;
- My Servers, server dashboard, My Skills and Marketplace UI;
- schema-driven Skill configuration rendering;
- browser/BFF interaction patterns;
- the typed client for public GamerHQ Host/API contracts;
- this repository's issues, branches, pull requests, tests, CI, versioning, releases and documentation.

This project does NOT own:
- `Duy-Phan96/GamerHQ` Host/Runtime/SDK internals or production infrastructure;
- any `gamerhq-skill-*` implementation;
- another repository's release process, branches, PRs or internal architecture.

External public contracts consumed:
- GamerHQ Host Web API;
- Management UI Schema;
- versioned Management APIs and Runtime/Skill lifecycle state exposed through public Host contracts.

Other repositories currently required:
- GamerHQ only as the provider of the public Host/API contracts consumed by this client.

Outstanding handoffs:
- none unless a web feature requires a missing upstream public contract.

## Handoffs instead of cross-repository changes

- Release the web application independently.
- Consume public GamerHQ Host/API contracts; never modify GamerHQ Host or Skill implementation code from this project unless the owner explicitly authorizes cross-repository work.
- Read-only inspection of external public contracts, released versions, immutable commits and compatibility documentation is allowed.
- If a required Host/Runtime/SDK or Skill contract is missing, finish all possible web work, identify the exact blocker and stop at a handoff.
- The receiving repository owns its architecture and implementation decision.
- Do not create a second source of truth for Host/Skill state.

Use this handoff shape when another repository must change:

```text
HANDOFF REQUIRED

FROM REPOSITORY:
Duy-Phan96/gamerhq-web

TARGET REPOSITORY:
<owning repository>

PROBLEM:
<missing public capability or contract>

WHY THIS BELONGS TO THE TARGET:
<ownership / architecture boundary>

REQUESTED OUTCOME:
<required public behavior or contract>

CURRENT CONTRACT / VERSION:
<relevant API/schema/runtime version>

ACCEPTANCE CRITERIA:
- ...

COMPATIBILITY / MIGRATION CONSTRAINTS:
- ...

SECURITY / CAPABILITY IMPACT:
- ...

NON-GOALS:
- ...

SOURCE PROJECT STATUS:
<what is complete here and what remains blocked>

WHEN COMPLETE:
<released version / immutable commit / API this repo should consume>
```

## Durable GamerHQ Host queue

When a handoff targets `Duy-Phan96/GamerHQ`, do not leave it only as a prompt in chat.

- Search the GamerHQ issue tracker first for an open or recently completed issue representing the same requested outcome.
- If one exists, update/comment on that issue instead of creating a duplicate.
- If none exists and GitHub write access is available, create a GamerHQ issue titled `[HANDOFF QUEUE][P0-P3] <outcome>` and record `QUEUED` status, the source repository, problem, requested outcome, acceptance criteria, compatibility/security constraints, non-goals, source-project status and release impact.
- Link the GamerHQ queue issue back from the relevant gamerhq-web issue or PR so both repositories retain the coordination history.
- The queue issue is the durable source of truth. A pasted prompt may still be provided for readability, but the owner should not have to paste it into the GamerHQ project again.
- Creating the queue item does not authorize this repository to implement GamerHQ code, interrupt an active GamerHQ workstream, merge, release or deploy. The GamerHQ repository decides scheduling and implementation under its own rules.
- If GitHub write access is unavailable or the write fails, state clearly that the handoff was **not queued** and provide the complete prompt. Never claim that GamerHQ or another ChatGPT project was notified without a durable queue record.
- When the target repository returns a branch, PR, immutable commit or release, update the source issue/PR and continue only against the released public contract.

## Progressive enhancement

Preserve working behavior and established UX by default. Extend existing systems
incrementally rather than replacing them wholesale. Before every feature: inspect
existing functionality and UX; find the smallest compatible extension; preserve
interaction patterns and terminology; avoid broad redesigns unless requested;
document unavoidable breaking UX changes; explain alternatives before major
changes requiring product-owner decisions; add regression tests for previously
supported flows. Apply this across Host, Skills, Web and future components.
See [contribution guidance](CONTRIBUTING.md#progressive-enhancement).

## Independent releases

A green gamerhq-web PR means this repository may be ready for review/release. It does not mean the GamerHQ production server should update.

Use release states such as:
- READY FOR REVIEW
- READY FOR RELEASE
- RELEASED
- BLOCKED BY HANDOFF
- WAITING FOR PUBLIC CONTRACT
- COMPATIBLE WITH HOST API / SCHEMA VERSION

Do not coordinate or control another repository's release lifecycle from this project.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
