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
| Hard rules | Keep the starter's unless you mean to drop one. In *Agree the plan before code*, keep only the sub-bullet for your `workflow` | — |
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
- `workflow` — `full` (spec approved before code, an ADR per real choice) or
  `light` (`/build`: a plan agreed in chat, a one-line decision log). See
  *Choosing a workflow* below.
- `guardrails` — what an agent may do with git; see *Choosing the guardrails*.
- `pr.sizeLimit` — the PR size guideline.

Add any toolchain your checks need (Java, Python, a database service) to
`.github/workflows/_verify.yml`.

### Choosing a workflow

| | Full | Light |
|---|---|---|
| Before code | `/start` writes `docs/specs/<date>-<slug>.md`; you set *approved* | `/build` posts a plan in chat; you say yes |
| A real choice | A Proposed ADR in `docs/decisions/` | One line in the decision log |
| After code | `/wrap-up`, ten steps | The last two steps of `/build` |
| Best for | Teams, production, user data, money | Solo work, prototypes, small teams moving fast |

Light by default with full for risky work is a common middle: set `light`, and
add a working agreement such as *Use /start for schema, public API, auth and
payment changes*. Either way the tests, `verify.mjs` and the guardrails are the
same.

### Choosing the guardrails

`guardrails` in the config takes a preset and, optionally, an override per
action. `guard-bash.mjs` enforces it on every command an agent runs.

| Action | strict (default) | balanced | relaxed |
|---|---|---|---|
| `commit` — git commit | deny | allow | allow |
| `push` — push a feature branch | deny | ask | allow |
| `pushProtected` — push the integration or release branch | deny | deny | ask |
| `forcePush` — `--force`, `+refspec` | deny | deny | ask |
| `noVerify` — skip the git hooks | deny | deny | ask |
| `destructive` — reset --hard, clean -f, branch -D… | ask | ask | allow |

*deny* refuses the command, *ask* shows you a permission prompt each time,
*allow* lets it run. Examples:

```json
"guardrails": { "preset": "balanced" }
"guardrails": { "preset": "strict", "commit": "allow" }
```

The second lets an agent commit but never push. A typo or an unknown value
falls back to *deny* for that action, so a mistake never loosens a guard.
`ALLOW_GUARDED_GIT=1` in the environment you start Claude Code with bypasses
the hook entirely, for the rare case you need it.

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
