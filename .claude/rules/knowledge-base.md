---
description: The knowledge base — stamps, indexes, ids and house style for docs/ and .claude/
paths:
  - "docs/**"
  - ".claude/**"
  - "CONTRIBUTING.md"
  - "AGENTS.md"
---

# Knowledge base

The workflow behind these files is in
[`docs/architecture/sdlc-workflow.md`](../../docs/architecture/sdlc-workflow.md).

- **`**Code as of:**` is a short sha or `never`, nothing else.** A date, a branch
  name or prose makes `check-docs.mjs` report the doc as unparseable instead of
  measuring it. Move the stamp only after re-reading the code. (inherited
  lesson: prose stamps let every doc go unmeasured for weeks)
- **A new doc is three edits:** the file, its line in `docs/README.md`, its
  entry in `scripts/docs-map.json`. Without the index line nobody finds it;
  without the map nothing nags when its code moves.
- **Ids come from `node scripts/next-id.mjs`**, never from reading one file. Bug
  ids live across `bugs.md` and `fixed_bugs.md`; ADR numbers across the folder
  and the shared branches. Ids are never reused. (inherited lesson: ids
  collided three times when taken by eye)
- **An accepted ADR is frozen.** The only later edit is its `Implemented in:`
  link. A change of mind is a new ADR that supersedes it. Status moves from
  Proposed to Accepted only by {{OWNER}}.
- **Moving a bug to `fixed_bugs.md` moves its anchor.** Re-point every link to
  it, then run `node scripts/check-links.mjs` — a stale anchor makes a fixed bug
  read as open. (inherited lesson)
- **Dated records keep their old paths and facts**: shipped specs, accepted
  ADRs, `tasks-completed.md`, reviews. They say what was true when written;
  updating them destroys that.
- **No double quotation marks in prose** — single quotes, italics or
  backticks. Verbatim code is the one exception. Claims about code cite
  `file:line`.
