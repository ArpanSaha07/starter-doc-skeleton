// node --test scripts/hooks/guard-immutable.test.mjs
//
// Builds a throwaway repository with a fake origin/<release> holding one
// migration, copies the hook and its config in, and checks each refusal.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPTS = fileURLToPath(new URL("..", import.meta.url));
let repo;

const sh = (args) => spawnSync("git", args, { cwd: repo, encoding: "utf8" });

before(() => {
  repo = mkdtempSync(join(tmpdir(), "guard-immutable-"));
  mkdirSync(join(repo, "scripts", "hooks"), { recursive: true });
  cpSync(join(SCRIPTS, "lib"), join(repo, "scripts", "lib"), { recursive: true });
  cpSync(join(SCRIPTS, "hooks", "guard-immutable.mjs"), join(repo, "scripts", "hooks", "guard-immutable.mjs"));
  writeFileSync(
    join(repo, "scripts", "project.config.json"),
    JSON.stringify({
      integrationBranch: "develop",
      releaseBranch: "main",
      immutable: [{ name: "migrations", dir: "db/migrations/", versionPattern: "^V(\\d+)__.+\\.sql$" }],
    }),
  );
  mkdirSync(join(repo, "db", "migrations"), { recursive: true });
  writeFileSync(join(repo, "db", "migrations", "V1__init.sql"), "select 1;\n");
  sh(["init", "-q", "-b", "main"]);
  sh(["-c", "user.email=t@example.invalid", "-c", "user.name=t", "add", "."]);
  sh(["-c", "user.email=t@example.invalid", "-c", "user.name=t", "commit", "-qm", "init"]);
  // Pretend this commit is on the remote.
  sh(["update-ref", "refs/remotes/origin/main", "HEAD"]);
});

after(() => rmSync(repo, { recursive: true, force: true }));

function outcome(file) {
  const res = spawnSync("node", [join(repo, "scripts", "hooks", "guard-immutable.mjs")], {
    input: JSON.stringify({ tool_name: "Edit", tool_input: { file_path: join(repo, file) } }),
    encoding: "utf8",
    env: { ...process.env, ALLOW_IMMUTABLE_EDIT: "" },
  });
  return { code: res.status, err: res.stderr };
}

test("editing a shipped migration is refused", () => {
  const r = outcome("db/migrations/V1__init.sql");
  assert.equal(r.code, 2);
  assert.match(r.err, /already exists on origin\/main/);
});

test("a new file reusing a shipped version is refused, with the next free number", () => {
  const r = outcome("db/migrations/V1__other.sql");
  assert.equal(r.code, 2);
  assert.match(r.err, /next free version is 2/);
});

test("a new version is allowed", () => assert.equal(outcome("db/migrations/V2__add.sql").code, 0));
test("files outside the immutable dirs are allowed", () => assert.equal(outcome("src/app.ts").code, 0));
