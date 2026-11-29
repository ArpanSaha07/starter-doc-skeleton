---
description: <area> — the traps to hold while editing it
paths:
  - "path/to/area/**"
---

# <Area>

Copy this file to `<area>.md`, set `paths:` to the code it governs, add a row to
[`README.md`](README.md), and map the risky paths under `rules` in
`scripts/docs-map.json`. This template matches no real path, so it never loads.

- **<The trap, as an instruction.>** One to four lines on why, and what breaks.
  (BUG-NNN / ADR-NNN / spec name) — enforced by `<script or test>`, if anything.
