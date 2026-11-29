# Reviews — dated snapshots of one area

A review reads one area of the product **from the code, not from the queue**,
on one day, and records what exists, what is missing and why it matters.

**It is a snapshot, not a living document.** When an item it names gets built,
[`tasks-completed.md`](../TODO/tasks-completed.md) records that; the review keeps
saying what was true on the day it was written.

**It is not a second queue.** [`todo.md`](../TODO/todo.md) is the queue. Items
already there are linked, not restated; items marked **NEW** are gaps the review
found that nothing had recorded, and those get added to `todo.md`.

## Shape

`YYYY-MM-DD-<area>.md`, starting with a `**Code as of:** <sha>` line. Each item
carries a stable id (`<AREA>-nn`, never reused), a priority (**P0** blocking ·
**P1** next up · **P2** planned · **P3** backlog), and four things: what exists
today with the `file:line` proving it, what is missing, why that matters to a
user, and whether it is queued or **NEW**. Decisions the review cannot make are
collected in their own section, each naming the item it blocks.

## Reviews

| Date | Area | Items |
|---|---|---|
| <!-- 2026-01-20 --> | <!-- [Billing](2026-01-20-billing.md) --> | <!-- 14 gaps, 3 need a decision --> |
