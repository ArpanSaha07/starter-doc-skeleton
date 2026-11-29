# ADR-001 — The knowledge base lives in root `docs/`; `.claude/` keeps only Claude Code's wiring

**Status:** Proposed — inherited from the project starter; accept or supersede
**Date:** {{TODAY}}
**Decided in:** the project starter this repository was created from
**Participants:** — · **Approved by:** {{OWNER}}, when accepted
**Implemented in:** [`sdlc-workflow.md`](../architecture/sdlc-workflow.md)

## Context

Everything a project knows about itself — status, product scope, architecture,
decisions, specs, the queue, the bug logs — has to live somewhere every reader
finds it: people browsing the repository, Claude Code, and any other agent.

Not everything is documentation, though. `.claude/rules/` is loaded by Claude
Code itself: each file's `paths:` frontmatter attaches it to matching source
files, and only files in `.claude/rules/` are read that way. Skills, commands
and `settings.json` (the hooks) are likewise Claude Code features.

## Options considered

### Everything under `.claude/`

One folder for all of it. Rejected: a tool-specific dot folder is the last
place a person or another agent looks, and it hides the project's memory
behind one vendor's configuration directory.

### Knowledge in `docs/`, wiring in `.claude/` — chosen

`docs/` holds the knowledge base, flat: `STATUS.md`, `product.md`,
`design-guidelines.md`, the index, `architecture/`, `decisions/`, `reviews/`,
`specs/`, `TODO/`, `bugs/`. `.claude/` keeps what Claude Code executes:
`CLAUDE.md`, `rules/`, `skills/`, `commands/`, `settings.json`.

### Move `rules/` into `docs/` too

Rejected: outside `.claude/rules/` the `paths:` block is inert text, and the
traps stop arriving with the code. Other agents are pointed at the files by
`AGENTS.md` instead.

### Symlink `docs/` and `.claude/`

Rejected: on Windows, git checks symlinks out as plain text files unless
`core.symlinks` is enabled with the right privilege.

## Decision

The knowledge base lives in root `docs/`. `.claude/` keeps only Claude Code's
wiring, including `rules/`. `CONTRIBUTING.md` and `AGENTS.md` stay at the
repository root, where people and agents look first. Gitignored scratch output
(`.claude/docs/commit-message.md`, `.claude/docs/pr-body.md`) stays under
`.claude/`, because it is not knowledge.

## Consequences

- Path consumers read both: `check-links.mjs` scans a list (`.claude/`, `docs/`,
  the root Markdown), `check-docs.mjs` and `session-context.mjs` read `docs/`.
- Other agents get the map through `AGENTS.md`, and must open rules by hand.
- A non-Markdown file added to `docs/` counts as code for CI's change filter,
  so it runs the full suite — the safe direction.

## Revisit when

Claude Code can load path-scoped rules from a folder outside `.claude/`, or a
shared agent-instructions standard makes `AGENTS.md` the primary file.
