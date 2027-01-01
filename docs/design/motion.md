# Motion

Motion shows where a value or a thing came from. Then it stops.

## The needle glides, the number is there at once

Set `value` once. Never count up to it: a number on the way is one nobody measured.

```js
// Correct
gauge.value = 14.7;

// Incorrect: the display shows a hundred values nobody measured
for (let i = 0; i <= 100; i++) setTimeout(() => (gauge.value = 12 + 0.027 * i), i * 5);
```

The needle never passes the new value, so it never crosses a limit by mistake.

## What moves, and for how long

| What | How it moves | Time |
| --- | --- | --- |
| Anything under a finger | Goes down, then comes back slower | `press` 80 ms, `change` 180 ms |
| The marker of a tab, a dock, an option or a phase | Slides to the next one | `change` 180 ms |
| A needle, a bar, a ring, a ball, the marks of the Forward View, the craft on the globe | Glides to the new value | `glide` 420 ms |
| The hooks of the docking ring | Close one after another | `glide` 420 ms |
| A vehicle, and each part of it that folds | Turns to its new pose. One you turned by hand runs on a little | `glide` 420 ms |
| An alert | Fades in and rises 8 px | in `arrive` 220 ms, out `leave` 140 ms |
| A tray | Fades in and rises 24 px | in `enter` 260 ms, out `leave` 140 ms |
| A dialog | Grows out of what opened it, and goes back there | in `enter` 260 ms, out `leave` 140 ms |
| An armed command | Its edge fills once while it waits | 30 s, the time it has |

Each time is a variable, such as `--spx-motion-glide`. Set it on a page or a box. At `0ms` shapes jump.

<details>
<summary>Where the curves and the times come from</summary>

No footage shows how the displays of Crew Dragon move, so every curve and most times here are ours.

</details>

## A screen that comes on

Add `enter` to a `spx-display`. Its instruments come up once, group after group, in 600 ms.

```html
<spx-display label="Vehicle" enter>…</spx-display>
```

Leave it off a screen people change to many times a day.

## Taking something away

Set `hidden` on a `spx-alert` or a `spx-tray`, or `open` to false on a `spx-dialog`. Remove it after 140 ms.

```js
alert.hidden = true;
setTimeout(() => alert.remove(), 140);
```

<details>
<summary>In Firefox</summary>

All three come in and are gone at once there, because Firefox can't hold on to `display` yet.

</details>

## What stands still

- Everything, for a reader who asked for less motion.
- The first drawing of a page: its values, alerts and trays are in place.
- Layout. A box never grows or pushes its neighbors.
- Everything in between. Only the glyph of an unseen alert repeats, at 0.8 Hz.

<details>
<summary>The details, and values that come fast</summary>

- Under `prefers-reduced-motion` every change is there in the next frame.
- Only position, size on the spot, opacity and the lines of a drawing change.
- 0.8 Hz is the rate in NASA-STD-3001.
- A new value on the way starts from where the shape is, with the speed it has. Nothing jumps and no value is kept for later.
- After five values in a row that each came sooner than a glide takes, the shape is drawn where the value is. So 32 values a second cost 32 drawings, and the shape is never behind by more than one glide.
- When the values stop, the shape finishes its way and asks for no more frames.
- A shape outside the window, or on a page in the background, is set and doesn't glide.

</details>
