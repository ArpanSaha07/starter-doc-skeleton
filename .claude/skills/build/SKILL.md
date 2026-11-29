---
name: build
description: Build a feature or fix on {{PROJECT_NAME}} the light way — no spec file, no ADR. Agrees a short plan in chat, builds it with tests, verifies, records a few lines in STATUS and the work log, and commits only as the guardrails allow. Use when `workflow` is light in scripts/project.config.json, or whenever the user asks to just build, implement, add or fix something quickly without a spec.
allowed-tools: Read, Write, Edit, Glob, Grep, AskUserQuestion, Bash
---

# Building a unit of work — the light workflow

The full workflow (`/start` → spec → approval → code → `/wrap-up`) protects
decisions that are expensive to get wrong. Most changes are not like that. This
keeps the two things that matter for every change — **agreeing what to build
before building it**, and **leaving the next session a record** — and drops the
paperwork: no spec file, no ADR, no ten-step wrap-up.

What it never drops: the hard rules in `CLAUDE.md`, the working agreements, the
guardrails, tests with every behaviour change, and `verify.mjs` green.

## 1. Orient — two minutes

`STATUS.md` has already arrived with the session. Then:

- `grep` [`todo.md`](../../../docs/TODO/todo.md), [`bugs.md`](../../../docs/bugs/bugs.md)
  and [`tasks-completed.md`](../../../docs/TODO/tasks-completed.md) for the item —
  it may be queued with notes, known broken, or already built.
- If [`docs/README.md`](../../../docs/README.md) lists a doc for this area, read
  that one doc. Rules for the files you touch load by themselves.
- Skim the decisions index's *Decision log* for a choice this would remake.

## 2. Agree a plan — in chat, not in a file

Post the plan as one short message:

```
Goal      Paginate GET /invoices (25 a page) so the list loads fast past 500 rows.
Approach  Cursor on (created_at, id); `next` cursor in the response; UI gets Load more.
Files     api/invoices/list.ts · web/invoices/List.tsx · api/invoices/list.test.ts
Tests     cursor round-trip; last page has no `next`; empty account
Not doing page numbers; changing the sort order
Questions none   (or: cursor or offset? — affects how the URL is shared)
```

- **Open questions go to the user with `AskUserQuestion`** — the hard rule
  holds here too: never assume a decision.
- **Wait for a yes** before writing code — unless the user's request already
  was the plan (*rename `foo` to `bar` in `utils.ts`*), in which case say in
  one line what you are about to do and go.
- **Suggest the full workflow when the change is risky:** a schema or
  migration change, a public API or contract change, auth or security, money or
  user data, or a choice that will be expensive to reverse. Say why and offer
  `/start`; the user decides. A working agreement may make this mandatory.

## 3. Build

- Small steps; the smallest change that meets the goal. No drive-by refactors.
- Every behaviour change gets a test that fails without it; every bug fix gets
  a regression test.
- Anything outside the agreed plan: stop and ask, then update the plan in chat.

## 4. Verify

```bash
node scripts/verify.mjs          # --full when the slow suites are affected
```

Green is the precondition for step 5. If it is red after three attempts, stop
and report what you tried.

## 5. Record — five lines, not five files

Do only the steps that apply, and say which you skipped:

1. **STATUS.md** — a *Recently shipped* row (newest first, ten at most) and
   *Now* re-ordered if this changes what is next. Move the `Code as of:` stamp
   to `git rev-parse --short HEAD`.
2. **The work log** — move the item from `todo.md` to `tasks-completed.md`
   under its heading (if it was queued), and add a dated entry of two or three
   lines to the *Completed work log*: what landed and anything learned that the
   code does not show.
3. **A choice was made?** One line in the *Decision log* of
   [`docs/decisions/README.md`](../../../docs/decisions/README.md):
   `- **YYYY-MM-DD — <the decision>.** Why; what was rejected. (who decided)`.
   No ADR, unless the user asks for one.
4. **A trap or a bug?** A line in the matching `.claude/rules/` file; a bug
   found and not fixed goes through `/log-bug`.
5. **Docs** — run `node scripts/check-docs.mjs`. Update a doc only if it names
   one, or re-stamp it if the change does not affect what it says.

## 6. Hand over

Run `/generate-commit-message`. Then follow the `guardrails` in
`scripts/project.config.json` — `guard-bash.mjs` enforces them either way:

- `commit: deny` → stop here; the user commits.
- `commit: allow` → commit with `git commit -F .claude/docs/commit-message.md`.
- `push: ask` or `allow` → push the feature branch only; never a shared one.

Report in a few lines: what changed, how it was verified (the commands you ran
and what you saw), what you skipped and why, and anything left open.
