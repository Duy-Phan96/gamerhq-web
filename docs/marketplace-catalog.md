# Marketplace Catalog Governance

The Marketplace catalog is web-owned presentation metadata. It is not the authoritative Runtime registry and it never installs executable packages by itself.

## Source-of-truth boundary

The web catalog answers:

- whether a Skill is discoverable;
- which version and publisher are presented;
- which capabilities are disclosed before installation;
- where the reviewed source comes from;
- whether the entry is available or a preview.

The GamerHQ Host remains authoritative for:

- whether the package exists in the current deployment;
- whether it is added to a guild;
- whether it is enabled, configured and healthy;
- which Runtime capabilities are actually granted.

A catalog entry must never cause the web application to download or execute arbitrary Skill code.

## Release-status policy

### Available

Use `available` only when the Skill is either:

- built into the currently accepted Host release; or
- installed through an immutable package pin in the currently accepted Host `main` release.

Available entries must be platform-reviewed and use either `host-builtin` or `host-pinned` installation policy.

### Preview

Use `preview` when the Skill is:

- a product concept;
- independently released but not yet present in the accepted Host release; or
- reviewed on an integration branch but not yet accepted for production Host deployment.

Preview entries must use `preview-only`. They remain visible for product discovery but cannot be added through the web application.

## Provenance requirements

External-package entries must record:

- stable Skill ID;
- package version;
- source repository;
- distribution name;
- immutable 40-character reviewed commit;
- capabilities taken from the reviewed package metadata;
- review status and installation policy.

Do not derive these values from a moving branch at runtime. Update them through a reviewed gamerhq-web pull request after inspecting the independent Skill release and the public Host package boundary.

## Current decisions

### Progression & Achievements

- package: `gamerhq-skill-xp-progression`
- version: `0.1.0`
- reviewed commit: `565ee8379cdd22cb00c18db188eeaddd058e626d`
- catalog status: `available`
- reason: the package is pinned in the accepted Host `main` release.

### Recurring Posts

- package: `gamerhq-skill-recurring-posts`
- version: `1.2.3`
- reviewed commit: `7656616a3259d70bc09ac10446cb0965d9ec6a6c`
- catalog status: `available`
- reason: the package is pinned in the accepted Host `main` release.

### Awin Affiliate

- package: `gamerhq-skill-awin-affiliate`
- version: `0.9.0`
- reviewed commit: `db6bd7ab9500930e1c65aea594be63771e95f4a7`
- catalog status: `preview`
- reason: the package is reviewed and pinned on Host `develop`, but is not part of the currently accepted Host `main` release.

Promoting Awin from preview to available requires a later gamerhq-web catalog update after an accepted Host release includes the immutable package pin. This web repository does not perform that Host release.

## Update workflow

1. Inspect the independent Skill's released package metadata and immutable commit.
2. Inspect the accepted Host `main` package set.
3. Update catalog version, capabilities and provenance in a gamerhq-web branch.
4. Run catalog consistency tests, typecheck and production build.
5. Review and merge the web change independently.
6. Never infer that a green web PR requires a GamerHQ production deployment.
