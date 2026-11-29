---
description: CI workflows, git hooks and the scripts behind them — the gate, parity, and advisory checks
paths:
  - ".github/**"
  - ".githooks/**"
  - "scripts/**"
---

# CI, hooks and tooling

How these fit together:
[`docs/architecture/sdlc-workflow.md`](../../docs/architecture/sdlc-workflow.md).

- **Only the `ci-success` job may be named `CI`.** Rulesets match a required
  check by name; a second workflow emitting `CI` on the same commit makes it
  ambiguous which run satisfied the gate. `branch-checks.yml` and
  `pr-checks.yml` must never use that name.
- **Require `CI` alone, never the component jobs.** Components are skipped by
  job-level path filtering, and a required check that never starts waits
  forever. `ci-success` runs `if: always()` and treats skipped as passed.
- **Fail open.** An unknown base, a `merge_group` or a `workflow_dispatch` runs
  everything. A wasted run is cheap; a silently skipped job reporting green is
  the one failure CI must not have. Same rule in `scripts/verify.mjs`.
- **CI runs `scripts/verify.mjs`; add checks there, not in YAML.** One list in
  `scripts/project.config.json`, two executors (pre-push and CI), so local and
  CI cannot drift.
- **Judgement checks advise; fact checks gate.** `check-docs` (is this doc
  stale?) never blocks, and the hooks call it with `|| skipped`, not
  `|| true`, so a crashing checker is distinguishable from a clean one.
  `check-links --strict` (does this link resolve?) is a `verify.mjs` step and
  the `Docs` job in CI, because a dead link is a fact with a one-line fix.
- **`pr-checks.mjs` warns, never blocks**, and reads the PR template's own
  unticked boxes at run time. Its title pattern is the one in
  `.githooks/commit-msg`; change both together.
- **Git hooks are POSIX `sh` with no Node for `commit-msg`.** GUI git clients
  run hooks in a minimal environment where `node` may not be on PATH.
- **PR title and body never go into `${{ }}` inside a `run:` block** — pass
  them through `env:`. Both are written by whoever opens the PR, and inline
  expansion is a shell-injection sink.
- **Pin third-party actions to a full commit sha** with the version in a
  comment, and pin downloaded tool versions (gitleaks). A floating tag runs
  whatever was published five minutes ago, with the job's credentials.
- **A PreToolUse hook exits 2 to block and 0 otherwise**, including on input it
  cannot parse. Every guard has a `*.test.mjs`, because a guard that stops
  refusing does not error — the session just proceeds.
