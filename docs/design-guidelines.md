# {{PROJECT_NAME}} design guidelines

**Binding on all UI work.** A screen that departs from this is a bug, or a
proposal to change this file — never a quiet exception.

<!-- Write the direction as one sentence a designer could argue with, e.g.
**Direction: Ticket stock.** Machine data (dates, prices, counts) is set in a
mono printed voice; the page stays white and quiet so imagery and one brand
colour carry the energy. -->

**Direction:** <!-- one sentence -->

## Research grounding

<!-- Two or three products in the same space: what each commits to, which
lesson you adopt, and how you differ. Link sources. -->

## Colour

| Token | Hex | Use |
|---|---|---|
| `brand-600` | `#______` | Primary actions, links — state the contrast ratio on white |
| `ink-900` | `#______` | Primary text |
| `ink-600` | `#______` | Secondary text |
| `line-200` | `#______` | Hairlines, borders |
| `ok-600` | `#______` | Success only |
| `alert-600` | `#______` | Errors only |

Rules: <!-- e.g. status colours never decorate; the accent never outweighs the brand. -->

## Type

<!-- Families, the scale, weights in use, and which voice carries which data. -->

## Layout and spacing

<!-- Grid, breakpoints, spacing scale, the maximum content width. -->

## Components

<!-- The shared components and when to use each. Reuse before adding. -->

## Accessibility

- Text contrast at least 4.5:1 (3:1 for large text); focus is always visible.
- Every interactive element is reachable and operable by keyboard.
- Motion respects `prefers-reduced-motion`.
