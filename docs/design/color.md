# Color

Components read the variables. You write a color only when you lay out something of your own, and then only from this list.

## The layer rule

Use `var(--spx-color-*)`. A hex in your code is a bug: the values were taken out from under the glare in photographs, they will be corrected when a better frame turns up, and a copied hex stays wrong.

```css
/* Correct */
.note { background: var(--spx-color-surface); color: var(--spx-color-text); }

/* Incorrect: a copied value, and a blue that means "rate" used as decoration */
.note { background: #1b284d; border-left: 4px solid var(--spx-color-rate); }
```

The ground itself is navy in every photograph, and the designer of the displays says that part of that blue is the camera's. [The evidence](../EVIDENCE.md#the-blue-may-come-from-the-cameras) has the exact words and the colors of SpaceX's own simulator.

## Which color for a state

Walk this from the top. The question about danger comes first, so a problem never ends up blue because it also happens to be moving.

```text
Is something wrong?
├── Someone must act now                    → warning   (red)
│   └── and it is words, not a line         → warning-text, because plain red measures 4.4:1 on a panel
├── Someone should look soon                → caution   (yellow)
├── A system lost its spare                 → degraded  (orange, icons only, with a word beside it)
└── Nothing is wrong
    ├── It is an error inside its limit     → nominal   (green)
    ├── It is a rate, progress or a link    → rate      (blue)
    ├── It is how full or how far round     → fill      (a deeper blue, for arcs and bars only)
    └── It is a value                       → text      (white)
```

Status words are the closed set `caution`, `degraded`, `nominal`, `rate` and `warning`. `fill` isn't one of them: a gauge and a level use it by themselves while all is fine. There is no `success`, `info`, `error` or `good`. Success is white, because on a flight display a thing that works is the normal case.

Green surprises people. It marks a number that should be zero and is close: 0.6° off in roll. A cabin pressure of 14.7 psia is no error, so it is white.

## Which ground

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

One panel deep, always. A panel inside a panel asks which one is the group.

## Which text

- `text` for the value and for what someone does.
- `text-soft` for whatever names the value: labels, units, conditions.
- `text-faint` for a choice that is off or a link that is down. It measures 4.5:1 on a panel, below what NASA asks for, so a fact shown in this color has to appear somewhere else too.
- `text-invert` on a white control that is selected. Nowhere else.

## A selected control is filled

The one thing on is filled white with dark words: a light level, an open microphone. In the white mode it is filled dark with white words. Don't tint it blue. Blue already means "this is changing".

## The white mode

`spx-white` on the page, or on any box, gives every color the value for a white ground. The names stay, so nothing else in your code changes. `spx-dark` inside it brings the flight colors back.

```html
<body class="spx spx-white">
  <spx-readout label="Altitude" value="393.3" unit="km"></spx-readout>
  <spx-display class="spx-dark" label="Orbit"></spx-display>
</body>
```

- **Dark is what the photographs show, and white is ours.** Use it for a page that is read in daylight: documents, reports, an admin page in an office. A screen that copies the craft stays dark.
- **A color keeps its job.** Red still asks for action and green is still an error inside its limit. They are darker, so that words in them can be read on white.
- **The keys, the handle and the dash stay dark.** They are hardware, and hardware doesn't change with the screen beside it.
- **To follow the reader's system, use `spx-system` in place of `spx-white`.** The page is white where the system is light and has the flight colors where it is dark, and it turns while it is open. It is CSS alone, so nothing flashes on the way in. Give each screen on that page `spx-dark`, or it turns white by day as well.

## Contrast

NASA-STD-3001 Volume 2, F.5.10 asks for 6:1 or more, and prefers 10:1. On the flight colors, `text`, `text-soft`, `rate`, `fill`, `nominal`, `caution`, `degraded` and `warning-text` all meet 6:1 on `canvas`, `well`, `bar` and `surface`. `warning` is for lines and glyphs, where 3:1 is enough, and it measures 4.4:1 or more. On `raised` only white and `caution` are allowed, at 8.5:1 and 5.6:1.

The white mode meets WCAG's 4.5:1 and not NASA's 6:1. `text`, `text-soft` and `warning-text` reach 6:1 on `canvas`, `well`, `bar` and `surface`. The other colors for words measure 4.5:1 or more there, because a yellow or a green much darker than that stops looking like one. On `raised` the same two are allowed, at 13.2:1 and 4.6:1.

`tests/tokens.test.ts` measures every pair in both modes and fails when one drops.
