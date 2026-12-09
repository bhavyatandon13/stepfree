# StepFree design system: Tape and plan

StepFree's one job is a comparison in centimetres: the chair's width against a door, a lift, a washroom. The visual world borrows the two objects Indian families already trust for a measurement: the darzi's yellow measuring tape and the architect's blueprint with its dimension lines.

## Colour (Committed)

Cyanotype blue owns the big fields (hero, proof section, footer). Tape yellow owns every primary action and the closing band. Reading happens on white and a cool blue-white tint.

| Token | Value | Role |
|---|---|---|
| `--brand-dark` | `#10275e` | Blueprint ground (`.plan`), with a faint 24/96 px drafting grid |
| `--brand` | `#1d3f9a` | Links, secondary buttons, icons on white |
| `--accent` | `#ffcc1a` | Tape yellow: primary buttons, the tape, focus halo. Never text on white |
| `--accent-dark` | `#f2b705` | Hover for accent |
| `--foreground` / `ink` | `#0e1a33` | Text, rules |
| `--muted` | `#44506a` | Secondary text (8:1 on white) |
| `--tint` | `#eef2fb` | Alternate section ground |
| `--warm` | `#fff6d6` | Hover rows, fact notes |
| `--rule` | `#c9d3ea` | Hairlines |
| `--plan-soft` | `#c3d2f5` | Secondary text and line work on blueprint (9:1) |
| `--signal` | `#d3352c` | Red tick every 50 cm on the tape only |

High contrast mode (`data-contrast="high"`) turns blueprint fields black and rules black.

## Type

- Display and the StepFree name: **Archivo**, extra-bold, widened (`font-stretch: 118%`), tracking -0.02em. Lettering on a plan.
- Body: **Atkinson Hyperlegible Next**, chosen for low-vision readers; base 17 px.
- Measurements and counts: **Atkinson Hyperlegible Mono** via `.measure`, tabular figures.

## Components

- `Tape`: full-width measuring tape (1 cm = 4 units), ticks per cm, numbers every 10, red every 50. `marks` pins CHAIR 66 and DOOR 81. Ends the hero, starts the footer.
- `HeroArt`: front elevation of a wheelchair in a doorway, hatched walls, dimension lines (door in plan-soft, chair in yellow), a FITS stamp, and a visible caption labelling it as an example.
- `Icons`: one drawn family, 24 grid, 1.75 stroke. No emoji as icons.
- Buttons: `rounded-md`, yellow with ink text (primary), blue or ink outline (secondary). No pills, no hard offset shadows.
- Lists over cards: cities are an index of rows; steps sit on one ruler; proof is a ruled spec grid.

## Motion

One authored moment: on load the dimension lines draw in, then the FITS stamp lands, and the tape's chair/door marks extend. Exponential ease-out. All of it is off under `prefers-reduced-motion`.

## Direction contract

- THESIS: the home page is a measured drawing, not a travel banner; it refuses the gradient-and-blobs hero.
- OWN-WORLD: blueprint blue fields with drafting grid, tape-yellow actions, ruled index lists, wide grotesque labels, mono measurements.
- STORY: the visitor sees a chair checked against a door in centimetres, understands that is the whole product, and searches a city or adds the chair.
- FIRST VIEWPORT: StepFree wordmark large top left, headline under it, dimensioned doorway drawing right; search sheet below; tape across the bottom edge.
- FORM: fused candidates 1 and 2 of 7 (measuring tape + architect's dimension drawing). seed: none (unavailable): the concept-seed script was not run in this environment.
