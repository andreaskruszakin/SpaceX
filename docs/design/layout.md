# Layout

A screen is 1920 by 1080 display px. The displays are 16 by 9: the ring of the Forward View is round only at that shape.

## The unit

`--spx-u` is one display px. Every length is a number times it.

| Where | `--spx-u` | Why |
| --- | --- | --- |
| Inside `spx-display` | its width ÷ 1920 | The screen scales like a picture |
| `class="spx"` on a page | 1px | Sized for a glove at arm's length |
| `class="spx spx-desk"` | 0.75px | Sized for a mouse at a desk, targets are 48px |

```css
/* Correct */
.side { width: calc(300 * var(--spx-u)); gap: calc(var(--spx-space-row) * var(--spx-u)); }

/* Incorrect: right at one width and wrong at every other */
.side { width: 300px; gap: 16px; }
```

## Which container

```text
Is it a full flight screen?
├── Yes → spx-display. It never reflows, so give it at least 900 CSS px of width to be read
└── No, it is a tool, a dashboard or a page
    ├── People press it with a finger → class="spx"
    └── People use a mouse            → class="spx spx-desk"
```

## The parts of a screen

| Part | Where | Size | Holds |
| --- | --- | --- | --- |
| Frame | 7 px in from the edge | 3 px line, both lower corners cut at 45° by 28 px | Everything except the bar |
| `slot="top"` | Inside the frame | 100 px | `spx-strip`: where the flight is on the left, 3 to 5 numbers on the right |
| Middle | Between them | What is left | One subject |
| `slot="bar"` | Under the frame | 72 px | `spx-bar`, 5 places at most |

Only the lower corners are cut. The upper two are rounded by 10 px, and cutting all four is the mistake most copies make.

The bar is at the bottom for a reason SpaceX gave in 2021: "the primary navigation elements are at the bottom of the UI because the crew must lift their arms up to interact with the displays". Commands go near the top, "outside of high activity areas so that interacting with them was always intentional".

## Space

Six steps, in display px. The name says what the space separates.

| Token | px | Between |
| --- | --- | --- |
| `hair` | 4 | A label and its value |
| `tight` | 8 | Two buttons that belong together, an icon and its word |
| `row` | 16 | Rows in a panel |
| `panel` | 16 | Two panels |
| `inset` | 32 | A panel's edge and its text |
| `group` | 40 | One step and the next |

## Things you press

64 by 64 display px, 8 apart or more, and never under 60. SpaceX says its buttons "have a minimum size which we do not go past and which still works with thicker gloved fingers", and gives no number. The smallest one in the photographs is the pair of arrows over a column, 60 px square.

## Three screens side by side

`examples/console.html` is the whole console laid flat, and `examples/cockpit.html` has the same displays and keys in the cabin. Each display is a region with its own name, its own bar and its own dialogs. A dialog covers the display it is in and leaves the other two working, because another person is using them.
