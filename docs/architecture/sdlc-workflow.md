# The development workflow — specs, hooks, checks and CI

**Code as of:** never — written with the starter; re-read and stamp it with a sha at the first `/wrap-up` that touches `scripts/`, `.githooks/` or `.github/`.
**Authors:** the project starter · **State:** describes the files as shipped; nothing has run on this repository's GitHub yet.

## In one paragraph

Work moves through five stages — **agree, build, check, review, record** — and
every stage has one tool that does it, so nobody has to remember the process.
Before code, the plan is agreed in one of two weights set by `workflow`: `full`
(`/start` writes a spec the owner approves; real choices get an ADR) or `light`
(`/build` agrees a short plan in chat; a choice is one line in the decision
log). An agent's git commands stay inside the `guardrails` the owner chose. Git hooks check commit
messages and run the same checks as CI before every push. CI has a single
required check, `CI`, and everything else on a pull request warns rather than
blocks. `/wrap-up` writes what was learned back into `docs/` so the next
session, which starts with no memory, does not re-derive it. The one thing to
know before changing any of this: **judgement checks advise, fact checks gate,
and nothing skips silently** — break that and people learn to bypass the checks
that matter.

## Read this before you change anything here

- `scripts/project.config.json` — every project-specific value the scripts read.
- `scripts/verify.mjs` — the single list of checks, run by pre-push **and** CI.
- `.github/workflows/ci.yml` — the gate; its header explains why it is shaped so.
- [`.claude/rules/ci-and-tooling.md`](../../.claude/rules/ci-and-tooling.md) — the traps, one line each.
- [ADR-002](../decisions/ADR-002-pr-guidance-warns-gates-are-few.md) — why most PR checks only warn.

## Overview

```
 idea ──▶ full:  /start ──▶ spec (draft) ──▶ owner approves ──┐
      └─▶ light: /build ──▶ plan in chat ──▶ owner says yes ──┴─▶ branch from integration
                                                              │
   ┌──────────────────────────────────────────────────────────┘
   ▼
 code ──▶ commit ─[commit-msg: semantic subject]─[pre-commit: doc drift, advisory]
   │
   ▼
 push ─[pre-push: verify.mjs, then doc drift advisory]──▶ branch-checks.yml
   │
   ▼
 /open-pr ──▶ PR into integration ──▶ ci.yml (required: CI)
                                     pr-checks.yml (warnings)
                                     claude-code-review.yml (bugs, then spec scope)
                                     CODEOWNERS review
   │
   ▼
 /wrap-up ──▶ STATUS · todo → tasks-completed · bugs · ADRs · rules · docs · spec shipped
   │
   ▼
 owner merges (squash: the PR title becomes the commit subject)
```

Inside a Claude Code session, three hooks run around all of that:
`session-context.mjs` prints `STATUS.md` when the session starts,
`guard-immutable.mjs` refuses edits to shipped migrations, and `guard-bash.mjs`
holds the git hard rules.

## File-by-file breakdown

### Claude Code wiring (`.claude/`)

- **`CLAUDE.md`** — loaded into every session. The map (*about to do X → read
  Y*), the hard rules and the conventions. Kept short: everything else is one
  link away.
- **`settings.json`** — registers the three hooks below, a small allowlist of
  read-only commands so they do not prompt, and empty `attribution` so commits
  carry no generated-by trailer (delete that block to restore the default).
- **`rules/*.md`** — path-scoped traps, loaded when a matching file is read.
  See [`rules/README.md`](../../.claude/rules/README.md).
- **`skills/setup-project`** (+ `questions.md`) — the first-use interview:
  survey the repository, ask about purpose, scope, stack, workflow and the
  working agreements, confirm a summary, then write `CLAUDE.md`, the docs and
  the config, and set `setupComplete`. `--revisit` re-asks what may have changed.
- **`skills/build`** — the light workflow in one skill: orient, plan in chat,
  build with tests, `verify.mjs`, record (STATUS row, work-log entry,
  decision-log line, rule or bug if any), commit as the guardrails allow.
  Suggests `/start` for risky work.
- **`skills/start`** — orient (decisions index, one doc, grep the queue and the
  bugs), ask every open question, write the spec, stop.
- **`skills/wrap-up`** — the ten-step end-of-unit checklist. Manual only
  (`disable-model-invocation`), because it writes to many files.
- **`skills/open-pr`** — drafts the PR title and body from the template, the
  spec, the diff and only the tests the session saw run.
