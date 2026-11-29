# The setup interview — question bank

Each question has **why it matters**, an **example answer** to show the user
the level of detail that helps, and **where the answer goes**. Ask in rounds
(see [`SKILL.md`](SKILL.md)); skip anything the survey or an earlier answer
already settled; and offer what the survey found as the default to confirm.

`ask` = `AskUserQuestion` with the options listed (the user can always choose
*Other*). `chat` = an open question in a chat message.

---

## A. The project, in the user's words — always round 1

**A1 · chat** — *In a few sentences: what is this project, who is it for, and
what problem does it solve for them?*
- Why: the pitch every session reads first; most later questions shrink once
  this is answered.
- Example: *A web app for freelance designers to send invoices and get paid.
  They track hours in spreadsheets today and chase payments by email. We want
  invoice-to-paid in under a minute.*
- Goes to: the opening paragraph of `CLAUDE.md`; the intro of `product.md`.

**A2 · chat** — *What does success look like in three months? One or two
concrete outcomes.*
- Example: *Ten paying users; a client can pay an invoice by card without an
  account.*
- Goes to: `STATUS.md` *Now*; the priorities in `todo.md`.

**A3 · chat** (existing project only) — *I found <summary of the survey>. Is
that accurate, and is anything important missing or out of date?*
- Goes to: corrects every later default.

## B. Users and scope

**B1 · chat** — *Who uses it, and what can each kind of user do? Is a role
stored in the login token or looked up per request?*
- Why: permission bugs come from roles nobody wrote down.
- Example: *Freelancer: everything on their own account. Client: views and pays
  invoices sent to them, no login. Admin (me): support access, read-only.*
- Goes to: `product.md` *Users and roles*; an *auth* rule later.

**B2 · chat** — *List the main areas or features. For each: does it exist
already, is it planned, or is it just an idea?*
- Example: *Invoices — exists, basic. Clients — planned, next. PDF export —
  planned. Recurring invoices — idea.*
- Goes to: one `product.md` section per area (Shipped / Planned), *Ideas — not
  decided*, and `todo.md` items.

**B3 · chat** — *What is explicitly out of scope — things someone might
reasonably assume we do, but we will not?*
- Example: *Payroll, tax filing, a mobile app this year.*
- Goes to: `product.md`; the Claude review flags PRs drifting into it.

## C. Stage and constraints

**C1 · ask** — *What stage is the project at?*
- Options: *Idea / nothing built* · *Prototype, no real users* · *In use by real
  users* · *In production with paying users or real data*
- Why: decides how careful agents must be with data, migrations and deploys.
- Goes to: `CLAUDE.md` pitch; strengthens section F defaults when in production.

**C2 · ask** — *Who works on it?*
- Options: *Just me* · *Me plus one or two people* · *A team with set reviewers*
- Goes to: branches (E1), CODEOWNERS, approvals, `CONTRIBUTING.md` tone.

**C3 · chat** — *Any hard constraints: deadlines, budget limits on paid APIs,
compliance (GDPR, HIPAA, PCI), platforms you must support, things you must not
use?*
- Example: *Card data never touches our servers (Stripe Checkout only). OpenAI
  spend under 20 USD a month. Must work on iOS Safari.*
- Goes to: `CLAUDE.md` stack bullets and *Working agreements*; ADRs for real choices.

## D. Stack and running it

**D1 · ask** — *I found <stack from manifests>. Is that the stack?* (new
project: *What will you build it with?* as chat)
- Options: *Yes, that is all* (found in the repo) · *Mostly — I will correct it* ·
  *Not decided yet*
- Follow-up chat: *Which of these choices changes how code must be written?*
  Example: *Next 15 App Router: Server Components by default; Prisma: never
  write raw SQL outside `db/queries/`.*
- Goes to: `CLAUDE.md` *The stack, and the choices with consequences* — only
  choices with a consequence, each with the consequence named.

**D2 · ask** — *How do you run it locally?* Offer the manifest's `dev`/`start`
script as the first option.
- Goes to: `CLAUDE.md` *Local* bullet; `CONTRIBUTING.md` *Day one*.

