# Architecture Decision Records

An ADR records **one decision at the moment it was made**, and is then frozen. A
change of mind gets a *new* ADR that supersedes it — never an edit, because
editing destroys the record of what was believed at the time. The template, the
numbering rule and the evidence standard live in
[`adr.md`](../../.claude/skills/implementation-docs/adr.md); the next number comes
from `node scripts/next-id.mjs adr <slug>`.

**Status starts at `Proposed`, and only {{OWNER}} moves it to `Accepted`.** An
`Accepted` record that was never approved is a process failure, not a shortcut.
Accepting one changes nothing about where it lives: the file stays here under
the same name, frozen, and the only edit it takes afterwards is its
`Implemented in:` link.

**An accepted ADR's `Revisit when` section is the part nobody reads at the right
moment**, because no ADR loads automatically — `rules/` load with the code they
govern, ADRs are read only when somebody comes looking. So every live trigger is
mirrored: as a line in the path-scoped rule that loads with the code which
would trip it, and, where it is foreseeable work, as an item in
[`todo.md`](../TODO/todo.md). The reasoning stays here; only the trigger travels.

**Adding a record without adding its row here makes it invisible** — nobody
reads a folder, they read an index.

---

## The records

| ADR | Decision | Status | Reopens when | Trigger carried by |
|---|---|---|---|---|
| [ADR-001](ADR-001-knowledge-base-in-docs-wiring-in-claude.md) | The knowledge base lives in root `docs/`; `.claude/` keeps only Claude Code's wiring | Proposed — inherited from the starter | Claude Code loads rules from elsewhere | — |
| [ADR-002](ADR-002-pr-guidance-warns-gates-are-few.md) | Pull requests are gated only by `CI` and review; title, template and size warn | Proposed — inherited from the starter | warnings are routinely ignored | `rules/ci-and-tooling.md` |
| [ADR-003](ADR-003-two-workflow-weights-full-and-light.md) | Two workflow weights, full and light, chosen per project in the config | Proposed — inherited from the starter | a light project re-argues decisions or ships a regression a spec would have caught | — |

## Decisions waiting to be written

Choices that have been made, or must be, without a record yet. Each is a
**Proposed** ADR for someone to draft.

- <!-- e.g. How the API authenticates the browser: bearer token or httpOnly cookie. -->

## Decision log — decided without an ADR

One line per decision that has no ADR: in the **light** workflow, every choice
made while building; in either workflow, choices forced by a defect rather
than picked between attractive alternatives. Listed so a later session does not
read the silence as *nobody decided*, and does not quietly remake the choice.
Newest first. A line that turns out to matter more can be promoted to an ADR.

- <!-- **2026-01-16 — Invoice lists page by cursor, not offset.** Offsets skip rows when invoices are added mid-scroll; page numbers rejected. (Jane) -->
- <!-- **2026-01-12 — Retry the payment webhook three times, then alert** — [BUG-NNN](../bugs/fixed_bugs.md): the provider gives no ordering guarantee. -->
