# {{PROJECT_NAME}} — TODO

Last updated: **{{TODAY}}**

**This is the full queue, not the orientation file.** Do not read it to find out
where the project is — [`../STATUS.md`](../STATUS.md) answers that and arrives
at the start of every session. Come here to pick up an item, add one, or grep
for whether something is already queued.

Project knowledge — what the code does and why — lives in
[`docs/`](../README.md). This file is work, not reasoning.

**Finished work lives in [`tasks-completed.md`](tasks-completed.md)** — it is
not gone, it is filed. Check there before building something that sounds like
it may already exist.

Priorities: **P0** blocking / broken · **P1** next up · **P2** planned · **P3** backlog.
Bug references point at [`bugs.md`](../bugs/bugs.md) (open) and
[`fixed_bugs.md`](../bugs/fixed_bugs.md) (resolved).

## How an item is written

```markdown
- [ ] **P1 — Export bookmarks as CSV.** One line on why it matters to a user.
  Spec: docs/specs/2026-01-15-bookmarks-csv.md (once written). Blocked by: —.
  Added 2026-01-10.
```

Group items under a topic heading (an area of the product or the codebase).
`/wrap-up` moves a finished item to `tasks-completed.md` **under the same
heading**, so keep headings stable.

---

## Setup

- [ ] **P1 — Run `/setup-project`** (or follow `docs/setup-guide.md`): fills
  `CLAUDE.md`, `product.md`, `STATUS.md` and the config from the owner's
  answers. Without it, scope questions get answered by guessing. Added {{TODAY}}.
- [ ] **P1 — Add the build, lint and test commands to `verify.mjs`** (the `app`
  component in `scripts/project.config.json`). CI runs whatever is listed there.
  Added {{TODAY}}.
- [ ] **P1 — Create the GitHub rulesets and the `CLAUDE_CODE_OAUTH_TOKEN`
  secret** ([`sdlc-workflow.md`](../architecture/sdlc-workflow.md#github-settings-the-workflow-relies-on)).
  Added {{TODAY}}.

## Features

## Security

## Tooling and CI
