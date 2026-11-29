#!/usr/bin/env node
/**
 * PreToolUse hook — refuse to edit a file that became immutable when it shipped.
 *
 * WHY THIS EXISTS
 *
 * Some files must never change once they reach a shared branch. The classic
 * case is a database migration: every environment that pulled it has run it
 * and recorded its checksum, so editing the file afterwards makes the
 * migration tool refuse to start. The remedy is always a new file that
 * supersedes the old one, never an edit.
 *
 * A rule in .claude/rules/ says so when the file is read. This hook is the
 * layer that does not depend on anybody having read anything.
 *
 * WHAT IT CHECKS — per entry in `immutable` in scripts/project.config.json
 *
 *   1. The exact path already exists on origin/<integration> or
 *      origin/<release>. It has shipped: supersede it, never edit it.
 *
 *   2. With a `versionPattern`: the version number is already held on one of
 *      those refs by a DIFFERENT file. Two files with different names merge
 *      without a git conflict, so the duplicate surfaces only when both sit in
 *      one tree — late, after the work is written and probably reviewed. The
 *      remedy there is to renumber, not to supersede.
 *
 * Neither check looks at the local branch: a file written ten minutes ago and
 * not yet pushed is still yours to edit. Both are only as current as the last
 * `git fetch`.
 *
 * KNOWN GAP
 *
 * Only Edit, Write and MultiEdit are covered. `sed -i` through Bash walks past
 * this. Accepted rather than solved: matching every shell command that might
 * write a file is a bigger surface than the problem.
 *
 * BYPASS:  ALLOW_IMMUTABLE_EDIT=1
 *
 * Exit 2 blocks the tool call and shows stderr to the model; every other path
 * exits 0, because a hook that cannot read its own input must not stop the
 * session.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { REPO, git, loadConfig, sharedRefs } from "../lib/project.mjs";

const allow = () => process.exit(0);
if (process.env.ALLOW_IMMUTABLE_EDIT === "1") allow();

let payload;
try {
  payload = JSON.parse(readFileSync(0, "utf8"));
} catch {
  allow();
}

const filePath = payload?.tool_input?.file_path;
if (typeof filePath !== "string" || filePath.length === 0) allow();

const config = loadConfig();
const rel = relative(REPO, resolve(REPO, filePath)).split(sep).join("/");
const entry = (config.immutable ?? []).find((e) => rel.startsWith(e.dir.endsWith("/") ? e.dir : `${e.dir}/`));
if (!entry) allow();

const dir = entry.dir.replace(/\/$/, "");
const name = rel.slice(dir.length + 1);
if (name.includes("/")) allow(); // only direct children are versioned files

const pattern = entry.versionPattern ? new RegExp(entry.versionPattern) : null;
// Compare the number, never the string: V06 and V6 are the same version.
const versionOf = (file) => {
  const m = pattern ? file.match(pattern) : null;
  return m ? Number(m[1]) : null;
};

const shared = new Map();
for (const ref of sharedRefs(config)) {
  const listing = git(["ls-tree", "--name-only", `${ref}:${dir}`]);
  if (listing) shared.set(ref, listing.split("\n").filter(Boolean));
}

const shipped = [...shared].filter(([, files]) => files.includes(name)).map(([ref]) => ref);

const version = versionOf(name);
const clashes = [];
if (version !== null) {
  for (const [ref, files] of shared) {
    for (const file of files) if (file !== name && versionOf(file) === version) clashes.push({ ref, file });
  }
}

if (shipped.length === 0 && clashes.length === 0) allow();

// The suggestion has to clear every ref as well as this tree.
let next = "<next version>";
if (pattern) {
  try {
    const taken = [readdirSync(join(REPO, dir)), ...shared.values()].flat().map(versionOf).filter((n) => n !== null);
    if (taken.length > 0) next = String(Math.max(...taken) + 1);
  } catch {
    // The refusal is the point; the suggestion is a bonus.
  }
}

const lines = [];
if (shipped.length > 0) {
  lines.push(
    `Refused: ${rel} already exists on ${shipped.join(" and ")}.`,
    "",
    `Shipped ${entry.name} are immutable: other environments have already used this file.`,
    entry.remedy ?? "Supersede it with a new file instead of editing this one.",
  );
  if (pattern) lines.push(`The next free version is ${next}.`);
} else {
  lines.push(
    `Refused: version ${version} is already taken by ${clashes.map((c) => `${c.file} on ${c.ref}`).join(", ")}.`,
    "",
    "Different filenames merge without a git conflict, and the duplicate version",
    "then fails wherever both files land. Renumber this file, keeping its intent.",
    `The next free version is ${next}.`,
  );
}
lines.push(
  "",
  "These refs are only as current as your last fetch. If this file is genuinely",
  `local-only, ask ${config.owner} before overriding - ALLOW_IMMUTABLE_EDIT=1 bypasses this hook.`,
);
console.error(lines.join("\n"));
process.exit(2);
