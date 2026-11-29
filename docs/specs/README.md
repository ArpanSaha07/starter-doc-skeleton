# Specs — what each unit of work agreed to before it started

**Full workflow only.** With `workflow: light` there are no spec files: `/build`
agrees the plan in chat, and the record is the work log and the decision log.
A light project can still write a spec for one risky change with `/start`.

One file per feature, `YYYY-MM-DD-<slug>.md`, written by `/start` and approved by
{{OWNER}} **before any code is written**. A spec is short and it is committed,
which is the whole point: the decisions behind a feature otherwise survive only
in the session that made them, and the next session — which is always a fresh
one — re-derives or silently contradicts them.

A spec is not a design doc. It records what was agreed, not how it works; once
the work ships, *why the code is shaped this way* moves to
[`../architecture/`](../README.md) and a real choice between alternatives
becomes an ADR in [`../decisions/`](../decisions/README.md). The spec then gets
`Status: shipped` and stays as the record of what was in scope at the time.

Start from [`_template.md`](_template.md). The filename comes from
`node scripts/next-id.mjs spec <slug>`.

## Rules

- **`/start` writes it; {{OWNER}} approves it.** Never pick for {{OWNER}} on an
  open question — ask, and record the answer under *Decisions taken*.
- **One spec per unit of work**, matching the one-feature-at-a-time rule in
  [`.claude/CLAUDE.md`](../../.claude/CLAUDE.md).
- **Keep it short.** If a section is growing into an argument, it belongs in an
  ADR; link to it from *Decisions taken*.
- **Shipped specs stay.** They are the only dated record of what a feature was
  supposed to be, which is what makes a later *was this deliberate?* answerable.

## A worked example

```markdown
# Export a user's bookmarks as CSV

**Status:** approved · **Date:** 2026-01-15

## Goal
A signed-in user can download every bookmark they hold as one CSV file from
their profile page. Today the only way out is copying titles by hand.

## Out of scope
Importing CSV. Other formats (iCal, JSON). Exporting another user's bookmarks,
even as an admin.

## Decisions taken
- Columns: title, url, created_at (ISO 8601, UTC) — owner, 2026-01-14.
- Streamed from the API, not built in the browser — owner; see ADR-007.
- No pagination: the largest account holds 1,200 bookmarks (measured).

## Open questions
- Should deleted-but-restorable bookmarks be included? Blocks nothing; default no.

## Files expected to change
api/bookmarks/export.ts (new), web/profile/ExportButton.tsx (new),
docs/architecture/bookmarks.md, .claude/rules/api.md

## Verification
npm test -- bookmarks/export · node scripts/verify.mjs · by hand: export from a
seeded account and open the file in a spreadsheet.

## To update at wrap-up
bookmarks.md (export section), product.md (Bookmarks: shipped), STATUS line.
```
