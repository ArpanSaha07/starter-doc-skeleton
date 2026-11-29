# {{PROJECT_NAME}}

> **Setup status: not personalised yet.** This file and the docs are still the
> starter's templates. Before any other work, tell the user and offer to run
> `/setup-project`, which asks them about the project's purpose, scope, stack,
> workflow and the rules they want you to follow, confirms a summary, and then
> fills this file in. Do not fill the gaps below by guessing.
> `/setup-project` deletes this block when it finishes.

<!-- One paragraph: what the product is, who it is for, and what a user can do
with it. Keep the detail in docs/product.md; this is the elevator pitch. -->

Where the project is right now: [`STATUS.md`](../docs/STATUS.md), printed at the start of every
session. Product scope by area, shipped versus planned: [`docs/product.md`](../docs/product.md).

## The stack, and the choices with consequences

<!-- One bullet per technology whose choice changes how code must be written.
Name the consequence, not just the tool. Examples of the shape:

- **Next.js App Router + TypeScript** — a newer version than your training data;
  read `node_modules/next/dist/docs/` before writing app code.
- **PostgreSQL with pgvector** — search is hybrid, keyword rank plus embeddings;
  that extension is why the compose image is not stock `postgres`.
- **One DTO contract, asserted twice** — a rename goes green on both suites and
  breaks live unless both sides check the same field list.
-->

- **Tests:** <!-- the test frameworks, and what each layer is for -->
- **Local:** <!-- the one command that starts the app; see docs/architecture/ -->

## Where the code lives

```
{{PROJECT_NAME}}/
├── src/          # <!-- your application code -->
├── scripts/      # verify.mjs (what CI runs, locally) · check-docs.mjs + docs-map.json ·
│                 #   check-links.mjs · next-id.mjs · project.config.json · hooks/
├── .githooks/    # commit-msg · pre-commit · pre-push. Per clone: git config core.hooksPath .githooks
├── .github/      # ci.yml gates merges; branch-checks.yml is the push loop; _*.yml reusable
├── docs/         # The knowledge base: STATUS.md · product.md · architecture/ · decisions/ ·
│                 #   reviews/ · specs/ · TODO/ · bugs/ · design-guidelines.md
└── .claude/      # This file and the Claude Code wiring: rules/ (path-scoped, auto-loaded) ·
                  #   skills/ · commands/ · settings.json (hooks)
```

## How context reaches you

- **This file**, every session — the only one loaded unconditionally.
- **[`STATUS.md`](../docs/STATUS.md)** — a `SessionStart` hook prints it with the last commits and
  the working tree. If it did not arrive, read it. Either way, do not open `todo.md` to orient.
- **[`rules/`](rules/README.md)** — short path-scoped files that load *when you read a matching
  source file*. Every bullet cites the bug or ADR it came from; that is where the traps are,
  so do not re-derive them.
- **Skills** load on `/name` or when the work matches their description: `/setup-project`, `/build`, `/start`, `/wrap-up`,
  `/open-pr`, `/log-bug`, `implementation-docs`, and the `/generate-commit-message` command.

## The map — read the one file your task needs

| About to… | Read |
|---|---|
| Change how a subsystem works | [`docs/README.md`](../docs/README.md) — the index, then the one doc it names |
| Change architecture, or pick between options | [`docs/decisions/README.md`](../docs/decisions/README.md) — so a settled choice is not quietly remade |
| Ask what the product is meant to do | [`docs/product.md`](../docs/product.md) |
| Pick up work, or check it was not already built | [`TODO/todo.md`](../docs/TODO/todo.md) is the queue — grep it, orient from `STATUS.md`; finished work is in [`TODO/tasks-completed.md`](../docs/TODO/tasks-completed.md) |
| Fix or report a defect | [`bugs/bugs.md`](../docs/bugs/bugs.md) (open) · [`bugs/fixed_bugs.md`](../docs/bugs/fixed_bugs.md) (resolved, with the reasoning) — grep, never read whole |
| Build or restyle UI | [`design-guidelines.md`](../docs/design-guidelines.md) — binding on all UI work |
| Know what this unit of work agreed to | full workflow: [`specs/`](../docs/specs/README.md), written by `/start` · light: the plan `/build` agreed in chat, and the work log |
| Set up or re-personalise the project | [`docs/setup-guide.md`](../docs/setup-guide.md) — or run `/setup-project` (`--revisit` later) |
| Understand the workflow, hooks and CI themselves | [`docs/architecture/sdlc-workflow.md`](../docs/architecture/sdlc-workflow.md) |
| Onboard a teammate, or open a PR into `{{INTEGRATION_BRANCH}}` | [`CONTRIBUTING.md`](../CONTRIBUTING.md) — the flow, the checks, the rules; `/open-pr` drafts the title and description |
| Find the doc for code you touched | [`scripts/docs-map.json`](../scripts/docs-map.json); `node scripts/check-docs.mjs` reports what drifted |

