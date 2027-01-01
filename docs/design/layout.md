# Layout

A screen is 1920 by 1080 display px, and everything on it scales together.

## The parts of a screen

| Part | Where | Size | Holds |
| --- | --- | --- | --- |
| Frame | 7 px in from the edge | 3 px line, both lower corners cut at 45° by 28 px | Everything except the bar |
| `slot="top"` | Inside the frame | 100 px | `spx-strip`: where the flight is on the left, 3 to 5 numbers on the right |
| Middle | Between them | What is left | One subject |
| `slot="bar"` | Under the frame | 72 px | `spx-bar`, 5 places at most |

Cut the two lower corners only. The upper two are rounded by 10 px.

<details>
<summary>Why the bar is at the bottom, and why 16 by 9</summary>

SpaceX gave the reason in 2021: "the primary navigation elements are at the bottom of the UI because the crew must lift their arms up to interact with the displays". Commands go near the top, "outside of high activity areas so that interacting with them was always intentional".

The displays are 16 by 9. The ring of the Forward View is round only at that shape.

</details>

## One unit for every length

`--spx-u` is one display px. Write every length as a number times it.

| Where | `--spx-u` | Made for |
| --- | --- | --- |
| Inside `spx-display` | Its width ÷ 1920 | A screen that scales like a picture |
| `class="spx"` on a page | 1px | A glove at arm's length. Targets are 64px |
| `class="spx spx-desk"` | 0.75px | A mouse at a desk. Targets are 48px |

```css
/* Correct */
.side { width: calc(300 * var(--spx-u)); gap: calc(var(--spx-space-row) * var(--spx-u)); }

/* Incorrect: right at one width and wrong at every other */
.side { width: 300px; gap: 16px; }
```

`spx-display` never reflows, so give it at least 900 CSS px of width. Build a tool or a dashboard without it.

## Space

| Token | px | Between |
| --- | --- | --- |
| `hair` | 4 | A label and its value |
| `tight` | 8 | Two buttons that belong together, an icon and its word |
| `row` | 16 | Rows in a panel |
| `panel` | 16 | Two panels |
| `inset` | 32 | A panel's edge and its text |
| `group` | 40 | One step and the next |

## Things you press

Make them 64 by 64 display px, at least 8 apart, and never under 60.

<details>
<summary>Where the sizes come from</summary>

SpaceX says its buttons "have a minimum size which we do not go past and which still works with thicker gloved fingers", and gives no number. The smallest in the photographs are the two arrows over a column, 60 px square.

</details>

## Three screens side by side

Each display has its own name, bar and dialogs. A dialog covers one display, because other people use the other two.

Start from `examples/console.html`, which is flat, or `examples/cockpit.html`, which has the cabin.
