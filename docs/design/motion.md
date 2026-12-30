# Motion

No footage shows how the displays of Crew Dragon move, so every curve and most times here are ours. Motion shows where a value or a thing came from. Then it stops.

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

Each time is a variable, such as `--spx-motion-glide`. Set it on a page or on a box to change it there. At `0ms` the shapes jump.

## Numbers never count

The number of a gauge or a readout is the new one in the first frame, and so is its color. Only the shape beside it takes its time. A number that counts from 12.0 to 14.7 shows 13.2 on the way, and nobody measured 13.2. On a flight display that is a false reading.

A needle passes 13.2 too. People read it as a direction, and it helps them see which way the value went. It never goes past the new value, because a needle that swings over a limit and back shows an alarm that didn't happen.

```html
<!-- Correct: set the value. The number is there at once, and the needle follows -->
<spx-gauge label="Cabin" value="14.7" unit="psia" max="20"></spx-gauge>
```

```js
// Incorrect: the display shows a hundred values nobody measured
for (let i = 0; i <= 100; i++) setTimeout(() => (gauge.value = 12 + 0.027 * i), i * 5);
```

## Telemetry goes straight through

- A new value on the way starts from where the shape is, with the speed it has. Nothing jumps and nothing waits in a line.
- After five values in a row that each came sooner than a glide takes, the shape is drawn where the value is. So 32 values a second cost 32 drawings, and the shape is never behind by more than one glide.
- When the values stop, the shape finishes its way and then asks for no more frames.
- A shape outside the window, or on a page in the background, is set and doesn't glide.

## A screen that comes on

`enter` on a `spx-display` lets its instruments come up from empty once, one group after another, in 600 ms. The numbers and the colors are right from the first frame. It is off unless you ask for it. Use it when a person opens the screen for the first time, and leave it off for one they change to twenty times a day.

```html
<spx-display label="Vehicle" enter>…</spx-display>
```

## Taking something away

Set `hidden` on a `spx-alert` or a `spx-tray`, or `open` to false on a `spx-dialog`, and it leaves in 140 ms. Taken out of the page it is gone at once, so take it out afterwards. In Firefox all three come in and are gone at once, because it can't hold on to `display` yet.

```js
alert.hidden = true;
setTimeout(() => alert.remove(), 140);
```

## What never moves

- **Nothing loops,** except the glyph of an alert nobody has seen. It flashes at 0.8 Hz, the rate in NASA-STD-3001.
- **The first drawing.** A page that opens, or turns to another screen, shows its values, its alerts and its trays where they are.
- **Anything, for a reader who asked for less motion.** With `prefers-reduced-motion` every change is there in the next frame.
- **Layout.** A box doesn't grow or push its neighbors. Only position, size on the spot, opacity and the lines of a drawing change.
