// node --test scripts/hooks/guard-bash.test.mjs
//
// Each case is a PreToolUse payload piped to the hook; only the outcome is
// read. A hook that stops refusing does not error — the session just proceeds
// — so this test is the only thing that notices a regression.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HOOK = fileURLToPath(new URL("./guard-bash.mjs", import.meta.url));

function outcome(command, env = {}) {
  const res = spawnSync("node", [HOOK], {
    input: JSON.stringify({ tool_name: "Bash", tool_input: { command } }),
    encoding: "utf8",
    env: { ...process.env, ALLOW_GUARDED_GIT: "", ...env },
  });
  if (res.status === 2) return "block";
  if (res.stdout.includes('"permissionDecision":"ask"')) return "ask";
  return res.status === 0 ? "allow" : `exit ${res.status}`;
}

const cases = [
  ["allow", "git status"],
  ["allow", "git diff --staged && git log --oneline -5"],
  ["allow", "npm test"],
  ["allow", "git restore --staged src/a.ts"],
  ["block", "git commit -m 'feat: x'"],
  ["block", "git commit --no-verify -m 'feat: x'"],
  ["block", "git -C sub push origin feature/x"],
  ["block", "git status && git push origin HEAD:main"],
  ["block", "git push --force origin develop"],
  ["block", "git push origin +main"],
  ["ask", "git reset --hard HEAD~1"],
  ["ask", "git clean -fd"],
  ["ask", "git checkout -- src/"],
  ["ask", "git branch -D old"],
  ["ask", "git stash drop"],
];

for (const [want, command] of cases) {
  test(`${want}: ${command}`, () => assert.equal(outcome(command), want));
}

test("malformed input is allowed, never a crash", () => {
  const res = spawnSync("node", [HOOK], { input: "not json", encoding: "utf8" });
  assert.equal(res.status, 0);
});

test("the bypass is read from the hook's own environment", () => {
  assert.equal(outcome("git commit -m 'feat: x'", { ALLOW_GUARDED_GIT: "1" }), "allow");
  assert.equal(outcome("ALLOW_GUARDED_GIT=1 git commit -m 'feat: x'"), "block");
});
