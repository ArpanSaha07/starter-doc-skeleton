/**
 * Shared helpers for every script and hook in this starter.
 *
 * Two things only: where the repository is, and what scripts/project.config.json
 * says. Anything else stays in the script that needs it — a helper module that
 * grows into a framework is one more thing a reader has to load before they can
 * understand a forty-line hook.
 */

import { spawnSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
export const CONFIG_PATH = join(REPO, "scripts", "project.config.json");

const DEFAULTS = {
  projectName: "this project",
  owner: "the project owner",
  integrationBranch: "develop",
  releaseBranch: "main",
  workflow: "full",
  guardrails: { preset: "strict" },
  setupComplete: true,
  immutable: [],
  scratchFiles: [".claude/docs/commit-message.md", ".claude/docs/pr-body.md"],
  pr: { sizeLimit: 4000, lockfiles: [] },
  verify: { runEverythingWhen: [".github/workflows/"], components: [] },
};

export const GUARDRAIL_ACTIONS = ["commit", "push", "pushProtected", "forcePush", "noVerify", "destructive"];

export const GUARDRAIL_PRESETS = {
  strict: { commit: "deny", push: "deny", pushProtected: "deny", forcePush: "deny", noVerify: "deny", destructive: "ask" },
  balanced: { commit: "allow", push: "ask", pushProtected: "deny", forcePush: "deny", noVerify: "deny", destructive: "ask" },
  relaxed: { commit: "allow", push: "allow", pushProtected: "ask", forcePush: "ask", noVerify: "ask", destructive: "allow" },
};

const DECISIONS = new Set(["deny", "ask", "allow"]);

/**
 * The effective policy: the preset, then any per-action override. An unknown
 * preset or value falls back to strict for that action — a typo must never
 * loosen a guard. The pre-guardrails `agentMayCommit: true` maps to balanced.
 */
export function guardrailPolicy(raw = {}) {
  const g = raw.guardrails ?? (raw.agentMayCommit === true ? { preset: "balanced" } : {});
  const base = GUARDRAIL_PRESETS[g.preset] ?? GUARDRAIL_PRESETS.strict;
  const policy = {};
  for (const action of GUARDRAIL_ACTIONS) {
    const value = g[action] ?? base[action];
    policy[action] = DECISIONS.has(value) ? value : GUARDRAIL_PRESETS.strict[action];
  }
  return { preset: GUARDRAIL_PRESETS[g.preset] ? g.preset : "strict", ...policy };
}

/** An unfilled double-brace placeholder falls back to the default rather than leaking into output. */
const filled = (value, fallback) =>
  typeof value === "string" && /^\{\{.*\}\}$/.test(value) ? fallback : value ?? fallback;

/** Never throws: a hook that crashes on a missing config must not block a session. */
export function loadConfig() {
  let raw = {};
  try {
    if (existsSync(CONFIG_PATH)) raw = JSON.parse(readFileSync(CONFIG_PATH, "utf8"));
  } catch {
    raw = {};
  }
  return {
    ...DEFAULTS,
    ...raw,
    projectName: filled(raw.projectName, DEFAULTS.projectName),
    owner: filled(raw.owner, DEFAULTS.owner),
    integrationBranch: filled(raw.integrationBranch, DEFAULTS.integrationBranch),
    releaseBranch: filled(raw.releaseBranch, DEFAULTS.releaseBranch),
    workflow: raw.workflow === "light" ? "light" : "full",
    guardrails: guardrailPolicy(raw),
    pr: { ...DEFAULTS.pr, ...(raw.pr ?? {}) },
    verify: { ...DEFAULTS.verify, ...(raw.verify ?? {}) },
  };
}

/** The branches a shared file can already be on, as remote refs. */
export function sharedRefs(config = loadConfig()) {
  return [...new Set([config.integrationBranch, config.releaseBranch])].map((b) => `origin/${b}`);
}

/** stdout of a git command, trimmed, or null on any failure. */
export function git(args, cwd = REPO) {
  const res = spawnSync("git", args, { cwd, encoding: "utf8" });
  return res.status === 0 ? res.stdout.trim() : null;
}
