# Color

A healthy value is white. Every color has one meaning, with a word or a glyph beside it.

## What each color means

| Color | Use it for |
| --- | --- |
| `text`, white | A value |
| `rate`, blue | A rate, progress or a link |
| `fill`, a deeper blue | How full or how far round, on arcs and bars only |
| `nominal`, green | An error inside its limit, such as 0.6° off in roll |
| `caution`, yellow | Someone should look soon |
| `degraded`, orange | A system that lost its spare. Icons only, with a word beside them |
| `warning`, red | Someone must act now. Lines and glyphs |
| `warning-text`, light red | The same in words, because plain red measures 5.2:1 on a panel |

Ask first if something is wrong. A problem that also moves is red or yellow, never blue.

`status` takes `caution`, `degraded`, `nominal`, `rate` or `warning`. There is no `success`, `info`, `error` or `good`.

## One value on its way out of its limits

A gauge with limits picks its own color.

## Green is for an error

Green marks a number that should be zero and is close. A cabin at 14.7 psia has no error, so it is white.

## A word or a glyph beside a color

About one man in twelve has trouble telling red from green.

## What is selected is white

Fill it with `text` and set its words in `text-invert`. Blue already means a change.

## One panel deep

A lighter ground lifts a panel. It has no shadow, no gradient and no blur.

| Ground | For | Never for |
| --- | --- | --- |
| `void` | Behind a display | Anything inside one |
| `canvas` | The ground of a screen | A panel |
| `well` | Inside a gauge, a ring, a chip over a picture | A group of rows |
| `bar` | The bottom bar, the phase rail, the dock and the trays | Content |
| `surface` | A panel, the inside of a button | A second panel inside the first |
| `field` | Around the ring of the Forward View | Panels |
| `raised` | The next state in the bar, a caution note | Buttons |
| `sky` | The upper half of the attitude ball | Anything else |

## Text

| Color | For |
| --- | --- |
| `text` | The value, and what someone does |
| `text-soft` | What names the value: labels, units, conditions |
| `text-faint` | A choice that is off or a link that is down. At 5.4:1 on a panel it is below NASA's 6:1, so show the fact somewhere else too |
| `text-invert` | Words on a selected white control, and nowhere else |

## Write the variable

```css
/* Correct */
.note { background: var(--spx-color-surface); color: var(--spx-color-text); }

/* Incorrect: a copied value, and the blue of a rate as decoration */
.note { background: #151c23; border-left: 4px solid var(--spx-color-rate); }
```

<details>
<summary>Why a hex goes wrong</summary>

The values come from photographs and films. Version 0.5.0 corrected nearly all of them, so a hex copied before it is still navy. The grounds are a dark gray with a trace of blue. [The evidence](../EVIDENCE.md#where-the-blue-comes-from) says why the blue in the photographs is the camera's.

</details>

## The white mode

Use it for a page read in daylight, such as a report. A screen that copies the craft stays dark.

```html
<body class="spx spx-white">
  <spx-readout label="Altitude" value="393.3" unit="km"></spx-readout>
  <spx-display class="spx-dark" label="Orbit"></spx-display>
</body>
```

<details>
<summary>What changes, and how to follow the reader's system</summary>

- `spx-white` on the page or on any box gives every color its value for a white ground. The names stay the same.
- A healthy value is near-black there, and a selected control is filled dark with white words.
- Each color keeps its meaning. It is darker, so that people can read words in it on white.
- The keys, the handle and the dash are hardware and stay dark.
- No photograph shows a white display. The white values are ours.
- `spx-system` in place of `spx-white` follows the reader's light or dark, also while the page is open. It is CSS alone, so nothing flashes.
- Give each screen on such a page `spx-dark`, or it turns white by day as well.

</details>

## Contrast

| Ground | Colors | Dark | White |
| --- | --- | --- | --- |
| `canvas`, `well`, `bar`, `surface` | `text`, `text-soft`, `warning-text` | 6:1 or more | 6:1 or more |
| The same four | `rate`, `nominal`, `caution`, `degraded` | 6:1 or more | 4.5:1 or more |
| The same four | `fill`, for arcs and bars | 6:1 or more | 3:1 or more |
| The same four | `warning`, for lines and glyphs | 5.2:1 or more | 4.5:1 or more |
| `raised` | `text` | 8.2:1 | 13.2:1 |
| `raised` | `caution` | 5.4:1 | 4.6:1 |

<details>
<summary>What the standards ask for</summary>

NASA-STD-3001 Volume 2, F.5.10 asks for 6:1 or more and prefers 10:1. Lines and glyphs need 3:1. The white mode meets WCAG's 4.5:1 and misses NASA's 6:1, because a much darker yellow or green stops looking like one. On `raised`, use no other color for words. `tests/tokens.test.ts` measures every pair in both modes and fails when one drops.

</details>
