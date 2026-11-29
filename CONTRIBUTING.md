# Contributing to {{PROJECT_NAME}}

How work gets from an idea to `{{INTEGRATION_BRANCH}}`. Read it once before your
first PR; the rules are short because the repository checks most of them for you.

## Day one

1. Clone, then turn the git hooks on — once per clone, or none of them run:

   ```bash
   git config core.hooksPath .githooks
   ```

   They check commit subjects, warn about docs that drifted, and run
   `scripts/verify.mjs` before every push. You need Node 22 or newer.

2. Run the app locally: <!-- the one command, and where its doc lives -->

3. Read, in this order: [`.claude/CLAUDE.md`](.claude/CLAUDE.md),
   [`docs/STATUS.md`](docs/STATUS.md),
   [`docs/product.md`](docs/product.md),
   [`docs/design-guidelines.md`](docs/design-guidelines.md) and the
   decisions index, [`docs/decisions/README.md`](docs/decisions/README.md).

## How a feature flows

The project runs one of two weights, set by `workflow` in
`scripts/project.config.json` (currently the starter default, `full`).

**Light** (`workflow: light`): ask your agent to `/build` it. It posts a short
plan — goal, approach, files, tests — and waits for a yes; builds it with
tests; runs `verify.mjs`; records a line in STATUS, the work log and, if a
choice was made, the decision log. Then open the PR with `/open-pr`
(`Spec: n/a`) and continue from step 8 below. Risky work (schema, public API,
auth, user data) still goes through the full flow.

**Full** (`workflow: full`):

1. **Discuss it with {{OWNER}}.** Agree what it is and roughly how.
2. **Brainstorm with your agent.** Share the discussion, explore the options.
3. **Write the spec with `/start`.** It reads the relevant docs, asks about
   anything undecided, and writes `docs/specs/<date>-<slug>.md`.
4. **Wait for {{OWNER}} to approve the spec.** Send it as its own PR or message.
   **Do not write code before it is approved** — review compares your PR
   against the approved version. Code written against a draft is at your own risk.
5. **Build it on a branch** cut from `{{INTEGRATION_BRANCH}}`. Commit small, push daily.
6. **Test it locally** (below).
7. **Open the PR into `{{INTEGRATION_BRANCH}}`** with `/open-pr`, which drafts the
   title and the description.
8. **Fix what the checks and the Claude review find**, then ask for review.
9. **Run `/wrap-up`** before final approval, so STATUS, TODO and docs change in
   the same PR.
10. **{{OWNER}} merges.**

## Branch names

A suggestion, not a rule — nothing checks it: `<owner>/<type>/<slug>`, where
`type` is a commit type (`feat`, `fix`, `refactor`, `test`, `docs`, `chore`) and
`slug` is a few lowercase words. For example `jane/feat/list-pagination`.

## Testing before your PR merges

- **Run the feature** in the local app and try it as each role it affects.
- **Write tests.** Every behaviour in the spec gets a test; every bug fix gets a
  regression test.
- **Run the full suite yourself:** `node scripts/verify.mjs --all --full`. Plain
  `node scripts/verify.mjs` is what the pre-push hook runs.
- **Put the evidence in the PR:** what you ran, what you saw, and a screenshot
  or short clip for UI changes.

## The PR

- **Into `{{INTEGRATION_BRANCH}}`**, never `{{RELEASE_BRANCH}}`.
- **Title:** `type(scope): summary`, the same as a commit subject — the squash
  merge uses it.
- **Description:** fill in the template. `/open-pr` does this from your session
  and leaves a TODO wherever only you know the answer.
- **Size:** aim for under 4,000 changed lines, lockfiles not counted. Bigger
  work splits well along its layers: schema and backend, then the API
  contract, then the UI.

## What runs on your PR

| Check | What it does | Blocks merge |
|---|---|---|
| `CI` | Secret scan, dead links, and everything in `scripts/verify.mjs` | Yes |
| Code owners | Requests {{OWNER}} on `.github/`, `.claude/rules/`, the hooks, the decisions and the product doc | Yes |
| Approval | One approval on every PR into `{{INTEGRATION_BRANCH}}` | Yes |
| `PR checks` | Warns about a non-semantic title, an unfilled template, or an oversized PR | No, warnings only |
| Claude review, step 1 | Bugs and `CLAUDE.md` rule breaks, as inline comments | No, but fix what it finds |
| Claude review, step 2 | Lists anything outside your spec; suggests a title and drafts a description if missing | No, but answer it |

The Claude review runs when the PR opens. To run it again after changes, close
and reopen the PR.

## Rules

- An agent's git commands stay inside `guardrails` in
  `scripts/project.config.json` — whether it may commit, push, push shared
  branches, force-push, skip hooks or discard work. Do not loosen them for a
  teammate's session without {{OWNER}}.

- Never push to `{{RELEASE_BRANCH}}`, `{{INTEGRATION_BRANCH}}`, or someone else's
  branch. Never force-push a branch someone else is using.
- Never use `--no-verify`. A red hook means stop and ask.
- Never edit a file listed as `immutable` in `scripts/project.config.json`
  (migrations, by default) once it is on a shared branch. Supersede it.
- No new dependency, table, endpoint or service unless the spec names it.
- Reuse shared components and existing services before writing new ones.
- Never commit secrets, `.env` files or real user data.

## Working with an agent

- You own every line you push, including the ones the agent wrote. Read the
  full diff before pushing, and do not push code you could not explain in review.
- The agent does not decide product or architecture questions. If it raises
  one, put it in the spec for {{OWNER}}.
- `.claude/` loads the same rules into everyone's sessions, so Claude follows
  the project's conventions by default. Other agents start from [`AGENTS.md`](AGENTS.md).

## When you are stuck

Stuck for two hours, or after three attempts: ask {{OWNER}}, with what you tried.
Asking early is expected.