**D3 · ask** — *Which checks must pass before a push?* (multiSelect, defaults
from the manifest's scripts)
- Options: *lint* · *type-check* · *unit tests* · *build*; follow up: *Is there
  a slow suite (integration, end-to-end) that should run only before a PR?*
- Goes to: `verify.components` steps and `fullSteps` in `project.config.json`;
  toolchain setup in `_verify.yml`.

**D4 · ask** — *Are there files that must never be edited once shipped?*
- Options: *Database migrations in <found dir>* (found in the repo) · *None* ·
  *Others — I will name them*
- Goes to: `immutable` in `project.config.json`.

## E. Workflow and permissions

**E1 · ask** — *Branching model?*
- Options: *Feature branches into develop, develop into main for releases* ·
  *Trunk-based: feature branches straight into main* · *Commit straight to main
  (solo, no PRs)*
- Goes to: `init.mjs --integration/--release`; with the last option, say that
  the PR checks and Claude review will not run, and record it.

**E2 · ask** — *How strict should the guardrails on the coding agent be? In
particular: may it run `git commit`, and may it run `git push`?*
- Why: this decides what an agent can do without you, and the hook
  (`guard-bash.mjs`) enforces the answer — it is not just advice.
- Options, each with a preview of what it allows:
  - *Strict — I review, commit and push* (starter default): commit and push
    refused; reset, clean and other work-discarding commands ask first.
  - *Balanced — agent commits, asks before each push*: commits freely;
    pushing a feature branch asks every time; pushing main or develop,
    force-push and `--no-verify` refused.
  - *Relaxed — agent commits and pushes feature branches*: pushing a shared
    branch, force-push and `--no-verify` ask first; nothing else does.
  - *Custom — I will choose per action*: go to E2b.
- Goes to: `guardrails` in `scripts/project.config.json`
  (`{ "preset": "balanced" }`), and the guardrails line of *Hard rules*.

**E2b · ask** (only for *Custom*) — one question per action, options
*Refuse* · *Ask me each time* · *Allow*, in two rounds of up to four:
- `commit` — *May the agent run git commit?*
- `push` — *May it push a feature branch?*
- `pushProtected` — *May it push {{INTEGRATION_BRANCH}} or {{RELEASE_BRANCH}} directly?*
  (recommend *Refuse*: those move by pull request)
- `noVerify` — *May it skip the git hooks with --no-verify?* (recommend *Refuse*)
- `forcePush` — *May it force-push?*
- `destructive` — *May it discard uncommitted work (reset --hard, clean -f…)?*
- Goes to: `guardrails`, as the closest preset plus overrides, for example
  `{ "preset": "strict", "commit": "allow" }`. Read the resulting table back.

**E3 · ask** — *How much process before a feature is built?*
- Why: the full workflow protects decisions that are expensive to get wrong;
  the light one is faster for everything else. Switchable later in the config.
- Options:
  - *Full — spec approved before code, an ADR for each real choice* (starter
    default; best for teams, production, anything with user data).
  - *Light — agree a short plan in chat, no spec, no ADR* (fastest; best solo
    or while prototyping). `/build` runs it.
  - *Light by default, full for risky changes* — light, plus a working
    agreement: *use /start for schema, public API, auth and payment changes*.
- Goes to: `workflow` in `scripts/project.config.json`; the plan line of
  *Hard rules* in `CLAUDE.md` (keep only the chosen weight's sub-bullet);
  `CONTRIBUTING.md` flow.

**E4 · ask** — *Preferred PR size?*
- Options: *Under 400 lines* · *Under 1,500 lines* · *Under 4,000 lines*
  (starter default) · *No guideline*
- Goes to: `pr.sizeLimit`.

## F. Handling rules for agents — the working agreements

The most important section. Every answer becomes one imperative line under
*Working agreements* in `CLAUDE.md` (or a path-scoped rule, if it applies to one
area), read back to the user before it is written (SKILL.md step 3).

**F1 · ask, multiSelect** — *Which of these should agents always follow?*
Offer four at a time; repeat once with the next four:
- *Ask before adding any dependency*
- *Write or update a test with every behaviour change*
- *Never touch production systems, data or credentials*
- *Explain the plan and wait for a yes before a change over ~200 lines or
  across more than 3 files*
- *Keep changes minimal — no drive-by refactors or reformatting*
- *Never skip, disable or loosen a failing test to get green*
- *Ask before changing a public API, schema or config format*
- *Summarise what changed and how it was verified at the end of every task*

**F2 · chat** — *Anything an agent must never do here, or must always do, that
the list did not cover? Things that went wrong before are the best source.*
- Example: *Never edit `legacy/` — it is being deleted. Always run the app and
  click through a UI change before calling it done. Use British spelling in
  user-facing text.*

**F3 · chat** — *When you are not around and the agent is unsure, what should
it do: stop and wait, pick the safest option and note it, or ask in the PR?*
- Goes to: a working agreement on ambiguity.

**F4 · chat** — *How do you like to be communicated with: short and direct,
or detailed reasoning; examples or not; any words or formats to avoid?*
- Goes to: a *Communication* line in *Working agreements*.

For every rule, record who agreed it and when: *(Jane, 2026-11-29)*. Ask a
concrete case for any rule that could be read two ways.

## G. Design — only if there is a UI

**G1 · chat** — *Describe the look and feel in a sentence, and name one or two
products whose design you like or want to differ from.*
- Example: *Calm and paper-like, like Linear but warmer. Not the dense blue
  dashboard look of most invoicing tools.*
- Goes to: *Direction* and *Research grounding* in `design-guidelines.md`.

**G2 · chat** — *Brand colours, fonts or a component library already chosen?*
- Goes to: the colour and type tables; a *Components* note (*use shadcn/ui
  before writing a new component*).

**G3 · ask** — *Accessibility target?*
- Options: *WCAG 2.2 AA* · *Best effort* · *Not yet*
- Goes to: `design-guidelines.md` *Accessibility*.

---

## Where each answer lands — quick reference

| File | Filled from |
|---|---|
| `.claude/CLAUDE.md` | A1, C1, C3, D1, D2, E2, E3, F1–F4 |
| `docs/product.md` | A1, B1–B3 |
| `docs/STATUS.md` | A2, open questions |
| `docs/TODO/todo.md` | A2, B2 |
| `scripts/project.config.json` | D3, D4, E1, E2, E2b, E3, E4 |
| `.github/workflows/_verify.yml` | D1, D3 (toolchain) |
| `.github/CODEOWNERS` | C2 |
| `CONTRIBUTING.md` | C2, D2, E1, E3 |
| `docs/design-guidelines.md` | G1–G3 |
| `.claude/rules/<area>.md` | F answers that apply to one area |
| `docs/decisions/ADR-*.md` | C3, D1 choices made between real alternatives |
