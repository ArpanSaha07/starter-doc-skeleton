#!/usr/bin/env node
/**
 * PreToolUse hook on Bash — hold the git hard rules in CLAUDE.md without
 * relying on anybody having read them.
 *
 * WHAT IT DOES
 *
 * Each git command is sorted into the actions below, and each action is
 * looked up in `guardrails` in scripts/project.config.json — a preset
 * (strict, balanced, relaxed) plus any per-action override:
 *
 *     commit         git commit
 *     push           git push to a feature branch
 *     pushProtected  git push to the integration or release branch, including
 *                    a bare `git push` while one of them is checked out
 *     forcePush      --force, --force-with-lease, a +refspec
 *     noVerify       --no-verify on commit or push — skips the hooks, and the
 *                    tests the pre-push hook runs
 *     destructive    reset --hard, clean -f, checkout -- <path>, restore,
 *                    branch -D, stash drop|clear
 *
 * `deny` refuses the call (exit 2, reason on stderr, shown to the model).
 * `ask` shows a permission prompt, whatever the permission mode. `allow` lets
 * it through. Across one command, deny beats ask beats allow. The presets and
 * the strict fallback for a typo live in scripts/lib/project.mjs.
 *
 * HOW IT READS A COMMAND
 *
 * The command is split on `&&`, `||`, `;`, `|` and newlines, and each segment
 * is matched as `[VAR=x ...] git [-C dir | --opt ...] <subcommand> ...`. It is
 * a guard rail, not a sandbox: `sh -c "git push"` or an alias walks past it.
 * The point is to stop the ordinary mistake, which is always written plainly.
 *
 * BYPASS
 *
 * ALLOW_GUARDED_GIT=1 in the environment Claude Code was STARTED with. Setting
 * it inline (`ALLOW_GUARDED_GIT=1 git push`) does nothing, on purpose: the
 * hook reads its own environment, which the model cannot change.
 *
 * A hook that cannot read its input allows the call: it must never be the
 * reason a session cannot run.
 */

import { readFileSync } from "node:fs";
import { git, loadConfig } from "../lib/project.mjs";

const allow = () => process.exit(0);
if (process.env.ALLOW_GUARDED_GIT === "1") allow();

let payload;
try {
  payload = JSON.parse(readFileSync(0, "utf8"));
} catch {
  allow();
}
const command = payload?.tool_input?.command;
if (typeof command !== "string" || !command.includes("git")) allow();

const config = loadConfig();
const PROTECTED = new Set([config.integrationBranch, config.releaseBranch]);
const policy = config.guardrails;

const GIT = /^\s*(?:[A-Za-z_][A-Za-z0-9_]*=\S*\s+)*git\s+((?:(?:-C|-c)\s+\S+\s+|--[a-z-]+(?:=\S+)?\s+)*)([a-z][a-z-]*)\b(.*)$/s;

/** Every git invocation in the command, as { sub, args: string[] }. */
function gitCalls(cmd) {
  return cmd
    .split(/&&|\|\||;|\||\n/)
    .map((seg) => seg.match(GIT))
    .filter(Boolean)
    .map((m) => ({ sub: m[2], args: m[3].trim().split(/\s+/).filter(Boolean) }));
}

function pushTargets(args) {
  // git push [opts] [remote] [refspec...] — the destination is after the last ':' of a refspec.
  const positional = args.filter((a) => !a.startsWith("-"));
  return positional.slice(1).map((r) => r.replace(/^\+/, "").split(":").pop().replace(/^refs\/heads\//, ""));
}

const REASON = {
  noVerify: () => `--no-verify skips the git hooks, and with them the checks. A red hook means stop and ask ${config.owner}.`,
  pushProtected: (branch) => `${branch} is a shared branch that normally moves by reviewed pull request only.`,
  forcePush: () => "A force-push rewrites history someone else may already have pulled.",
  push: (branch) => `git push sends ${branch || "this branch"} to the remote, where others see it.`,
  commit: () => "git commit records the change under the owner's name.",
  destructive: (what) => `${what} discards work that cannot be recovered.`,
};

const HANDOVER =
  "Stop at the feature boundary, run /wrap-up and /generate-commit-message, and hand over.";

/** Every guarded action in one git call, as [action, detail] pairs. */
function actionsOf(sub, args) {
  const flag = (...names) =>
    args.some((a) => names.includes(a) || names.some((n) => n.startsWith("--") && a.startsWith(`${n}=`)));
  const found = [];

  // -n is --no-verify on commit, but --dry-run on push.
  if ((sub === "commit" && flag("--no-verify", "-n")) || (sub === "push" && flag("--no-verify"))) {
    found.push(["noVerify"]);
  }
  if (sub === "commit") found.push(["commit"]);
  if (sub === "push" && !flag("--dry-run", "-n")) {
    const targets = pushTargets(args);
    // A bare `git push` / `git push origin` pushes the current branch.
    if (targets.length === 0) {
      const current = git(["rev-parse", "--abbrev-ref", "HEAD"]);
      if (current) targets.push(current);
    }
    if (flag("--force", "-f", "--force-with-lease", "--force-if-includes") || args.some((a) => /^\+/.test(a))) {
      found.push(["forcePush"]);
    }
    const shared = targets.find((t) => PROTECTED.has(t));
    found.push(shared ? ["pushProtected", shared] : ["push", targets.join(", ")]);
  }

  const destructive =
    (sub === "reset" && flag("--hard")) ||
    (sub === "clean" && args.some((a) => /^-[a-z]*f/.test(a) || a === "--force")) ||
    (sub === "checkout" && args.includes("--")) ||
    (sub === "restore" && !flag("--staged")) ||
    (sub === "branch" && flag("-D")) ||
    (sub === "stash" && ["drop", "clear"].includes(args[0]));
  if (destructive) found.push(["destructive", `git ${sub} ${args.join(" ")}`.trim()]);

  return found;
}

/** deny beats ask beats allow, across every git call in the command. */
function judge(cmd) {
  const asks = [];
  for (const { sub, args } of gitCalls(cmd)) {
    for (const [action, detail] of actionsOf(sub, args)) {
      const decision = policy[action];
      const reason = REASON[action](detail);
      if (decision === "deny") {
        const tail = action === "commit" || action === "push" ? ` ${HANDOVER}` : "";
        return {
          block: `${reason} The ${policy.preset} guardrails deny \`${action}\` (scripts/project.config.json).${tail}`,
        };
      }
      if (decision === "ask") asks.push(reason);
    }
  }
  return asks.length ? { ask: `${asks.join(" ")} Confirm it is intended.` } : {};
}

const verdict = judge(command);
if (verdict.block) {
  console.error(`Refused: ${verdict.block}\n(ALLOW_GUARDED_GIT=1 in the environment Claude Code was started with bypasses this hook.)`);
  process.exit(2);
}
if (verdict.ask) {
  console.log(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: verdict.ask },
    }),
  );
}
allow();
