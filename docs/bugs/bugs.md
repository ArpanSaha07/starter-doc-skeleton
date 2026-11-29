# {{PROJECT_NAME}} — bug log

Last updated: **{{TODAY}}**

Open issues only. Resolved ones move to [`fixed_bugs.md`](fixed_bugs.md) with
the reasoning. Bug ids are never reused.

**Moved to [`fixed_bugs.md`](fixed_bugs.md):** none yet.

**Highest id issued: none.** Take the next one with `node scripts/next-id.mjs bug`,
which reads both files — never guess it from one.

Log a bug with `/log-bug`, which writes the entry in the shape below.

| ID | Severity | Summary |
|---|---|---|

<!-- | [BUG-NNN](#bug-nnn) | High | One line: what goes wrong, for whom | -->

Severity: **Blocker** nothing works · **High** a core path is broken or unsafe ·
**Medium** a path is wrong with a workaround · **Low** cosmetic or rare.

---

## Entry shape

```markdown
### BUG-NNN
**<the defect, stated as what goes wrong>** · <Severity> · OPEN

**Found:** YYYY-MM-DD, <how: a test, a review, a user report> at `<sha>`.

**Cause.** What the code does and why that is wrong, with `file:line` for every
claim. *Cause not yet known* is allowed — say what was ruled out.

**Effect.** Who sees what, how often. Measured, or marked as an estimate.

**Fix.** The intended fix or the options, and the regression test that will pin it.
```

---

<!-- Open entries go below this line, newest first. -->
