# Path-scoped rules

Each `*.md` here (except this one) carries a `paths:` block in its frontmatter.
Claude Code loads the file **automatically when a session reads a file that
matches**, so the traps for an area arrive with its code rather than waiting to
be looked up. Only files in `.claude/rules/` load that way — which is why rules
stay here while the rest of the knowledge base lives in `docs/`
([ADR-001](../../docs/decisions/ADR-001-knowledge-base-in-docs-wiring-in-claude.md)).
Any other agent should open the rule whose `paths:` match the code it edits.

## What belongs in a rule

A rule is **the handful of lines you must not get wrong while editing** this
code. Each bullet:

- states the trap as an instruction — *do X*, *never Y* — in one to four lines;
- **cites where it came from**: the bug id, ADR or spec that taught it. A bullet
  with no origin cannot be judged when it starts to look wrong, so it is either
  obeyed forever or deleted on a hunch;
- names the file or check that enforces it, if one does.

If you are writing a paragraph, it belongs in a `docs/architecture/` doc; link
to it from the rule.

## Keeping them honest

- `scripts/docs-map.json` lists, under `rules`, the paths whose change could make
  a bullet untrue. `check-docs.mjs` then reports code that moved under a rule
  the same diff did not touch. That map is deliberately **narrower** than the
  `paths:` frontmatter: frontmatter decides when a rule is *loaded*, the map
  decides when you are *nagged* to re-read it.
- A trap you hit, or a bug that lands, becomes a line here carrying its id —
  not a paragraph in chat. `/wrap-up` step 5 asks for it.
- When a bullet's cause is gone (the bug is fixed in a way that cannot recur),
  delete the bullet. Rules that never shrink stop being read.

## Files

| Rule | Loads for |
|---|---|
| [`knowledge-base.md`](knowledge-base.md) | `docs/**`, `.claude/**`, `CONTRIBUTING.md`, `AGENTS.md` |
| [`ci-and-tooling.md`](ci-and-tooling.md) | `.github/**`, `.githooks/**`, `scripts/**` |
| [`_template.md`](_template.md) | nothing — copy it for a new area |
