---
name: log-bug
description: Record a defect in docs/bugs/bugs.md with a fresh id, the evidence standard (file:line, how it was found, cause, effect, fix), and a row in the open-bugs table. Use when a bug is found and not fixed in the same unit of work, or when asked to log, file or report a bug.
allowed-tools: Read, Edit, Grep, Glob, Bash(node scripts/next-id.mjs:*), Bash(git log:*), Bash(git blame:*), Bash(git rev-parse:*)
---

# Logging a bug

A bug entry is read weeks later by someone — usually a fresh session — who
never saw it happen. Everything below exists so that reader can trust it
without re-deriving it.

## 1. Check it is not already logged

Grep [`bugs.md`](../../../docs/bugs/bugs.md) **and**
[`fixed_bugs.md`](../../../docs/bugs/fixed_bugs.md) for the file and the symptom.
A match in `fixed_bugs.md` is a regression: say so in the entry and link the
original — and the fix wants a line in `.claude/rules/`, because the first fix
did not hold.

## 2. Take the id

```bash
node scripts/next-id.mjs bug
```

It reads both files. Never guess the next number from one of them; ids are
never reused, and two entries sharing one make every link to it ambiguous.

## 3. Write the entry

Under the table in `bugs.md`, in this shape:

```markdown
### BUG-NNN
**<the defect, stated as what goes wrong>** · <Blocker|High|Medium|Low> · OPEN

**Found:** YYYY-MM-DD, <how: a test, a review, a user report, by hand> at `<sha>`.

**Cause.** What the code does and why that is wrong, with `file:line` for
every claim. If the cause is not known yet, write *Cause not yet known* and
what was ruled out.

**Effect.** Who sees what, and how often. Measured, or marked as an estimate.

**Fix.** The intended fix, or the options if it is a decision for {{OWNER}}.
Name the regression test that will pin it.
```

Then add its row to the open-bugs table at the top, and raise *Highest id
issued*.

## 4. Link it

- Blocking or High → a line under *Open bugs that block* in
  [`STATUS.md`](../../../docs/STATUS.md).
- Work to schedule → an item in [`todo.md`](../../../docs/TODO/todo.md) that links
  the bug, rather than restating it.
- A trap other code could fall into → a line in the matching `.claude/rules/`
  file carrying the id.

## Rules

- **Evidence, not narrative.** `file:line`, a sha, a command and its output. A
  claim the reader cannot check is a claim they have to re-derive.
- **Severity is about the user**, not about how hard the fix is.
- **No double quotation marks in prose** — house style for `docs/`.
