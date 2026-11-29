// node --test scripts/pr-checks.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkTitle, checkTemplate, checkSize, countLines, parseFiles, SIZE_LIMIT } from "./pr-checks.mjs";

const template = readFileSync(new URL("../.github/pull_request_template.md", import.meta.url), "utf8");
const firstBox = template.match(/^- \[ \] .*$/m)[0];

test("a semantic title passes", () => {
  assert.deepEqual(checkTitle("feat(api): add pagination to the list endpoint"), []);
  assert.deepEqual(checkTitle("fix: return results for empty queries"), []);
});

test("a non-semantic, capitalised, full-stopped or long title warns", () => {
  assert.equal(checkTitle("Fixed stuff").length, 1);
  assert.equal(checkTitle("feat(api): Add pagination").length, 1);
  assert.equal(checkTitle("feat(api): add pagination.").length, 1);
  assert.equal(checkTitle("feat: " + "a".repeat(80)).length, 1);
  assert.equal(checkTitle("").length, 1);
});

test("the untouched template warns on spec, what and why, and testing", () => {
  assert.equal(checkTemplate(template, template).length, 3);
});

test("an empty body warns on all three", () => {
  assert.equal(checkTemplate("", template).length, 3);
});

test("a filled template passes", () => {
  const body = template
    .replace(/^Spec:.*$/m, "Spec: docs/specs/2026-01-01-pagination.md")
    .replace("## What and why", "## What and why\n\nThe list endpoint pages its results.")
    .replace(firstBox, firstBox.replace("- [ ]", "- [x]"));
  assert.deepEqual(checkTemplate(body, template), []);
});

test("free-text testing evidence counts even with no box ticked", () => {
  const body = template
    .replace(/^Spec:.*$/m, "Spec: n/a")
    .replace("## What and why", "## What and why\n\nOne-line fix.")
    .replace("## How I tested", "## How I tested\n\nRan the unit suite; all green.");
  assert.deepEqual(checkTemplate(body, template), []);
});

test("lockfiles do not count toward the size", () => {
  const files = [
    { filename: "web/package-lock.json", additions: 9000, deletions: 9000 },
    { filename: "web/app/page.tsx", additions: 30, deletions: 10 },
  ];
  assert.equal(countLines(files), 40);
  assert.deepEqual(checkSize(files), []);
});

test("over the size guideline warns", () => {
  assert.equal(checkSize([{ filename: "a.ts", additions: SIZE_LIMIT, deletions: 1 }]).length, 1);
  assert.deepEqual(checkSize([{ filename: "b.ts", additions: SIZE_LIMIT / 2, deletions: SIZE_LIMIT / 2 }]), []);
});

test("parseFiles reads one JSON object per line", () => {
  const files = parseFiles('{"filename":"a","additions":1,"deletions":2}\n\n{"filename":"b","additions":3,"deletions":0}\n');
  assert.equal(countLines(files), 6);
});

test("the light workflow does not ask for a spec link", () => {
  const body = template
    .replace("## What and why", "## What and why\n\nAdds pagination.")
    .replace("## How I tested", "## How I tested\n\nRan the unit suite.");
  assert.equal(checkTemplate(body, template, "full").length, 1);
  assert.deepEqual(checkTemplate(body, template, "light"), []);
});
