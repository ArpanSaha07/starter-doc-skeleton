# Agent instructions

This repository is set up for Claude Code, but nothing in it is Claude-only
knowledge. Any coding agent (or person) should work the same way:

0. **If `setupComplete` is false in `scripts/project.config.json`**, the docs
   are still templates. Tell the user, and follow
   [`setup-project`](.claude/skills/setup-project/SKILL.md) with them before
   other work — never fill the templates in by guessing.
1. **Read [`.claude/CLAUDE.md`](.claude/CLAUDE.md)** — the map, the hard rules and
   the conventions. It is the one file every session starts from.
2. **Orient from [`docs/STATUS.md`](docs/STATUS.md)**, not from the TODO queue.
3. **Before editing code, open the rule in [`.claude/rules/`](.claude/rules/README.md)
   whose `paths:` frontmatter matches it.** Claude Code loads these
   automatically; other agents have to open them by hand.
4. **Follow the workflow in the skills** — they are plain Markdown procedures:
   [`start`](.claude/skills/start/SKILL.md) before code (full workflow) or
   [`build`](.claude/skills/build/SKILL.md) (light workflow — `workflow` in
   `scripts/project.config.json` says which),
   [`wrap-up`](.claude/skills/wrap-up/SKILL.md) after it,
   [`open-pr`](.claude/skills/open-pr/SKILL.md),
   [`log-bug`](.claude/skills/log-bug/SKILL.md),
   [`implementation-docs`](.claude/skills/implementation-docs/SKILL.md) and the
   [commit message](.claude/commands/generate-commit-message.md) procedure.
5. **Run `node scripts/verify.mjs` before you push.** It is what CI runs.
6. **Keep git inside `guardrails`** in `scripts/project.config.json`: it says
   whether you may commit, push, push shared branches, force-push, skip hooks
   or discard work.

The guards in `scripts/hooks/` are wired into Claude Code only. Under another
agent the same rules hold; nothing enforces them but you.
