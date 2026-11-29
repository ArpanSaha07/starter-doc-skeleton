#!/usr/bin/env node
/**
 * One-time setup for a project created from this starter.
 *
 *   node scripts/init.mjs --name "Acme Billing" --owner "Jane Doe" --github janedoe \
 *     [--integration develop] [--release main] [--workflow full|light]
 *     [--guardrails strict|balanced|relaxed] [--dry-run]
 *
 * What it does, in order:
 *
 *   1. Replaces the placeholders (each NAME wrapped in double curly braces)
 *      in every text file in the repository:
 *        PROJECT_NAME         the product name, as people say it
 *        OWNER                the person who approves specs, flips ADRs, merges
 *        GITHUB_HANDLE        their GitHub login, for CODEOWNERS
 *        INTEGRATION_BRANCH   where feature PRs go (default develop)
 *        RELEASE_BRANCH       what is released (default main)
 *        TODAY                today's date, for the first stamps
 *   2. Sets `workflow` and the `guardrails` preset in scripts/project.config.json
 *      if asked (defaults: full, strict). /setup-project asks about both.
 *   3. Turns the committed git hooks on: git config core.hooksPath .githooks
 *   4. Reports any placeholder it could not fill.
 *
 * Trunk-based (one branch)? Pass the same name to --integration and --release.
 *
 * Safe to re-run: once a placeholder is filled there is nothing left to match.
 * Delete this script after the first run if you like; nothing depends on it.
 */

import { readdirSync, readFileSync, writeFileSync, statSync, chmodSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { REPO, git } from "./lib/project.mjs";

const argv = process.argv.slice(2);
const valueOf = (flag, fallback) => {
  const i = argv.indexOf(flag);
  return i === -1 || !argv[i + 1] || argv[i + 1].startsWith("--") ? fallback : argv[i + 1];
};
const dryRun = argv.includes("--dry-run");

const values = {
  PROJECT_NAME: valueOf("--name"),
  OWNER: valueOf("--owner"),
  GITHUB_HANDLE: valueOf("--github"),
  INTEGRATION_BRANCH: valueOf("--integration", "develop"),
  RELEASE_BRANCH: valueOf("--release", "main"),
  TODAY: new Date().toISOString().slice(0, 10),
};

const missing = ["PROJECT_NAME", "OWNER", "GITHUB_HANDLE"].filter((k) => !values[k]);
if (missing.length) {
  console.error(`missing: ${missing.map((k) => ({ PROJECT_NAME: "--name", OWNER: "--owner", GITHUB_HANDLE: "--github" })[k]).join(", ")}`);
  console.error('usage: node scripts/init.mjs --name "Acme" --owner "Jane Doe" --github janedoe');
  process.exit(1);
}
values.GITHUB_HANDLE = values.GITHUB_HANDLE.replace(/^@/, "");

const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", ".next", "target"]);
const TEXT = /\.(md|mjs|js|json|ya?ml|txt|sh)$|^(CODEOWNERS|commit-msg|pre-commit|pre-push|\.gitignore|\.gitleaksignore)$/;
const SELF = join(REPO, "scripts", "init.mjs");

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      // Build-output names are skipped, except under .claude/ — where `build` is
      // a skill, not output.
      const inClaude = relative(REPO, full).split(sep)[0] === ".claude";
      if (inClaude || !SKIP_DIRS.has(name)) yield* files(full);
    } else if (TEXT.test(name) && full !== SELF) {
      yield full;
    }
  }
}

const PLACEHOLDER = /\{\{([A-Z_]+)\}\}/g;
let changed = 0;
const leftover = [];

for (const file of files(REPO)) {
  const before = readFileSync(file, "utf8");
  const after = before.replace(PLACEHOLDER, (m, key) => values[key] ?? m);
  if (after !== before) {
    changed++;
    if (!dryRun) writeFileSync(file, after);
  }
  for (const m of after.matchAll(PLACEHOLDER)) leftover.push(`${relative(REPO, file).split(sep).join("/")}: ${m[0]}`);
}

const configPath = join(REPO, "scripts", "project.config.json");
// --agent-may-commit is the older spelling of --guardrails balanced.
const workflow = valueOf("--workflow");
const guardrails = valueOf("--guardrails") ?? (argv.includes("--agent-may-commit") ? "balanced" : undefined);
if (workflow && !["full", "light"].includes(workflow)) {
  console.error(`--workflow must be full or light, not ${workflow}`);
  process.exit(1);
}
if (guardrails && !["strict", "balanced", "relaxed"].includes(guardrails)) {
  console.error(`--guardrails must be strict, balanced or relaxed, not ${guardrails}`);
  process.exit(1);
}
if ((workflow || guardrails) && existsSync(configPath) && !dryRun) {
  let text = readFileSync(configPath, "utf8");
  if (workflow) text = text.replace(/"workflow":\s*"[a-z]+"/, `"workflow": "${workflow}"`);
  if (guardrails) text = text.replace(/"guardrails":\s*\{[^}]*\}/, `"guardrails": { "preset": "${guardrails}" }`);
  writeFileSync(configPath, text);
}

let hooks = "skipped (not a git repository yet - run git init, then re-run this)";
if (git(["rev-parse", "--git-dir"]) !== null) {
  if (!dryRun) {
    git(["config", "core.hooksPath", ".githooks"]);
    for (const h of readdirSync(join(REPO, ".githooks"))) chmodSync(join(REPO, ".githooks", h), 0o755);
  }
  hooks = "core.hooksPath = .githooks";
}

console.log(`${dryRun ? "[dry run] " : ""}filled placeholders in ${changed} file(s)`);
console.log(`git hooks: ${hooks}`);
console.log(`workflow: ${workflow ?? "unchanged"} · guardrails: ${guardrails ?? "unchanged"}`);
if (leftover.length) {
  console.log(`\n${leftover.length} placeholder(s) left unfilled:`);
  for (const l of leftover) console.log(`  ${l}`);
}
console.log(`
Next:
  1. Open Claude Code here and run /setup-project. It interviews you about the
     project, its scope and the rules agents should follow, then fills in
     CLAUDE.md, product.md, STATUS.md and the config. By hand instead:
     docs/setup-guide.md
  2. node scripts/verify.mjs --all
  3. Set the GitHub rulesets described in docs/architecture/sdlc-workflow.md.`);
