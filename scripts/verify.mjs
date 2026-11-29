#!/usr/bin/env node
/**
 * Run the checks CI runs, locally, before the push.
 *
 * WHY THIS EXISTS
 *
 * The cheapest place to catch a red build is the terminal it was made in. The
 * pre-push hook runs this, and CI runs this same script (.github/workflows/
 * _verify.yml), so local and CI cannot drift apart: there is one list of
 * checks, in scripts/project.config.json, and two places that execute it.
 *
 * Two lessons are built in:
 *
 *   1. Every step runs even when an earlier one failed, so one run reports
 *      every problem instead of one problem per run.
 *   2. A step that could not be LAUNCHED (missing toolchain) is reported
 *      differently from a step that failed its check. They need different
 *      responses, and conflating them sends people chasing the wrong fix.
 *
 * WHICH COMPONENTS RUN
 *
 * A component runs when a changed file (vs --base, default origin/<release>)
 * starts with one of its `paths`. A change under any `runEverythingWhen` path
 * runs everything — the pipeline cannot be trusted to scope itself — and an
 * unknown base fails OPEN: run everything rather than silently skip.
 *
 * WHY NODE AND NOT A SHELL SCRIPT
 *
 * One Node script behaves identically from bash, zsh, PowerShell and cmd.
 * Windows needs `npm.cmd` and a shell for .cmd wrappers; that is handled once
 * here rather than in every caller.
 *
 * USAGE
 *
 *   node scripts/verify.mjs                    # components changed vs origin/<release>
 *   node scripts/verify.mjs --all              # every component
 *   node scripts/verify.mjs --only app,docs    # named components
 *   node scripts/verify.mjs --full             # also each component's fullSteps
 *   node scripts/verify.mjs --base <ref>       # detect changes against <ref>
 *   node scripts/verify.mjs --list             # print the components and exit
 */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { REPO, git, loadConfig } from "./lib/project.mjs";

const config = loadConfig();
const WIN = process.platform === "win32";
const ZERO_SHA = "0".repeat(40);

const argv = process.argv.slice(2);
const has = (flag) => argv.includes(flag);
const valueOf = (flag) => {
  const i = argv.indexOf(flag);
  return i === -1 ? undefined : argv[i + 1];
};
const full = has("--full");
const components = config.verify.components ?? [];

if (has("--list")) {
  for (const c of components) {
    console.log(`${c.name}: ${c.paths.join(", ")}`);
    for (const s of [...(c.steps ?? []), ...(c.fullSteps ?? []).map((x) => ({ ...x, name: `${x.name} (--full)` }))]) {
      console.log(`  - ${s.name}: ${s.cmd} ${(s.args ?? []).join(" ")}`);
    }
  }
  process.exit(0);
}

function changedFiles(base) {
  if (!base || base === ZERO_SHA) return null;
  if (!git(["rev-parse", "--verify", base])) return null;
  const out = git(["diff", "--name-only", `${base}...HEAD`]);
  if (out === null) return null;
  // Uncommitted and untracked work counts too: this runs before a commit as often as before a push.
  const local = [git(["diff", "--name-only", "HEAD"]), git(["ls-files", "--others", "--exclude-standard"])]
    .filter(Boolean)
    .join("\n");
  return [...new Set(`${out}\n${local}`.split("\n").filter(Boolean))];
}

function select() {
  if (has("--all")) return { picked: components, why: "--all" };
  const only = valueOf("--only");
  if (only) {
    const names = only.split(",");
    const unknown = names.filter((n) => !components.some((c) => c.name === n));
    if (unknown.length) {
      console.error(`unknown component(s): ${unknown.join(", ")}. Known: ${components.map((c) => c.name).join(", ")}`);
      process.exit(1);
    }
    return { picked: components.filter((c) => names.includes(c.name)), why: `--only ${only}` };
  }
  const base = valueOf("--base") ?? `origin/${config.releaseBranch}`;
  const files = changedFiles(base);
  if (files === null) return { picked: components, why: `no usable base (${base}); running everything` };
  const everything = config.verify.runEverythingWhen ?? [];
  if (files.some((f) => everything.some((p) => f.startsWith(p)))) {
    return { picked: components, why: "pipeline or config changed; running everything" };
  }
  return {
    picked: components.filter((c) => files.some((f) => c.paths.some((p) => f.startsWith(p)))),
    why: `${files.length} file(s) changed vs ${base}`,
  };
}

const results = [];
const quote = (t) => (/[\s&|<>^]/.test(t) ? `"${t}"` : t);

function run(component, step) {
  const name = `${component.name} / ${step.name}`;
  if (step.requires && !existsSync(join(REPO, step.requires))) {
    results.push({ name, ok: true, seconds: "0.0", note: `skipped: no ${step.requires} yet` });
    return;
  }
  process.stdout.write(`\n── ${name} ${"─".repeat(Math.max(0, 60 - name.length))}\n`);
  const started = Date.now();
  const cwd = join(REPO, step.cwd ?? component.cwd ?? ".");
  const cmd = WIN && step.cmd === "npm" ? "npm.cmd" : step.cmd;
  const args = step.args ?? [];
  const opts = { cwd, stdio: "inherit", env: { ...process.env, ...(step.env ?? {}) } };
  // Windows: .cmd wrappers need a shell, and an args array with shell:true is
  // concatenated unescaped, so pass one pre-quoted string instead.
  const res = WIN ? spawnSync([cmd, ...args].map(quote).join(" "), { ...opts, shell: true }) : spawnSync(cmd, args, opts);
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  if (res.error) {
    console.error(`\n  could not run ${name}: ${res.error.message}`);
    results.push({ name, ok: false, seconds, note: `could not run: ${res.error.code ?? ""}` });
    return;
  }
  results.push({ name, ok: res.status === 0, seconds });
}

const { picked, why } = select();
console.log(`${config.projectName} — local CI parity`);
console.log(`  components: ${why}`);
console.log(`  running:    ${picked.map((c) => c.name).join(" + ") || "nothing"}${full ? " (full)" : ""}`);

if (picked.length === 0) {
  console.log("\nNothing to verify.");
  process.exit(0);
}

for (const c of picked) {
  for (const s of c.steps ?? []) run(c, s);
  if (full) for (const s of c.fullSteps ?? []) run(c, s);
}

console.log(`\n${"═".repeat(64)}\nSummary\n`);
const width = Math.max(12, ...results.map((r) => r.name.length + 2));
for (const r of results) {
  console.log(`  ${r.name.padEnd(width, ".")} ${(r.ok ? "pass" : "FAIL").padEnd(5)} ${r.seconds.padStart(6)}s${r.note ? `  ${r.note}` : ""}`);
}

const failed = results.filter((r) => !r.ok);
if (failed.length > 0) {
  console.log(`\n${failed.length} step(s) failed: ${failed.map((r) => r.name).join(", ")}`);
  console.log("This is what CI would have reported.\n");
  process.exit(1);
}
console.log("\nAll checks passed - this is what CI will run.\n");
