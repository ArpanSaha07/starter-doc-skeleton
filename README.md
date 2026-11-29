# Agentic project starter

A project skeleton for building software with Claude Code (or any coding agent)
**without losing what each session learned**. It gives a new repository:

- **A knowledge base in `docs/`** — status, product scope, architecture docs,
  decisions (ADRs), specs, a work queue and a bug log, each with one job and a
  rule for when it changes.
- **Two workflow weights, as skills** — switch with `workflow` in the config:
  - **full**: `/start` writes a spec the owner approves before code, real
    choices get an ADR, `/wrap-up` writes what was learned back into the docs;
  - **light**: `/build` agrees a short plan in chat, builds, verifies and
    records a few lines — no spec, no ADR, so features move faster.

  `/open-pr`, `/log-bug` and `/generate-commit-message` do the paperwork in both.
- **Git guardrails you choose** — strict, balanced or relaxed (or per action):
  whether an agent may `git commit`, `git push`, push a shared branch,
  force-push, skip hooks or discard work. A hook enforces the choice.
- **Hooks that hold the rules** — a SessionStart hook that prints where the
  project is, the git guardrails, a guard on edits to shipped migrations, and
  git hooks for commit messages and pre-push checks.
- **Local–CI parity** — one list of checks in `scripts/project.config.json`,
  run by the pre-push hook and by CI through the same script.
- **CI with a single required check**, secret scanning, dead-link checking,
  warning-only PR checks and a two-step Claude review.

Everything is plain Markdown, POSIX `sh` and dependency-free Node 22 scripts.

> This README describes the starter. After `init`, replace it with your
> project's own README; the workflow is documented in
> [`docs/architecture/sdlc-workflow.md`](docs/architecture/sdlc-workflow.md).

## Use it

```bash
# 1. Create your repository from this one (GitHub: "Use this template"), or copy it.
git clone https://github.com/<you>/<this-starter> my-project && cd my-project
rm -rf .git && git init -b main

# 2. Fill the placeholders and turn the git hooks on.
node scripts/init.mjs --name "Acme Billing" --owner "Jane Doe" --github janedoe
#   optional: --integration develop --release main   (same name twice = trunk-based)
#             --workflow light                        (no spec / ADR; default full)
#             --guardrails balanced                   (agent commits, asks to push; default strict)

# 3. Check it is green before adding anything.
node scripts/verify.mjs --all

# 4. First commit — the commit-msg hook is now live.
git add -A && git commit -m "chore: start from the project starter"
```

Then **open Claude Code in the repository and run `/setup-project`.** Every
session reminds you until you do. It:

1. surveys the repository (manifests, existing docs, CI, history) so it can
   offer what it found instead of asking;
2. interviews you in a few short rounds — the project in your words, users and
   scope, stage and constraints, stack, workflow and permissions, and the
   **working agreements** you want every agent to follow (*ask before adding a
   dependency*, *never touch production*, …), reading each rule back to you;
3. shows one summary and waits for your yes;
4. writes `CLAUDE.md`, `product.md`, `STATUS.md`, the config, `todo.md` and the
   rest, and turns the reminder off.

Prefer to do it by hand? [`docs/setup-guide.md`](docs/setup-guide.md) walks
through every file with examples. The question bank is
[`questions.md`](.claude/skills/setup-project/questions.md). Run
`/setup-project --revisit` whenever the project changes shape.

### Placeholders `init.mjs` fills

| Placeholder | Meaning |
|---|---|
| `PROJECT_NAME` | The product's name, as people say it |
| `OWNER` | The person who approves specs, accepts ADRs and merges |
| `GITHUB_HANDLE` | Their GitHub login, for `CODEOWNERS` |
| `INTEGRATION_BRANCH` | Where feature PRs go (default `develop`) |
| `RELEASE_BRANCH` | What is released (default `main`) |
| `TODAY` | The date of the first stamps |

Each appears in files wrapped in double curly braces. `init.mjs` reports any it
could not fill.

## What is where

