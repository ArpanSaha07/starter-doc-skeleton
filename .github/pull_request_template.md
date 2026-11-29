<!--
Title: type(scope): summary, the same rules as a commit subject, because the
squash merge uses it. Example: feat(api): add pagination to the list endpoint
Suggested branch name: <owner>/<type>/<slug>, e.g. jane/feat/list-pagination
/open-pr drafts this whole description for you from your session.
-->

Spec:

## What and why

<!-- Two to four sentences: what a user sees differently, and why. -->

## How I tested

<!-- What you ran and what you saw. Name the tests you added. -->

- [ ] `node scripts/verify.mjs` passes
- [ ] Tried it by hand in the running app

## Screenshots or clip

<!-- UI changes only. Delete this section otherwise. -->

## Checklist

- [ ] Everything in this PR is in the spec; anything extra is listed here
- [ ] Each behaviour in the spec has a test; each bug fix has a regression test
- [ ] `/wrap-up` ran, so STATUS, TODO and docs change in this PR
