# Type

One family, [Lato](../FONT.md), in three weights. All digits are equally wide, so a running clock stands still.

## Seven sizes

| Token | Display px | Use | How many |
| --- | --- | --- | --- |
| `display` | 72 | The numbers a screen is about, such as sound levels | One set per screen |
| `readout` | 40 | Telemetry, clocks, gauges | As needed |
| `title` | 32 | The name of a phase or a procedure | One per column |
| `heading` | 24 | Panel titles, numbered steps, second readouts | As needed |
| `body` | 20 | Rows, notes, commands | As needed |
| `label` | 16 | Capital labels over a value, chips | As needed |
| `fine` | 11 | Labels in the bar and on chips | Never a sentence |

Use no other size in your own parts.

```css
/* Correct */
.mode { font-size: calc(var(--spx-size-body) * var(--spx-u)); }

/* Incorrect: a size between two steps, in px that won't scale */
.mode { font-size: 18px; }
```

<details>
<summary>Where the sizes come from</summary>

They were read from 35 strings in the photographs. Some parts of an element sit between two sizes, such as the next state in the bar at 14 px. The element sets those itself.

</details>

## Bold for commands and answers

| Weight | For | Example |
| --- | --- | --- |
| `bold`, 700 | What someone says, presses or reads back | FAR FIELD POINTING, step 2, RUNNING |
| `regular`, 400 | Everything else: labels, telemetry, titles, conditions | 30° sustained attitude error |
| `light`, 300 | Numbers at 72, and the T− in front of a clock | T− |

Telemetry stays at 400, because its size already sets it apart.

## Capitals for a label, never for a sentence

Labels over a value, commands and states are in capitals. Titles, steps, notes and sentences are not.

Write the attribute in ordinary case: `label="Active phase"`. The component sets the capitals, 0.02em apart. Space no other text.

## The unit is part of the number

Set it with `unit`. It follows without a gap at three quarters of the size: 393.3km, 14.7psia.

## A minus as wide as a digit

Write `−` (U+2212). A hyphen makes the column jump.

## A small screen is a picture

Inside `spx-display` text shrinks with the screen. When people have to read it, show one component at full size.

On a page, text never goes under 11px, whatever `--spx-u` says.