```
.
├── AGENTS.md                  entry point for non-Claude agents
├── CONTRIBUTING.md            the flow from idea to merge, for people
├── .claude/
│   ├── CLAUDE.md              loaded every session: the map, hard rules, conventions
│   ├── settings.json          hooks + a read-only allowlist + no commit trailers
│   ├── rules/                 path-scoped traps, auto-loaded with matching code
│   ├── skills/                setup-project · build · start · wrap-up · open-pr · log-bug · implementation-docs
│   └── commands/              generate-commit-message
├── docs/
│   ├── README.md              the index — every doc, one line
│   ├── STATUS.md              where the project is; printed at session start
│   ├── setup-guide.md         personalising the docs by hand
│   ├── product.md             shipped vs planned vs idea, by area
│   ├── design-guidelines.md   binding visual direction
│   ├── architecture/          living docs, stamped with the sha they were checked at
│   ├── decisions/             ADRs — frozen once accepted
│   ├── specs/                 one per unit of work, approved before code
│   ├── reviews/               dated snapshots of one area
│   ├── TODO/                  todo.md (queue) · tasks-completed.md (record)
│   └── bugs/                  bugs.md (open) · fixed_bugs.md (with the reasoning)
├── scripts/
│   ├── project.config.json    every project-specific value the scripts read
│   ├── verify.mjs             the checks; run by pre-push and by CI
│   ├── check-docs.mjs         advisory: docs that drifted from their code
│   ├── docs-map.json          which doc / rule covers which code
│   ├── check-links.mjs        dead links and anchors in the knowledge base
│   ├── pr-checks.mjs          warning-only PR title / template / size checks
│   ├── next-id.mjs            next ADR number, bug id, spec filename
│   ├── init.mjs               one-time setup
│   └── hooks/                 session-context · guard-bash · guard-immutable (+ tests)
├── .githooks/                 commit-msg · pre-commit · pre-push
└── .github/
    ├── workflows/             ci (the gate) · _verify · _secret-scan · branch-checks ·
    │                          pr-checks · claude-code-review · claude
    ├── pull_request_template.md
    ├── CODEOWNERS
    └── dependabot.yml
```

## The workflow in one picture

```
set up    /setup-project ──▶ interview ──▶ confirmed summary ──▶ CLAUDE.md · product.md · STATUS · config
agree     full:  /start ──▶ docs/specs/<date>-<slug>.md (draft) ──▶ owner sets Status: approved
          light: /build ──▶ plan in chat ──▶ owner says yes
build     branch ──▶ commit [commit-msg] [pre-commit: doc drift] ──▶ push [pre-push: verify.mjs]
          (an agent commits and pushes only as far as the guardrails allow)
check     PR ──▶ CI (required) · PR checks (warn) · Claude review · code owners
record    full:  /wrap-up ──▶ STATUS · tasks-completed · bugs · ADRs · rules · docs · spec shipped
          light: /build ──▶ STATUS line · work-log entry · decision-log line · rule or bug if any
merge     owner squash-merges; the PR title becomes the commit subject
```

A worked example of each artifact: a spec in
[`docs/specs/README.md`](docs/specs/README.md), ADRs in
[`docs/decisions/`](docs/decisions/README.md), a bug entry in
[`log-bug`](.claude/skills/log-bug/SKILL.md), a rule in
[`.claude/rules/ci-and-tooling.md`](.claude/rules/ci-and-tooling.md), and an
architecture doc in [`sdlc-workflow.md`](docs/architecture/sdlc-workflow.md).

## Making it yours

| To… | Change |
|---|---|
| Change the project description or the agent rules later | `/setup-project --revisit`, or edit *Working agreements* in `.claude/CLAUDE.md` |
| Add your build, lint and tests | `verify.components` in `scripts/project.config.json`; toolchain setup in `.github/workflows/_verify.yml` |
| Protect other append-only files | `immutable` in `scripts/project.config.json` (migrations are the default example) |
| Go faster: no spec, no ADR | `"workflow": "light"` — then use `/build` ([comparison](docs/setup-guide.md#choosing-a-workflow)) |
| Let agents commit, or commit and push | `"guardrails": { "preset": "balanced" }` or `"relaxed"`, or per action ([table](docs/setup-guide.md#choosing-the-guardrails)) |
| Go trunk-based | `init.mjs --integration main --release main` |
| Add a trap for an area | copy `.claude/rules/_template.md`, map it in `scripts/docs-map.json` |
| Document a new subsystem | the `implementation-docs` skill: the doc, its line in `docs/README.md`, its entry in `docs-map.json` |
| Keep commit trailers | delete `attribution` from `.claude/settings.json` and the trailer rule in `generate-commit-message.md` |

## Requirements

Node 22+, git, and for the Claude workflows a `CLAUDE_CODE_OAUTH_TOKEN`
repository secret. Nothing to `npm install`.
