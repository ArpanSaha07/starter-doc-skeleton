# {{PROJECT_NAME}} — fixed bugs

Resolved defects, moved here from [`bugs.md`](bugs.md) **with the reasoning**.
Append-only: an entry keeps the paths and facts that were true when it was
written.

**Why keep them.** Before fixing a bug, grep this file for the *file* you are
about to touch, not the symptom. A second bug in the same method is a trap that
survived its first fix, and it wants a line in `.claude/rules/` carrying both
ids — not another point fix.

| ID | Severity | Fixed | Summary |
|---|---|---|---|

<!-- | [BUG-NNN](#bug-nnn) | High | 2026-01-20 | One line | -->

---

## Entry shape

The entry from `bugs.md`, moved whole, with its status changed and a resolution
added:

```markdown
### BUG-NNN
**<the defect>** · <Severity> · FIXED YYYY-MM-DD in `<sha>`

**Found:** … **Cause.** … **Effect.** … (as it was in bugs.md)

**Fix.** What changed and why that fix rather than another, with `file:line`.
Regression test: `<test name>`. Rule: `rules/<file>.md`, if the trap can recur.
```

---

<!-- Fixed entries go below this line, newest first. -->
