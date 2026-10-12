## Summary

<!-- What problem does this PR solve, and what is the intended outcome? -->

## Linked work

<!-- Use Closes #123, Refs #123, or link the relevant HANDOFF REQUIRED record. -->

## Scope

### Included

- 

### Non-goals

- 

## Repository ownership

- [ ] This change belongs to `Duy-Phan96/gamerhq-web`.
- [ ] No GamerHQ Host, Runtime, SDK, external Skill or production repository was modified from this project.
- [ ] Any missing external contract is documented as a handoff rather than implemented cross-repository.

## User and operational impact

<!-- Describe visible UX, operator behavior, compatibility, failure behavior, or say “None”. -->

## Security and privacy

- [ ] No credential, token, cookie value, private Discord content or real environment value is included.
- [ ] Discord and Host credentials remain server-only and are not exposed through `NEXT_PUBLIC_*`.
- [ ] Guild-scoped reads/writes remain server-authorized where applicable.
- [ ] User-visible failures do not reveal private Host responses, socket details or internal addresses.
- [ ] New or changed sensitive behavior has focused regression coverage, or the reason it does not need coverage is explained below.

Security notes:

<!-- Describe authentication, authorization, secret, data-handling or capability impact. -->

## Compatibility, configuration and migration

- Host API / Management Schema compatibility:
- Environment-variable changes:
- Data or configuration migration:
- Rollback implications:

<!-- Use “None” explicitly where applicable. Do not paste real values. -->

## Validation

Required Web Checks:

- [ ] `npm ci --no-audit --no-fund`
- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm test`
- [ ] `npm run build`

When deployment behavior changes:

- [ ] Compose validation passes.
- [ ] Production image builds as the non-root runtime user.
- [ ] `/api/health` identity/security-header smoke test passes.
- [ ] Container-side production preflight remains valid.

Additional manual evidence:

<!-- Add concise safe evidence. Never include secrets or private Discord data. -->

## Release impact

Choose the closest state:

- [ ] No release or deployment impact.
- [ ] Independent web release notes are required.
- [ ] Manual environment acceptance is required before release.
- [ ] Blocked by an external handoff.

A green PR does not imply `ACCEPTED FOR RELEASE`, a GamerHQ Host promotion, or a VPS deployment.