- **`skills/log-bug`** — a bug entry to the evidence standard, with an id from
  `next-id.mjs`.
- **`skills/implementation-docs`** (+ `adr.md`) — how to write a doc like this
  one, and an ADR.
- **`commands/generate-commit-message.md`** — writes
  `.claude/docs/commit-message.md` for `git commit -F`.

### Claude Code hooks (`scripts/hooks/`)

- **`session-context.mjs`** (SessionStart) — prints branch, `STATUS.md`, the
  last eight commits and the dirty tree; says how many commits STATUS is
  behind its stamp; while `setupComplete` is false, asks the session to offer
  `/setup-project` first. Always exits 0.
- **`guard-immutable.mjs`** (PreToolUse on Edit/Write) — for each `immutable`
  entry in the config, refuses editing a file that exists on the shared
  branches, and a new file reusing a version number held there. Bypass:
  `ALLOW_IMMUTABLE_EDIT=1`.
- **`guard-bash.mjs`** (PreToolUse on Bash) — sorts each git command into six
  actions (`commit`, `push`, `pushProtected`, `forcePush`, `noVerify`,
  `destructive`) and applies `guardrails`: deny refuses, ask prompts, allow
  passes. Presets strict / balanced / relaxed live in `scripts/lib/project.mjs`;
  a typo falls back to strict for that action. Bypass: `ALLOW_GUARDED_GIT=1` in
  the environment Claude Code was started with.
- **`*.test.mjs`** — one per guard. Run by `verify.mjs` (the `tooling`
  component) because a guard that stops refusing fails silently.

### Git hooks (`.githooks/`, enabled by `git config core.hooksPath .githooks`)

- **`commit-msg`** — POSIX `sh`, no Node: rejects a subject that is not
  `type(scope): summary`, lowercase, no full stop, at most 72 characters.
- **`pre-commit`** — `check-docs.mjs --staged --quiet`. Advisory.
- **`pre-push`** — `verify.mjs` against the remote sha (or `--all` for a new
  branch), then `check-docs.mjs` advisory. Blocks only on `verify.mjs`.

### Scripts (`scripts/`)

- **`project.config.json`** — project name, owner, branches,
  `setupComplete`, `workflow`, `guardrails`, `immutable`, PR size and lockfiles, and the `verify`
  components.
- **`verify.mjs`** — runs each changed component's steps (all of them on
  `--all`, or when a `runEverythingWhen` path changed, or when the base is
  unknown). Every step runs even after a failure; a step that cannot launch is
  reported apart from one that failed. `--full` adds `fullSteps`.
- **`check-docs.mjs` + `docs-map.json`** — three signals: code changed under a
  mapped doc, rule or skill that the same diff did not touch; a doc's stamp is
  N commits behind; `STATUS.md` is behind. `--strict` exits 1 on unparseable
  or missing stamps.
- **`check-links.mjs`** — every relative link and `#anchor` in `docs/`,
  `.claude/` and the root Markdown must resolve. Skips code and HTML comments.
  Run `--strict` by the `docs` component, so it gates.
- **`pr-checks.mjs` + test** — title, template and size warnings for
  `pr-checks.yml`.
- **`next-id.mjs`** — the next ADR number, bug id or spec filename.
- **`init.mjs`** — fills the placeholders once and enables the git hooks.
- **`lib/project.mjs`** — the repository root, the config loader, `git()`.

### GitHub (`.github/`)

- **`workflows/ci.yml`** — `changes` (is there any code?), `secret-scan`,
  `docs` (dead links, on every PR), `verify` (calls `_verify.yml`), and
  `ci-success`, named `CI`: the one required check. Runs on PRs into both long-lived branches, the merge queue
  and by hand; never on push.
- **`workflows/_verify.yml`** — sets up Node, runs `verify.mjs --all --full`.
  Add your toolchain setup here (Java, Python, a database service).
- **`workflows/_secret-scan.yml`** — gitleaks over the full history, pinned
  version, redacted output.
- **`workflows/branch-checks.yml`** — fast `verify.mjs` on a push to a branch
  with no open PR. Never named `CI`.
- **`workflows/pr-checks.yml`** — runs `pr-checks.mjs`; warnings only.
- **`workflows/claude-code-review.yml`** — step 1: the `code-review` plugin
  posts inline bug findings; step 2 (PRs into the integration branch): checks
  the diff against the linked spec and drafts a title or body if missing.
