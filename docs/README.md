# GamerHQ Web Documentation

Use this index to find the current project direction, stable technical contracts and engineering workflow.

## Public website

- [Website guide](WEBSITE.md) — pages, switches, member area, privacy rules and how to add a page. Start here.
- [Website release](WEBSITE_RELEASE.md) — release to Staging and Production, rollback, one-time setup.

## Current planning

- [Project Status](PROJECT_STATUS.md) — current maturity, verified implementation, risks and immediate execution focus.
- [Roadmap](../ROADMAP.md) — milestone outcomes, priorities, acceptance criteria and deferred scope.
- [Changelog](../CHANGELOG.md) — notable product, engineering and security changes awaiting the first reviewed release.

## Development, deployment and governance

- [Contributing](../CONTRIBUTING.md) — local setup, branches, pull requests, quality gates, security expectations and release rules.
- [Security Policy](../SECURITY.md) — responsible reporting, trust/data boundaries, secret handling and incident response.
- [Deployment](DEPLOYMENT.md) — first self-hosted Alpha topology, environment, acceptance and rollback procedure.
- [Production HTTP Smoke](PRODUCTION_HTTP_SMOKE.md) — running-image checks for public pages and unauthenticated authentication boundaries.
- [Temporary Alpha Hostname](TEMPORARY_ALPHA_HOSTNAME.md) — optional HTTPS test hostname before an owner-controlled domain is selected.
- [Release Checklist](../RELEASE_CHECKLIST.md) — candidate evidence, manual acceptance and release-decision gates.
- [`AGENTS.md`](../AGENTS.md) — repository ownership and AI-agent handoff boundaries.

## Architecture and security

- [Integration Contract](integration-contract.md) — ownership boundaries and public Host/API dependency model.
- [Authentication Boundary](authentication.md) — Discord OAuth, session and authorization design.
- [Mobile App API](app-api.md) — sign-in and data routes for the GamerHQ mobile app.
- [Marketplace Catalog Governance](marketplace-catalog.md) — catalog ownership, provenance, availability rules and synchronization workflow.

## Maintenance rule

Update `PROJECT_STATUS.md` at meaningful milestones. Track concrete work in GitHub Issues and Pull Requests rather than duplicating every task in Markdown.
