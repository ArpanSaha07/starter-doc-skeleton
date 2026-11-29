---
name: wrap-up
description: End-of-unit checklist for {{PROJECT_NAME}}. Verifies the work, then updates the docs, rules, decisions, STATUS and spec it touched, and hands back with a commit message ready. Run when a feature or fix is finished, before the commit.
disable-model-invocation: true
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(node scripts/*), Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git rev-parse:*), Bash(ls:*)
---

# Wrapping up a unit of work

**Light workflow?** `/build` records its own unit in its last two steps; run
this only when the user asks for the full checklist. If you do, steps 6 and 7
shrink: a choice is one line in the decision log of
`docs/decisions/README.md`, and there is no spec to mark.

Run these in order. The point is not tidiness: everything below is a thing the
*next* session pays for if it is skipped.

Do not skip a step because it looks like it does not apply — say so instead. A
step that is genuinely empty is a one-line report, not silence.

## 1. Verify

```bash
node scripts/verify.mjs          # --full for the slow suites
```

Green is the precondition for everything below. A red suite means the unit is
not finished, and none of the recording steps should run yet.

## 2. Docs and rules the code moved under

```bash
git diff --name-only origin/{{INTEGRATION_BRANCH}}...
node scripts/check-docs.mjs --base origin/{{INTEGRATION_BRANCH}}
```

For every mapped doc or rule whose code changed, update it — or, if the change
genuinely does not affect it, re-stamp it and say why in your report. Follow
[`implementation-docs`](../implementation-docs/SKILL.md) for anything new.

**The stamp is a sha, never prose.** `git rev-parse --short HEAD`, taken at the
moment you re-read the code against the doc. A stamp the checker cannot parse
makes it silently report nothing.

A new area with real reasoning behind it gets a doc in `docs/architecture/`, a
line in [`docs/README.md`](../../../docs/README.md) and an entry in
`scripts/docs-map.json` — all three, or the doc is invisible and never nags.

A trap belongs in `.claude/rules/`, not in a doc: a rule is the handful of lines
you must not get wrong while editing, and it loads with the file. A paragraph
belongs in a doc.

## 3. The queue

Move the finished item out of [`todo.md`](../../../docs/TODO/todo.md) into
[`tasks-completed.md`](../../../docs/TODO/tasks-completed.md), **under its original topic
heading**, keeping the date and the write-up. The queue only stays useful if
finished work leaves it. Add anything new the work uncovered.

## 4. STATUS.md

[`STATUS.md`](../../../docs/STATUS.md) is what the next session orients from, so it is
the one file that must be right:

- a *Recently shipped* line, newest first, capped at ten
- *Now* re-ordered — what is next, given this landed
- a *Watch out* line if the work armed or disarmed a trap, carrying the bug id
  and the rule holding it
- the `Code as of:` stamp moved to `git rev-parse --short HEAD`

## 5. Bugs and traps

Fixed a bug → move it to [`fixed_bugs.md`](../../../docs/bugs/fixed_bugs.md) with the
reasoning, and refresh the moved-list line at the top of
[`bugs.md`](../../../docs/bugs/bugs.md). Found one → open it with `/log-bug`.

Either way, if the code can trap the *next* caller, add a line to the matching
file in [`.claude/rules/`](../../rules/README.md) citing the bug id. That is the
step whose absence lets the same trap fire twice in the same method.

## 6. Decisions

Chose between real alternatives? Write a **Proposed** ADR in
[`docs/decisions/`](../../../docs/decisions/README.md) (`node scripts/next-id.mjs adr
<slug>`) and add its row to the index. Only {{OWNER}} flips a Status to Accepted
— proposing is yours, deciding is not.

## 7. The spec

Mark the `docs/specs/` file `Status: shipped`. If the work drifted from what
the spec agreed, say so in your report — that is a fact {{OWNER}} needs, not a
failure to hide.

## 8. Let the checkers confirm it

```bash
node scripts/check-docs.mjs
node scripts/check-links.mjs --strict
```

Both clean. `check-docs` naming a doc you did not touch means step 2 is not
finished; a dead link means something above points at a file that moved.

## 9. The commit message

Run `/generate-commit-message`. Then commit or push only as far as `guardrails`
in `scripts/project.config.json` allows (`guard-bash.mjs` enforces it): with
`commit: deny`, never commit, stage or push — that is {{OWNER}}'s.

## 10. Report

Say plainly: what landed, what to review first, what is still open, and what
only {{OWNER}} can decide. Name anything you skipped and why. A wrap-up that
overstates what is finished is worse than none.
