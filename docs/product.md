# {{PROJECT_NAME}} — product scope

**Code as of:** never · not yet checked against the code.

What the product is meant to be, area by area, and how much of each exists. The
overview is in [`CLAUDE.md`](../.claude/CLAUDE.md); *what is next* is in
[`STATUS.md`](STATUS.md); *why the code is shaped this way* is in
[`architecture/`](README.md). This file answers only **is this feature a thing
we have, a thing we decided to build, or neither** — the question that
otherwise gets answered by guessing.

**Shipped** means it works end to end against the running app. **Planned**
means it is in [`todo.md`](TODO/todo.md) with a priority; nothing here is a
promise. An **idea** is neither: raised, not decided, and listed under
[Ideas — not decided](#ideas--not-decided) at the end.

Changes here are {{OWNER}}'s call (CODEOWNERS requests the review).

---

## Users and roles

<!-- Who uses the product and what each role may do. Where is a role stored
(token, table)? Link the architecture doc that enforces it. -->

## <Area one>

**Shipped.** <!-- What a user can do today, end to end. Link the doc. -->

**Planned.** <!-- What is decided and queued, with a link to its todo.md item. -->

<!-- Example of the shape:

## Notifications

**Shipped.** Email on sign-up and password reset —
[`email.md`](architecture/email.md).

**Planned.** A weekly digest (P2,
[todo.md › Notifications](TODO/todo.md#notifications)). Push notifications were
dropped deliberately ([ADR-004](decisions/ADR-004-no-push-notifications.md)).
-->

## <Area two>

**Shipped.**

**Planned.**

---

## Ideas — not decided

Raised, not decided. Moving one up into an area above is a product decision for
{{OWNER}}.

- <!-- idea — who raised it, when -->
