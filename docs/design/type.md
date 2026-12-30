# Type

One family, Lato, in three weights. Digits are always tabular, so a clock doesn't shake.

## Sizes

Seven, read from 35 strings in the photographs. Use no other. Some parts of an element sit between two of them, such as the 14 px of the next state in the bar, and the element sets those itself.

| Token | Display px | Use | How many |
| --- | --- | --- | --- |
| `display` | 72 | The numbers a screen is about, such as sound levels | One set per screen |
| `readout` | 40 | Telemetry, clocks, gauges | As needed |
| `title` | 32 | The name of a phase or a procedure | One per column |
| `heading` | 24 | Panel titles, numbered steps, second readouts | As needed |
| `body` | 20 | Rows, notes, commands | As needed |
| `label` | 16 | Capital labels over a value, chips | As needed |
| `fine` | 11 | Labels in the bar and on chips | Never a sentence |

```css
/* Correct */
.mode { font-size: calc(var(--spx-size-body) * var(--spx-u)); }

/* Incorrect: a size between two steps, in px that won't scale */
.mode { font-size: 18px; }
```

## Which weight

```text
Will someone say it, press it or read it back?
├── Yes → 700. FAR FIELD POINTING, step 2, RUNNING
└── No
    ├── Is it at 72, or the T− in front of a clock? → 300
    └── Otherwise                                   → 400. Labels, telemetry, titles
```

Bold means "this is the answer". A row is a condition in 400 and its answer in 700, so the eye can run down the answers alone. Telemetry stays at 400 because size already sets it apart.

## Capitals

- Labels over a value, commands, and states: ACTIVE PHASE, INITIATE SUIT LEAK CHECK, RUNNING. The components set them, so write the attribute in ordinary case: `label="Active phase"`.
- Titles, steps, notes and every sentence: ordinary case. A sentence in capitals takes longer to read, and a crew reads steps aloud.
- Letter spacing on capitals is 0.02em. Nothing else is spaced.

## Units

The unit follows the number with no gap, at three quarters of its size: 393.3km, 14.7psia. Set it with `unit`. A minus is `−` (U+2212), as wide as a digit; a hyphen makes the column jump.

## The floor

On a page, text never goes under 11px whatever `--spx-u` says. Inside `spx-display` the floor is off, because the screen is a scaled picture and 11px words in a 400px picture would overlap. If people have to read it at that size, show one component at full size instead of the whole display.