## Hard rules

- **One feature at a time.** Stop at the feature boundary and record it (`/wrap-up` or the
  last step of `/build`).
- **Git stays inside the guardrails** — `guardrails` in `scripts/project.config.json` says
  whether you may `git commit`, `git push` a feature branch, push a shared branch,
  force-push, use `--no-verify` or discard work. `guard-bash.mjs` enforces it; a refusal
  means hand over to {{OWNER}}, never find another way round.
- **Never assume a decision** — taken or still open. Ask, with `AskUserQuestion`.
- **Agree the plan before code**, in the weight `workflow` in the config names:
  - `full` — `/start` writes a spec {{OWNER}} approves; a choice between real alternatives
    is a **Proposed** ADR; `/wrap-up` records the unit.
  - `light` — `/build` agrees a short plan in chat; a choice is one line in the decision log
    of `docs/decisions/README.md`; `/build` records the unit. Offer `/start` for risky work
    (schema, public API, auth, user data).
  - Either way, only {{OWNER}} accepts an ADR or approves a spec.
- Read the subsystem doc **and** the decisions index before changing either.
- A trap you hit, or a bug that lands, becomes a line in `rules/` carrying its bug id —
  not a paragraph in chat.
- Verify before pushing: `node scripts/verify.mjs` runs what CI runs. A red hook is
  stop-and-ask; `--no-verify` is never the answer.
- A file listed under `immutable` in `scripts/project.config.json` (migrations, by default)
  is never edited once it is on `origin/{{INTEGRATION_BRANCH}}` or `origin/{{RELEASE_BRANCH}}`.
- Three attempts without progress: stop and report.

## Working agreements

The owner's standing instructions for every session, agreed during
`/setup-project` and added to since. One imperative line each, with who agreed
it and when. Changing or dropping one is the owner's call — ask, never assume.
A rule for one area of the code belongs in `.claude/rules/` instead.

<!-- Filled by /setup-project. Examples of the shape:
- Ask before adding any dependency. (Jane, 2026-11-29)
- Never run a migration against any database except the local one. (Jane, 2026-11-29)
- Over ~200 lines or more than 3 files: explain the plan and wait for a yes. (Jane, 2026-11-29)
- When unsure and the owner is away: take the safest option, note it in the PR. (Jane, 2026-11-29)
- Communication: short and direct, with a concrete example for anything new. (Jane, 2026-11-29)
-->

## Before a unit of work ends

`/wrap-up` walks this in order, which is why you run it rather than remember it: shipped
line and stamp into [`STATUS.md`](../docs/STATUS.md) · the item into
[`TODO/tasks-completed.md`](../docs/TODO/tasks-completed.md) · bugs into [`bugs/`](../docs/bugs/bugs.md) ·
a choice into [`docs/decisions/`](../docs/decisions/README.md) · a trap into [`rules/`](rules/README.md)
· the reasoning into [`docs/architecture/`](../docs/README.md) per `implementation-docs` · the
spec marked shipped.

## Conventions

- Commit subjects are `type(scope): summary`, enforced by the `commit-msg` hook;
  `/generate-commit-message` writes one.
- No double quotes in `.claude/` or `docs/` prose; claims cite `file:line`.
- Reuse before adding: shared components, existing services, typed interfaces on both sides.
- No new dependency, table, endpoint or service unless the spec names it.
