# {{PROJECT_NAME}} knowledge base

**Start here.** This folder holds what the code does and why it is shaped that
way. If you are about to change a subsystem, read its document first — it exists
so you do not have to re-derive reasoning that was already worked out, and so you
do not undo a constraint whose purpose is not visible in the code.

Last updated: **{{TODAY}}**

```
docs/
├── README.md             this index
├── STATUS.md             where the project is now — read first, refreshed by /wrap-up
├── setup-guide.md        how to personalise these docs for the project (or run /setup-project)
├── product.md            what the product is meant to do, area by area — shipped vs planned
├── design-guidelines.md  the visual direction, binding on all UI work
├── architecture/         implementation docs — living, describe the code as it is today
├── decisions/            ADRs — dated, frozen, describe one choice at the moment it was made
│   └── README.md         the ADR index, and the decisions still waiting to be written
├── reviews/              dated snapshots of one area, never updated
├── specs/                one spec per unit of work, agreed before the code
├── TODO/                 the backlog (todo.md) and the record of finished work
└── bugs/                 the defect log, open and fixed
```

## Which file answers which question

| Question | File | Lifetime |
|---|---|---|
| How do I personalise this starter for my project? | [`setup-guide.md`](setup-guide.md) · `/setup-project` | revisit when the project changes shape |
| Where are we, what is next, what is armed? | [`STATUS.md`](STATUS.md) | rewritten every `/wrap-up` |
| Is this feature something we have, plan, or neither? | [`product.md`](product.md) | living |
| How does this subsystem work, and why that way? | [`architecture/`](#architecture--implementation-docs) | living, stamped |
| Why did we choose X over Y? | [`decisions/`](decisions/README.md) | frozen once accepted |
| What did this unit of work agree to? | [`specs/`](specs/README.md) | frozen once shipped |
| What is queued? Was it already done? | [`TODO/todo.md`](TODO/todo.md) · [`TODO/tasks-completed.md`](TODO/tasks-completed.md) | queue · append-only |
| What is broken? What broke before, and why? | [`bugs/bugs.md`](bugs/bugs.md) · [`bugs/fixed_bugs.md`](bugs/fixed_bugs.md) | open · append-only |
| What did area X look like on a given day? | [`reviews/`](reviews/README.md) | frozen |

**Not everything lives here.** [`.claude/rules/`](../.claude/rules/README.md) holds short,
path-scoped files that Claude Code loads **automatically when you read a
matching source file**, so the traps for a subsystem arrive with the code rather
than waiting to be looked up. They stay in `.claude/` because only files there
load that way ([ADR-001](decisions/ADR-001-knowledge-base-in-docs-wiring-in-claude.md)).
A doc explains a subsystem; a rule is the handful of lines you must not get wrong
while editing it.

Written and maintained under
[`implementation-docs`](../.claude/skills/implementation-docs/SKILL.md) (docs) and
[`adr.md`](../.claude/skills/implementation-docs/adr.md) (decisions). **Adding a document
without adding its line here makes it invisible** — nobody reads a folder, they
read an index.

**Every doc carries a `**Code as of:**` stamp** naming the commit its claims were
last checked against. `never` means it has not been reconciled with the code —
read it with the suspicion its own banner asks for. `node scripts/check-docs.mjs`
reports which docs are behind, and which areas changed without their doc
changing; the pre-commit and pre-push hooks run it as a notice and never block.

---

## Architecture — implementation docs

| Document | Covers | State |
|---|---|---|
| [`sdlc-workflow.md`](architecture/sdlc-workflow.md) | How work flows from idea to merge: specs, the skills, the git hooks, the Claude Code hooks, `verify.mjs`, the docs checkers, CI and the PR checks, and the GitHub settings they rely on | ✅ Describes the starter as shipped |

<!-- One row per doc. State is one of: ✅ Live · ⚠ Unverified · 🚧 Partial. -->

## Decisions

The ADR index, with status and the trigger for reopening each, is
[`decisions/README.md`](decisions/README.md).
