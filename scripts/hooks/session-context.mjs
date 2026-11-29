#!/usr/bin/env node
/**
 * SessionStart hook — print where the project is, before anything is asked.
 *
 * WHY THIS EXISTS
 *
 * Every unit of work starts in a fresh session, and the expensive part of that
 * is not the code: it is the reading that establishes what already exists,
 * what is broken, and which traps are armed. So the answer arrives unasked.
 * docs/STATUS.md is the one file that says where the project stands, and this
 * prints it with the branch, the last commits and the working tree around it.
 *
 * WHY IT REPORTS ITS OWN STALENESS
 *
 * STATUS.md is written by hand at the end of a unit of work (/wrap-up), so it
 * is only ever as current as the last wrap-up. A digest that is silently three
 * weeks old is worse than none — it is read with the confidence of something
 * current. Its `Code as of:` stamp is the same key check-docs.mjs uses; if HEAD
 * has moved past it, the drift is stated in the same breath as the content.
 *
 * On a shallow clone (CI, the @claude GitHub Action) the stamped commit may not
 * be in the history, so the count comes back empty. That is not evidence of
 * drift, so nothing is claimed.
 *
 * IT NEVER FAILS
 *
 * A hook that blocks a session over its own bug is a worse trade than a session
 * with no orientation. Every git call degrades to null, the body is wrapped,
 * and the exit code is always 0.
 */

import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { REPO, git, loadConfig } from "../lib/project.mjs";

const STATUS_PATH = join(REPO, "docs", "STATUS.md");
const LOG_COUNT = 8;
const TREE_LINES = 10;

function fenced(title, body) {
  return ["", `## ${title}`, "", "```", body, "```"];
}

function build() {
  const out = [];
  const branch = git(["rev-parse", "--abbrev-ref", "HEAD"]);
  const head = git(["rev-parse", "--short", "HEAD"]);

  out.push("## Session context");
  out.push("");
  out.push(
    `Branch \`${branch ?? "unknown"}\` at \`${head ?? "unknown"}\`. ` +
      "Rules in `.claude/rules/` load by themselves when you read a file they " +
      "match, so the traps for an area arrive with its code — do not go " +
      "looking for them up front.",
  );

  // Until /setup-project has run, the docs are templates. Saying so first stops
  // a session from treating empty placeholders as facts, or filling them in by
  // guessing.
  if (loadConfig().setupComplete === false) {
    out.push(
      "",
      "**This project has not been personalised yet** (`setupComplete` is false in " +
        "`scripts/project.config.json`). Before other work, tell the user and offer " +
        "to run `/setup-project`: it interviews them about the project, its scope and " +
        "the rules they want agents to follow, then fills in CLAUDE.md and the docs. " +
        "Guide for people: `docs/setup-guide.md`.",
    );
  }

  if (!existsSync(STATUS_PATH)) {
    out.push("", "`docs/STATUS.md` is missing. Orient from `.claude/CLAUDE.md` and the log below.");
  } else {
    const text = readFileSync(STATUS_PATH, "utf8");
    const stamp = text.match(/^\*\*Code as of:\*\*\s*`?([0-9a-f]{7,40})`?/m);
    if (stamp) {
      const behind = git(["rev-list", "--count", `${stamp[1]}..HEAD`]);
      if (behind && Number(behind) > 0) {
        out.push(
          "",
          `**STATUS.md was written ${behind} commit(s) ago.** Treat *Now* and ` +
            "*Recently shipped* below as possibly stale; `/wrap-up` refreshes them.",
        );
      }
    }
    out.push("", text.trim());
  }

  const log = git(["log", "--oneline", `-${LOG_COUNT}`]);
  if (log) out.push(...fenced("Last commits", log));

  const tree = git(["status", "--short"]);
  if (tree) {
    const lines = tree.split("\n");
    const extra = lines.length > TREE_LINES ? `\n... and ${lines.length - TREE_LINES} more` : "";
    out.push(...fenced("Uncommitted in the working tree", lines.slice(0, TREE_LINES).join("\n") + extra));
  }

  return out.join("\n");
}

try {
  console.log(build());
} catch (err) {
  console.log(`## Session context\n\nOrientation hook failed (${err.message}). Read \`docs/STATUS.md\`.`);
}
process.exit(0);
