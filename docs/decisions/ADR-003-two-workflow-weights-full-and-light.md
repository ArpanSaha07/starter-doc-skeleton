# ADR-003 — Two workflow weights, full and light, chosen per project in the config

**Status:** Proposed — inherited from the project starter; accept or supersede
**Date:** {{TODAY}}
**Decided in:** the project starter this repository was created from
**Participants:** — · **Approved by:** {{OWNER}}, when accepted
**Implemented in:** [`sdlc-workflow.md`](../architecture/sdlc-workflow.md) —
`workflow` in `scripts/project.config.json`, the `build` skill, the light notes
in `start` and `wrap-up`, `pr-checks.mjs`, `claude-code-review.yml`

## Context

The full workflow — a spec approved before code, an ADR for each real choice,
a ten-step wrap-up — exists because decisions made in one session die with it,
and the next session contradicts them. That protection costs time on every
change, including the many changes whose decisions are cheap to reverse. Solo
projects and prototypes pay it without getting much back.

## Options considered

### One workflow, full, for everything

Rejected: the cost lands on every change, so people skip the steps and the
record decays anyway — the worst of both.

### One workflow, light, for everything

Rejected as the only option: for teams, production systems and user data, an
approved spec and a written ADR are what stop scope drift and silent reversals.

### Two weights, picked per project — chosen

`workflow: full | light` in the config. Light keeps what every change needs —
a plan agreed before code, tests, `verify.mjs`, the guardrails, and a short
record (STATUS row, work-log entry, one decision-log line per choice) — and
drops the spec file, the ADR and the long wrap-up.

### A size threshold that picks the weight automatically

Rejected: lines changed is a poor proxy for risk. A ten-line auth change needs
the full workflow; a thousand-line UI tweak may not. The light workflow
instead names the risky kinds of change and offers `/start` for them.

## Decision

Each project picks a weight in `scripts/project.config.json`; `/setup-project`
asks. Both share the same hooks, checks, CI and guardrails. A light project can
still run `/start` for one risky change, and a line in the decision log can be
promoted to an ADR when it turns out to matter.

## Consequences

- A light project's *why* lives in one-line decision-log entries and the work
  log, so less reasoning survives than with ADRs. That is the trade.
- The PR checks and the Claude spec check read `workflow` and stop asking for a
  spec link in light mode.

## Revisit when

A light project keeps re-arguing the same decision, or ships a regression a
spec would have caught — then switch it to full, or make full mandatory for
that area with a working agreement.
