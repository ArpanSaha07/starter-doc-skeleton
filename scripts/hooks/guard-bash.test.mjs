// node --test scripts/hooks/guard-bash.test.mjs
//
// Each case is a PreToolUse payload piped to the hook; only the outcome is
// read. A guard that stops refusing does not error — the session just
// proceeds — so this test is the only thing that notices a regression.
//
// The hook reads scripts/project.config.json from its own repository, so each
// policy gets a throwaway repository with the hook, the shared lib and a config
// holding that policy. The repository sits on a feature branch, so a bare
// `git push` targets a feature branch, not a protected one.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS = fileURLToPath(new URL("..", import.meta.url));
const made = [];
after(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

function repoWith(guardrails) {
  const dir = mkdtempSync(join(tmpdir(), "guard-bash-"));
  made.push(dir);
  mkdirSync(join(dir, "scripts", "hooks"), { recursive: true });
  cpSync(join(SCRIPTS, "lib"), join(dir, "scripts", "lib"), { recursive: true });
  cpSync(join(SCRIPTS, "hooks", "guard-bash.mjs"), join(dir, "scripts", "hooks", "guard-bash.mjs"));
  const config = { owner: "Jane", integrationBranch: "develop", releaseBranch: "main" };
  if (guardrails !== undefined) config.guardrails = guardrails;
  writeFileSync(join(dir, "scripts", "project.config.json"), JSON.stringify(config));
  spawnSync("git", ["init", "-q", "-b", "jane/feat/x"], { cwd: dir });
  return dir;
}

function outcome(dir, command, env = {}) {
  const res = spawnSync("node", [join(dir, "scripts", "hooks", "guard-bash.mjs")], {
    input: JSON.stringify({ tool_name: "Bash", tool_input: { command } }),
    encoding: "utf8",
    env: { ...process.env, ALLOW_GUARDED_GIT: "", ...env },
  });
  if (res.status === 2) return "block";
  if (res.stdout.includes('"permissionDecision":"ask"')) return "ask";
  return res.status === 0 ? "allow" : `exit ${res.status}`;
}

// [command, strict, balanced, relaxed]
const matrix = [
  ["git status", "allow", "allow", "allow"],
  ["git diff --staged && git log --oneline -5", "allow", "allow", "allow"],
  ["npm test", "allow", "allow", "allow"],
  ["git restore --staged src/a.ts", "allow", "allow", "allow"],
  ["git push --dry-run origin main", "allow", "allow", "allow"],
  ["git commit -m 'feat: x'", "block", "allow", "allow"],
  ["git commit --no-verify -m 'feat: x'", "block", "block", "ask"],
  ["git push", "block", "ask", "allow"],
  ["git -C sub push origin jane/feat/x", "block", "ask", "allow"],
  ["git status && git push origin HEAD:main", "block", "block", "ask"],
  ["git push --force origin develop", "block", "block", "ask"],
  ["git push --force-with-lease origin jane/feat/x", "block", "block", "ask"],
  ["git push origin +main", "block", "block", "ask"],
  ["git reset --hard HEAD~1", "ask", "ask", "allow"],
  ["git clean -fd", "ask", "ask", "allow"],
  ["git checkout -- src/", "ask", "ask", "allow"],
  ["git branch -D old", "ask", "ask", "allow"],
  ["git stash drop", "ask", "ask", "allow"],
];

const presets = ["strict", "balanced", "relaxed"];
presets.forEach((preset, i) => {
  const dir = repoWith({ preset });
  for (const row of matrix) {
    test(`${preset}: ${row[i + 1]} — ${row[0]}`, () => assert.equal(outcome(dir, row[0]), row[i + 1]));
  }
});

test("a per-action override beats the preset", () => {
  const dir = repoWith({ preset: "strict", commit: "allow", push: "ask" });
  assert.equal(outcome(dir, "git commit -m 'feat: x'"), "allow");
  assert.equal(outcome(dir, "git push"), "ask");
  assert.equal(outcome(dir, "git push origin main"), "block");
});

test("no guardrails, an unknown preset or a typo falls back to strict", () => {
  assert.equal(outcome(repoWith(undefined), "git commit -m x"), "block");
  assert.equal(outcome(repoWith({ preset: "lax" }), "git commit -m x"), "block");
  assert.equal(outcome(repoWith({ preset: "relaxed", commit: "alow" }), "git commit -m x"), "block");
});

test("the old agentMayCommit: true still means balanced", () => {
  const dir = repoWith(undefined);
  writeFileSync(join(dir, "scripts", "project.config.json"), JSON.stringify({ agentMayCommit: true }));
  assert.equal(outcome(dir, "git commit -m x"), "allow");
  assert.equal(outcome(dir, "git push origin main"), "block");
});

test("malformed input is allowed, never a crash", () => {
  const dir = repoWith({ preset: "strict" });
  const res = spawnSync("node", [join(dir, "scripts", "hooks", "guard-bash.mjs")], { input: "not json", encoding: "utf8" });
  assert.equal(res.status, 0);
});

test("the bypass is read from the hook's own environment", () => {
  const dir = repoWith({ preset: "strict" });
  assert.equal(outcome(dir, "git commit -m 'feat: x'", { ALLOW_GUARDED_GIT: "1" }), "allow");
  assert.equal(outcome(dir, "ALLOW_GUARDED_GIT=1 git commit -m 'feat: x'"), "block");
});
