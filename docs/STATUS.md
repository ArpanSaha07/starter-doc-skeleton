# {{PROJECT_NAME}} — status

**Code as of:** never · {{TODAY}} · created from the starter; `/wrap-up` writes the first sha.

Where the project actually is. Orient from this, **not from
[`todo.md`](TODO/todo.md)** — that is the full queue, this is the digest.
`/wrap-up` refreshes this file. Keep it under about a hundred lines: it is
printed into every session.

## Now (in order)

1. **Run `/setup-project`** — the interview that fills in
   [`CLAUDE.md`](../.claude/CLAUDE.md), [`product.md`](product.md), this file and
   the config from your answers. By hand instead:
   [`setup-guide.md`](setup-guide.md).
2. **Check the build is in `verify.mjs`** — the `app` component in
   `scripts/project.config.json`, then `node scripts/verify.mjs --all` green.
3. **Set the GitHub rulesets** listed in
   [`sdlc-workflow.md`](architecture/sdlc-workflow.md#github-settings-the-workflow-relies-on).
4. **Start the first feature** with `/start` (full workflow) or `/build` (light).

## Open bugs that block

None.

<!-- - **BUG-NNN — one line** ([BUG-NNN](bugs/bugs.md#bug-nnn)): what it blocks. -->

## Watch out

<!-- One line per armed trap, each with the bug id and the rule holding it:
- **The thing that will bite** ([BUG-NNN](bugs/fixed_bugs.md#bug-nnn)): why. Held by `rules/<file>.md`.
-->

- **Git hooks are off until each clone runs `git config core.hooksPath .githooks`**
  (`node scripts/init.mjs` does it once). Without it nothing checks commits or pushes locally.

## Recently shipped

| Date | What landed |
|---|---|
| {{TODAY}} | **Project created from the starter** — knowledge base, skills, hooks, `verify.mjs`, CI. |

<!-- Newest first, at most ten rows; older ones live in TODO/tasks-completed.md. -->
