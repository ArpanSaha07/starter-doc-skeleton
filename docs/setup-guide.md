# Setting up and personalising the docs

How to turn this starter into **your** project's knowledge base: what to fill
in, in which order, and what good looks like. There are two ways to do it, and
they produce the same files.

- **With an agent (recommended):** run `/setup-project` in Claude Code. It
  surveys the repository, interviews you in a few short rounds, reads back a
  summary and only then writes the files. Every session reminds you until it has
  run. The questions it asks, and where each answer goes, are in
  [`questions.md`](../.claude/skills/setup-project/questions.md) — worth
  skimming before you start, so you have the answers ready.
- **By hand:** work through the steps below. Each one names the file, what to
  write, and an example.

Either way, run `/setup-project --revisit` whenever the project changes shape —
a new stage, a new teammate, a rule you keep repeating in chat.

---

## 0. Bring the starter in

**A new project:** create the repository from the starter (*Use this template*
on GitHub, or copy it), then `git init` if needed.

**An existing project:** copy the starter's files into your repository root.
Where a file already exists, keep yours and merge by hand — in particular
`README.md`, `.gitignore` and any existing `.github/workflows/`. An existing
`CLAUDE.md` or `AGENTS.md` is input for step 2, not something to overwrite.

Then fill the placeholders and enable the git hooks:

```bash
node scripts/init.mjs --name "Acme Billing" --owner "Jane Doe" --github janedoe
```

(`/setup-project` runs this for you if you skip it.)

## 1. Answer the five questions everything else depends on

Write the answers down anywhere first; they feed every file below.

1. What is it, who is it for, and what problem does it solve?
2. Who are the users, and what can each role do?
3. What exists, what is planned, and what is explicitly out of scope?
4. What is the stack, and which choices change how code must be written?
5. What must an agent always or never do here?

## 2. `.claude/CLAUDE.md` — the file every session loads

It is loaded into every Claude Code session, so **every line costs attention**.
Aim for under about 150 lines; link out for detail.

| Section | Write | Example |
|---|---|---|
| Opening paragraph | The pitch: what, for whom, the main things a user does | *Invoicing for freelance designers. A freelancer sends an invoice; the client pays by card without an account.* |
| The stack, and the choices with consequences | Only choices that change how code is written, each with its consequence | *Prisma — never write raw SQL outside `db/queries/`; every query there has a test.* |
| Where the code lives | The real top-level tree, one comment per folder | `app/  # Next.js routes; Server Components by default` |
| The map | Add a row per doc you write later | *Change how payments work → `docs/architecture/payments.md`* |
| Hard rules | Keep the starter's unless you mean to drop one; adjust the commit rule to your `agentMayCommit` | — |
| Working agreements | Your standing instructions, one imperative line each, with who agreed and when | *Ask before adding any dependency (Jane, 2026-11-29).* |

**What makes a good working agreement.** An agent must be able to obey it
without interpretation, and you must be able to tell whether it was obeyed.

| Vague | Usable |
|---|---|
| *Be careful with the database.* | *Never run a migration against any database except the local one.* |
| *Write good tests.* | *Every behaviour change ships with a test that fails without it.* |
| *Don't make big changes.* | *Over ~200 lines or more than 3 files: explain the plan and wait for a yes.* |
| *Keep me informed.* | *End every task with what changed, how it was verified, and what is left.* |

A rule that applies to one area only (*never edit `legacy/`*, *every API route
validates input with zod*) belongs in a path-scoped rule instead — copy
[`_template.md`](../.claude/rules/_template.md) — so it loads with that code
and nowhere else.

## 3. `docs/product.md` — what the product is meant to be

One section per area, each with **Shipped** (works end to end today) and
**Planned** (decided, queued in `todo.md`). Out-of-scope items go in the
relevant area; undecided ones in *Ideas — not decided*. This is the file that
stops an agent from building a feature nobody asked for.

## 4. `docs/STATUS.md` — where the project is now

Replace *Now* with your real first three to five priorities, in order. Add any
blocking bug and any trap worth knowing. Leave the stamp as `never` until the
first `/wrap-up` writes a sha. This file is printed at the start of every
session — keep it short and current.

## 5. `scripts/project.config.json` — what the scripts enforce

- `verify.components` — your real lint, type-check, test and build commands
  (the slow suite under `fullSteps`). This is what pre-push **and** CI run.
- `immutable` — folders whose files never change once shipped (migrations).
- `agentMayCommit` — `false` means you commit; `true` lets agents commit (the
  push guard to shared branches stays on either way).
- `pr.sizeLimit` — the PR size guideline.

Add any toolchain your checks need (Java, Python, a database service) to
`.github/workflows/_verify.yml`.

## 6. The rest, as the project needs them

| File | When |
|---|---|
| `docs/design-guidelines.md` | Before the first UI work — direction, colours, type |
| `CONTRIBUTING.md` | Day-one command to run the app; adjust the flow to your team |
| `docs/TODO/todo.md` | Planned areas as P1–P3 items |
| `docs/decisions/` | Accept or supersede ADR-001 and ADR-002; write an ADR for each real choice already made |
| `docs/architecture/` | One doc per subsystem as it gets built, via the `implementation-docs` skill |
| `.github/CODEOWNERS` | The paths that need your review |

## 7. Check it

```bash
grep -rnE '\{\{[A-Z_]+\}\}' --exclude-dir=.git .   # no placeholders left
node scripts/check-links.mjs --strict                  # no dead links
node scripts/verify.mjs --all                          # green
```

Then set `"setupComplete": true` in `scripts/project.config.json` (the
`/setup-project` skill does this last) so sessions stop showing the setup
reminder, and start the first feature with `/start`.
