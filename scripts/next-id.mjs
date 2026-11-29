#!/usr/bin/env node
/**
 * Print the next free id or filename, so numbers are never guessed.
 *
 *   node scripts/next-id.mjs adr <slug>     # docs/decisions/ADR-007-<slug>.md
 *   node scripts/next-id.mjs bug            # BUG-042
 *   node scripts/next-id.mjs spec <slug>    # docs/specs/2026-01-31-<slug>.md
 *
 * WHY: ids collide when two sessions each read one file and add one. Bug ids
 * are looked up in BOTH bugs.md and fixed_bugs.md, and ADR numbers across the
 * decisions folder on disk and on the shared branches, because a number taken
 * on someone else's branch is still taken.
 */

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { REPO, git, sharedRefs } from "./lib/project.mjs";

const [kind, slugArg] = process.argv.slice(2);
const slug = (slugArg ?? "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const max = (nums) => nums.reduce((a, b) => Math.max(a, b), 0);

if (kind === "bug") {
  const ids = ["bugs.md", "fixed_bugs.md"]
    .map((f) => join(REPO, "docs", "bugs", f))
    .filter(existsSync)
    .flatMap((f) => [...readFileSync(f, "utf8").matchAll(/BUG-(\d{3,})/g)].map((m) => Number(m[1])));
  console.log(`BUG-${String(max(ids) + 1).padStart(3, "0")}`);
} else if (kind === "adr") {
  if (!slug) throw new Error("usage: next-id.mjs adr <slug-stating-the-decision>");
  const dir = "docs/decisions";
  const names = [
    ...(existsSync(join(REPO, dir)) ? readdirSync(join(REPO, dir)) : []),
    ...sharedRefs().flatMap((ref) => (git(["ls-tree", "--name-only", `${ref}:${dir}`]) ?? "").split("\n")),
  ];
  const n = max(names.map((f) => f.match(/^ADR-(\d+)/)).filter(Boolean).map((m) => Number(m[1]))) + 1;
  console.log(`${dir}/ADR-${String(n).padStart(3, "0")}-${slug}.md`);
} else if (kind === "spec") {
  if (!slug) throw new Error("usage: next-id.mjs spec <slug>");
  console.log(`docs/specs/${new Date().toISOString().slice(0, 10)}-${slug}.md`);
} else {
  console.error("usage: node scripts/next-id.mjs adr <slug> | bug | spec <slug>");
  process.exit(1);
}
