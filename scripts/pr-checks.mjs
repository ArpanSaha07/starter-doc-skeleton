#!/usr/bin/env node
/**
 * PR checks for pull requests into the integration branch: title, template, size.
 *
 * WARNINGS ONLY. Every finding is printed as a GitHub `::warning::` annotation
 * and the script exits 0. These guide, they do not gate: a blocked PR waits on
 * the reviewer anyway, and a warning teaches without stalling. A crash still
 * exits non-zero, because a broken checker should be fixed rather than quietly
 * report nothing.
 *
 * Run by .github/workflows/pr-checks.yml. Locally:
 *
 *   PR_TITLE='feat(api): add pagination' PR_BODY="$(cat body.md)" \
 *     node scripts/pr-checks.mjs files.jsonl
 *
 * files.jsonl holds one {"filename","additions","deletions"} object per line,
 * as `gh api --paginate repos/O/R/pulls/N/files --jq '.[] | {...}'` prints it.
 *
 * THE TEMPLATE IS READ, NOT COPIED
 *
 * An unfilled *How I tested* section still holds the template's own unticked
 * boxes. Those lines are read from .github/pull_request_template.md at run time
 * rather than hard-coded here, so editing the template cannot silently make
 * every untouched PR look filled in.
 */

import { readFileSync, appendFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { REPO, loadConfig } from "./lib/project.mjs";

const config = loadConfig();

// The same pattern as .githooks/commit-msg. A squash merge uses the PR title as
// the commit subject, and the hook never sees that commit, so this is the only
// place it is checked.
export const TITLE_PATTERN =
  /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\([a-z0-9._/-]+\))?!?: [a-z0-9`].*[^.]$/;
export const TITLE_MAX = 72;
export const SIZE_LIMIT = config.pr.sizeLimit ?? 4000;

// One dependency bump can rewrite thousands of lockfile lines.
const LOCKFILES = new Set(config.pr.lockfiles ?? []);
export const isLockfile = (path) => LOCKFILES.has(path.split("/").pop());

const TEMPLATE_PATH = join(REPO, ".github", "pull_request_template.md");

export function checkTitle(title) {
  const t = (title ?? "").trim();
  if (t.length > TITLE_MAX) return [`PR title is ${t.length} characters; the limit is ${TITLE_MAX}.`];
  if (!TITLE_PATTERN.test(t)) {
    return [
      "PR title is not semantic. Use type(scope): summary, lowercase, no full stop, " +
        "for example feat(api): add pagination to the list endpoint. The squash commit takes this title.",
    ];
  }
  return [];
}

function stripComments(text) {
  return (text ?? "").replace(/<!--[\s\S]*?-->/g, "");
}

/** Text of a `## Heading` section, without HTML comments. Empty string if absent. */
export function section(body, heading) {
  const lines = stripComments(body).split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim().toLowerCase() === `## ${heading}`.toLowerCase());
  if (start === -1) return "";
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => /^##\s/.test(l));
  return (end === -1 ? rest : rest.slice(0, end)).join("\n").trim();
}

const nonEmptyLines = (text) =>
  text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

/** The lines the template ships under How I tested — an untouched section holds only these. */
export function templateTestedLines(template) {
  return new Set(nonEmptyLines(section(template, "How I tested")).map((l) => l.toLowerCase()));
}

export function checkTemplate(
  body,
  template = existsSync(TEMPLATE_PATH) ? readFileSync(TEMPLATE_PATH, "utf8") : "",
  workflow = config.workflow,
) {
  const warnings = [];
  const b = body ?? "";

  const specLine = stripComments(b)
    .split(/\r?\n/)
    .find((l) => /^\s*spec:/i.test(l));
  const spec = specLine ? specLine.replace(/^\s*spec:/i, "").trim() : "";
  // The light workflow has no spec files: the plan lives in What and why.
  if (!spec && workflow !== "light") {
    warnings.push("No spec linked. Fill the Spec: line with the approved spec in docs/specs/, or n/a for a one-line fix.");
  }

  if (!section(b, "What and why")) warnings.push("The What and why section is empty.");

  const shipped = templateTestedLines(template);
  const real = nonEmptyLines(section(b, "How I tested")).filter((l) => !shipped.has(l.toLowerCase()));
  if (real.length === 0) {
    warnings.push("The How I tested section is not filled in. Tick what you ran and say what you saw.");
  }
  return warnings;
}

export function countLines(files) {
  return files.filter((f) => !isLockfile(f.filename)).reduce((n, f) => n + (f.additions ?? 0) + (f.deletions ?? 0), 0);
}

export function checkSize(files) {
  const total = countLines(files);
  if (total > SIZE_LIMIT) {
    return [
      `This PR changes ${total} lines (lockfiles excluded); the guideline is ${SIZE_LIMIT}. ` +
        "Consider splitting it along its layers: schema and backend, then the API contract, then the UI.",
    ];
  }
  return [];
}

export function parseFiles(jsonl) {
  return jsonl
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l));
}

function main() {
  const filesPath = process.argv[2];
  const files = filesPath ? parseFiles(readFileSync(filesPath, "utf8")) : [];

  const results = [
    ["Title", checkTitle(process.env.PR_TITLE)],
    ["Template", checkTemplate(process.env.PR_BODY)],
    ["Size", checkSize(files)],
  ];

  const summary = ["## PR checks (warnings only, never block)", ""];
  for (const [name, warnings] of results) {
    for (const w of warnings) console.log(`::warning title=PR ${name.toLowerCase()}::${w}`);
    summary.push(`- **${name}:** ${warnings.length ? warnings.join(" ") : "ok"}`);
  }
  summary.push("", `${countLines(files)} changed lines, lockfiles excluded.`);
  console.log(summary.join("\n"));

  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary.join("\n") + "\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