- **`workflows/claude.yml`** — answers `@claude` mentions on issues and PRs.
- **`pull_request_template.md`**, **`CODEOWNERS`**, **`dependabot.yml`**.

## Design decisions

### General

| Decision | Problem it solves | Rejected alternative | If reverted |
|---|---|---|---|
| A spec, approved before code (`/start`) | Decisions made in a session die with it; the next session contradicts them | Design in the PR description | Scope arguments happen in review, after the code exists |
| One check list, two executors (`verify.mjs` in pre-push and CI) | Local checks and CI drift apart, and a green push means nothing | Separate YAML steps | CI fails on things the hook never ran |
| Judgement checks advise, fact checks gate | A blocking staleness check teaches `--no-verify`, which also skips the tests; a dead link is a fact with a one-line fix | Blocking doc-staleness check in pre-push; advisory link check | The real gate gets bypassed with the paper one; or links rot unnoticed |
| One required check, `CI` (ADR-002) | Job-level path filters plus required component checks deadlock on skipped jobs | Require each component job | Docs-only PRs wait forever on checks that never start |
| Fail open everywhere | An incomplete path filter skips a job and reports green | Per-component path globs as the source of truth | A missed failure reaches the integration branch |
| Knowledge in `docs/`, wiring in `.claude/` (ADR-001) | Other agents and people must find the docs; rules only auto-load from `.claude/rules/` | Everything under `.claude/` | Docs become invisible outside Claude Code |

### Task-specific

- **Stamps are shas.** `Code as of:` must be a sha git knows or `never`, so
  drift is measurable. Anything else is reported as a defect rather than
  skipped, because a checker that cannot parse its input reports nothing and
  looks clean.
- **`commit-msg` is pure `sh`.** GUI git clients run hooks without `node` on
  PATH; a Node hook silently does not run there.
- **`guard-bash.mjs` reads its bypass from its own environment.** An inline
  `VAR=1 git push` is part of the command string the model writes, so it cannot
  be the bypass.
- **`pr-checks.mjs` reads the template at run time** instead of copying its
  unticked boxes, so editing the template cannot make an untouched PR look
  filled in.
- **Claude review does not run on `synchronize`.** One agent run per push
  reviews mostly the same diff; review on open, ready-for-review and reopen.

## GitHub settings the workflow relies on

These live in GitHub, not in the repository, so they can be wrong silently.
After creating each, **read it back** (`gh api repos/<owner>/<repo>/rulesets`) —
a ruleset can be active and target no branch at all.

1. **Ruleset `Protect {{RELEASE_BRANCH}}`** — target `refs/heads/{{RELEASE_BRANCH}}`;
   require a pull request; require status check `CI`; require branches to be
   up to date; block force pushes and deletion.
2. **Ruleset `Protect {{INTEGRATION_BRANCH}}`** — the same, plus one approval,
   code-owner review, approval of the most recent push and conversation
   resolution. Let the repository admin bypass if the owner is the only
   reviewer (GitHub never lets an author approve their own PR).
3. **Squash merging** on, with the PR title as the default commit message.
4. **Secret `CLAUDE_CODE_OAUTH_TOKEN`** for the two Claude workflows
   (`claude setup-token`, or install the Claude GitHub app with `/install-github-app`).
5. **Dependabot** alerts and security updates on.

Trunk-based instead? Use one branch for both names in `init.mjs`, keep one
ruleset, and drop the integration-only conditions in the review workflow.

## Known deviations, gaps and blockers

- **Nothing is enforced for agents other than Claude Code.** The guards are
  Claude Code hooks; `AGENTS.md` states the rules for everyone else.
- **`guard-bash.mjs` is a guard rail, not a sandbox.** `sh -c`, aliases and
  scripts walk past it. `guard-immutable.mjs` does not see `sed -i`.
- **Both guards are only as current as the last `git fetch`.**
- **The `app` component is a placeholder** of `npm run … --if-present` steps;
  until it names your real build, CI proves only the tooling and the docs.

## Possible improvements

- **A CI step running `check-docs.mjs --strict`** once every doc carries a sha
  stamp — not before, or it fails on the starter's own `never` stamps.
- **CodeQL and a container scan** (`codeql.yml`, Trivy) once the stack is
  known — both are language- and image-specific, so the starter leaves them out.
- **A spec-approval gate** — see ADR-002's *Revisit when*.

## Change log

- {{TODAY}} — written with the project starter.
