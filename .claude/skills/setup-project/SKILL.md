---
name: setup-project
description: Personalise this starter for the project it was copied into. Surveys the repository, interviews the user about the project's purpose, scope, users, stack, workflow and the handling rules they want agents to follow, confirms a summary, then writes CLAUDE.md, product.md, STATUS.md, the config and the other docs. Use on first use of the starter, when the session-start banner says setup is pending, when asked to set up, onboard, personalise or configure the project, or with --revisit to review the answers later.
allowed-tools: Read, Write, Edit, Glob, Grep, AskUserQuestion, Bash(git status:*), Bash(git log:*), Bash(git remote:*), Bash(git config:*), Bash(grep:*), Bash(ls:*), Bash(node scripts/*)
---

# Setting up the project

The starter is a set of empty templates. This skill fills them **from what the
user says and what the repository shows — never from guesses**. A project
description an agent made up reads exactly like one the owner wrote, and every
later session will trust it.

Work in this order. Do not write any file before step 5.

## 1. Survey first, silently

Find out what you can before asking, so the questions are about what only the
user knows, and so you can offer what you found as a default to confirm.

- **Placeholders.** `grep -rnE '\{\{[A-Z_]+\}\}' --exclude-dir=.git .`. If any
  remain, `init.mjs` has not run; you will run it in step 5 with the answers.
- **Existing code.** Package manifests (`package.json`, `pyproject.toml`,
  `pom.xml`, `go.mod`, `Cargo.toml`, `Gemfile`, `*.csproj`), lockfiles,
  `Dockerfile`, compose files, `Makefile`, existing CI in `.github/workflows/`,
  test folders, and the scripts the manifest defines (`lint`, `test`, `build`).
- **Existing knowledge.** An old `README.md`, `docs/`, ADRs, a `CLAUDE.md` or
  `AGENTS.md` that predates the starter, issue templates. Read them: answers
  already written down are confirmed, not asked again.
- **History.** `git log --oneline -20`, `git remote -v`, the branches. A repo
  with history is an **existing project**; an empty one is a **new project**.

Write yourself a short list: *what I found* (with the file that shows it) and
*what I still need to ask*. Mode `--revisit`: also read the current
`CLAUDE.md`, `product.md` and the config, and ask only what may have changed.

## 2. Interview — a few rounds, not a form

Use [`questions.md`](questions.md) as the question bank. It says, for every
question, why it matters and where the answer goes. Rules for asking:

- **Rounds of one to four questions.** Open, descriptive questions go in a chat
  message (the user answers in their own words). Questions with a small set of
  real choices go through `AskUserQuestion`, with your survey finding as the
  first option, marked *(found in the repo)*.
- **Start broad, then narrow.** Round 1 is always the project in the user's own
  words (questions.md, *A*). Use the answer to skip what it already covered.
- **Offer, do not presume.** When the survey found something, ask the user to
  confirm it: *I found Next.js 15, Postgres via Prisma and Vitest — is that the
  whole stack?* Never record a detected fact as the user's decision without
  that confirmation.
- **Show an example answer** for any open question that is easy to answer
  vaguely. The user's preference is to learn from examples; questions.md has one
  for each.
- **Skip is a valid answer.** Anything the user skips or does not know becomes
  an *Open question* (step 5), never a guess.
- **Stop at about six rounds.** If more remains, record it as open questions
  and say the user can run `/setup-project --revisit` later.

Cover, in this order: **A** the project · **B** users and scope · **C** stage
and constraints · **D** stack and running it · **E** workflow weight and the git guardrails
(always ask E2 and E3 — never leave them at the defaults silently) ·
**F** handling rules for agents · **G** design (only if there is a UI).

## 3. Clarify the handling rules — the part that binds every session

Section **F** of questions.md produces the *Working agreements* in `CLAUDE.md`:
the standing instructions every future session follows. Treat them with more
care than anything else:

- Turn each answer into **one imperative line** an agent can obey without
  interpretation. *Be careful with the database* is not a rule; *Never run a
  migration against any database except the local one* is.
- **Read each rewritten rule back** and ask whether that is what was meant.
  Where a rule is ambiguous, ask a concrete case: *If a test is flaky, may I
  skip it to get green, or must I stop and tell you?*
- Point out a conflict with a starter default instead of silently picking one,
  for example a rule *commit after each step* against strict guardrails, or
  *never plan in writing* against the full workflow.
- Note which rules a hook already enforces (`guard-bash`, `guard-immutable`)
  and which rely on the agent alone, so the user knows what is guaranteed.

## 4. Confirm the summary before writing

Present one summary in chat, grouped like the files it will change:

```
Project      Acme Billing — invoicing for freelancers (owner: Jane Doe, @janedoe)
Stage        prototype, 1 developer, nothing in production
Scope        shipped: —   planned: invoices, clients, PDF export   out: payroll, tax filing
Stack        Next.js 15 · Postgres + Prisma · Vitest · run with `npm run dev` (found in package.json)
Workflow     light (/build, no spec or ADR) · /start for schema and auth changes
Guardrails   strict + commit: allow → commit allow · push deny · pushProtected deny ·
             forcePush deny · noVerify deny · destructive ask
Branches     trunk-based on main · PRs under 1,500 lines
Agreements   7 rules (listed in full below)
Open         who the second user role is · hosting target
Files        .claude/CLAUDE.md · docs/product.md · docs/STATUS.md · scripts/project.config.json · …
```

List every working agreement in full. Ask: *Shall I write these? Anything to
change or drop?* Make the changes and confirm again if they were substantial.

## 5. Write

Only now. Each answer goes where questions.md says. In summary:

1. **Placeholders** left? Run `node scripts/init.mjs --name … --owner … --github …
   [--integration … --release …] [--workflow full|light] [--guardrails
   strict|balanced|relaxed]` with the answers.
2. **`.claude/CLAUDE.md`** — replace the HTML-comment prompts with real content:
   the one-paragraph pitch, *The stack, and the choices with consequences* (only
   choices that change how code is written), the real code tree under *Where
   the code lives*, the *Working agreements* section, and any adjustment the
   user made to *Hard rules*. In the plan rule, keep only the sub-bullet for
   the chosen `workflow` (full or light), so a session never has to work out
   which applies. Delete the *Setup status* block at the top.
   Keep it short: it loads into every session.
3. **`docs/product.md`** — users and roles, one section per area with
   **Shipped** / **Planned**, out-of-scope items, and *Ideas — not decided*.
4. **`docs/STATUS.md`** — *Now* becomes the user's real first priorities; open
   questions from the interview go under a new *Open questions* heading.
5. **`scripts/project.config.json`** — `workflow`, `guardrails` (the preset plus
   any per-action override from E2b), branches, `immutable`
   paths, `pr.sizeLimit`, and the real `verify` steps (lint, type-check, test,
   build, the slow suite under `fullSteps`), using the manifest's script names.
   Add toolchain setup to `.github/workflows/_verify.yml` if the stack needs it.
6. **`docs/design-guidelines.md`** — the direction and tokens if there is a UI
   and the user gave them; otherwise a one-line *No UI yet* note.
7. **`CONTRIBUTING.md`** — the run-it-locally command in *Day one*.
8. **`docs/TODO/todo.md`** — the planned areas as P1 to P3 items, and remove the
   *Setup* items that are now done.
9. **A path-scoped rule** (copy `.claude/rules/_template.md`) for any working
   agreement that applies to one area of the code only — it then loads with
   that code instead of sitting in `CLAUDE.md` — and map it in `docs-map.json`.
10. **Choices the user already made** (*we picked Postgres over Mongo
    because…*): full workflow — a Proposed ADR per
    [`adr.md`](../implementation-docs/adr.md) and its row in the index; light
    workflow — one line each in the decision log of `docs/decisions/README.md`.
11. **`scripts/project.config.json`**: set `"setupComplete": true` last.

An existing project keeps its old docs: link them from `docs/README.md`, move
nothing without asking, and record anything that contradicts the new docs as an
open question.

## 6. Check and report

```bash
grep -rnE '\{\{[A-Z_]+\}\}' --exclude-dir=.git .   # nothing left
node scripts/check-links.mjs --strict
node scripts/verify.mjs --all
```

Report: the files changed, the working agreements as written, the open
questions and who must answer them, and which agreements a hook enforces. Then
suggest `/start` (full) or `/build` (light) for the first unit of work. Commit
only if the new `guardrails` allow it; otherwise suggest
`/generate-commit-message` and hand over. Show the effective guardrails as a
table — action, deny / ask / allow — so the user sees exactly what was set.

## Rules

- **Never invent a fact about the project.** Detected facts are confirmed;
  missing ones become open questions.
- **The user's words win over the starter's defaults**, but say when you are
  overriding a default and what it protected against.
- **Do not weaken a hard rule silently.** If the user wants `--no-verify`
  allowed or direct pushes to the release branch, record it as their decision
  with the date, and point out what the rule was there for.
- **No double quotation marks in prose** in `docs/` and `.claude/`.
