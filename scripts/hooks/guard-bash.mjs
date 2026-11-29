#!/usr/bin/env node
/**
 * PreToolUse hook on Bash — hold the git hard rules in CLAUDE.md without
 * relying on anybody having read them.
 *
 * WHAT IT DOES
 *
 *   Refuses (exit 2, reason on stderr, shown to the model):
 *     - `--no-verify` on commit or push. A red hook is stop-and-ask; skipping
 *       it also skips the tests the hook runs.
 *     - pushing to the integration or release branch, forced or not —
 *       including a bare `git push` while one of them is checked out. Those
 *       move by reviewed pull request only.
 *     - `git commit` and `git push` entirely, while `agentMayCommit` is false
 *       in scripts/project.config.json: the owner reviews, commits and pushes.
 *
 *   Asks (a permission prompt, whatever the permission mode):
 *     - commands that throw away uncommitted work: `git reset --hard`,
 *       `git clean -f`, `git checkout -- <path>` / `git restore`, `git
 *       branch -D`, `git stash drop|clear`. Usually fine, never undoable.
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

function judge(cmd) {
  for (const { sub, args } of gitCalls(cmd)) {
    const flag = (...names) => args.some((a) => names.includes(a) || names.some((n) => n.startsWith("--") && a.startsWith(`${n}=`)));

    // -n is --no-verify on commit, but --dry-run on push.
    if ((sub === "commit" && flag("--no-verify", "-n")) || (sub === "push" && flag("--no-verify"))) {
      return { block: `--no-verify skips the hooks, and with them the checks. A red hook means stop and ask ${config.owner}.` };
    }
    if (sub === "push") {
      const targets = pushTargets(args);
      // A bare `git push` / `git push origin` pushes the current branch.
      if (targets.length === 0) {
        const current = git(["rev-parse", "--abbrev-ref", "HEAD"]);
        if (current) targets.push(current);
      }
      const hit = targets.find((t) => PROTECTED.has(t));
      if (hit) return { block: `${hit} moves by reviewed pull request only; never push to it directly.` };
    }
    if (!config.agentMayCommit && (sub === "commit" || sub === "push")) {
      return {
        block:
          `git ${sub} is ${config.owner}'s step here (agentMayCommit is false in scripts/project.config.json). ` +
          "Stop at the feature boundary, run /wrap-up and /generate-commit-message, and hand over.",
      };
    }

    const destructive =
      (sub === "reset" && flag("--hard")) ||
      (sub === "clean" && args.some((a) => /^-[a-z]*f/.test(a) || a === "--force")) ||
      (sub === "checkout" && args.includes("--")) ||
      (sub === "restore" && !flag("--staged")) ||
      (sub === "branch" && flag("-D")) ||
      (sub === "stash" && ["drop", "clear"].includes(args[0]));
    if (destructive) return { ask: `git ${sub} ${args.join(" ")} discards work that cannot be recovered. Confirm it is intended.` };
  }
  return {};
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
