# ADR-002 — Pull requests are gated only by `CI` and review; title, template and size warn

**Status:** Proposed — inherited from the project starter; accept or supersede
**Date:** {{TODAY}}
**Decided in:** the project starter this repository was created from
**Participants:** — · **Approved by:** {{OWNER}}, when accepted
**Implemented in:** [`sdlc-workflow.md`](../architecture/sdlc-workflow.md) —
`ci.yml`, `pr-checks.yml`, `scripts/pr-checks.mjs`, `claude-code-review.yml`,
`.github/CODEOWNERS`, `CONTRIBUTING.md`, the `/open-pr` skill

## Context

Every control on a pull request has a strict form (block the merge) and a light
one (warn and let a reviewer decide). Strict controls that are wrong, or merely
annoying, teach people to work around them — and the workaround (`--no-verify`,
admin merge) also skips the controls that matter.

## Options considered

### Block on everything

Required checks for a semantic title, a filled template, a size limit and a
branch-name pattern. Rejected: a blocked PR waits on the reviewer anyway, and
every false positive spends trust the real gates need.

### Gate on what GitHub enforces, warn on the rest — chosen

Hard gates: the single `CI` check, one approving review, code-owner review on
the hardest-to-undo paths, conversation resolution and an up-to-date branch.
Warnings: title, template and size, from `pr-checks.yml`, which can never fail.

### A CI gate on spec approval

A required check that reads the linked spec from the base branch, so only an
approved, merged spec counts. Rejected for now: more process than a small team
needs. Spec approval is a written rule that the Claude review flags.

## Decision

Feature PRs go into `{{INTEGRATION_BRANCH}}`; `{{INTEGRATION_BRANCH}}` to
`{{RELEASE_BRANCH}}` is the owner's release PR. Required: `CI`, review, code
owners. Title, template and size warn. Branch names are a suggestion. Title
and description are drafted for the author (`/open-pr`, and the review's
second step as a fallback), but testing evidence is never invented.

## Consequences

- Guidance can be ignored: a PR with a draft spec or a bad title can still be
  approved. The safeguard is the review, helped by the Claude spec check.
- Hard gates live in GitHub settings, not in the repository, so they can be
  wrong silently — read a ruleset back after creating it.

## Revisit when

Warnings are routinely ignored, PRs routinely exceed the size guideline, or a
merged PR turns out to have been built against an unapproved spec.
