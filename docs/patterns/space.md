---
title: Design for space
order: 0
elements: spx-level, spx-readout, spx-signal, spx-button, spx-keys, spx-handle, spx-forward-view
---

A crew works a touch screen in gloves, strapped to a seat, while the cabin shakes.

## What changes for the body

<div class="changes">
<div>

### An arm reaches less far

Ask for no touch while the engines burn hard. [V2 10158][standard]

</div>
<div>

### How far an arm in a suit still gets

```html
<div style="display: grid; gap: calc(var(--spx-space-tight) * var(--spx-u)); width: calc(360 * var(--spx-u))">
  <spx-level label="At 3 g" value="94"></spx-level>
  <spx-level label="At 4 g" value="82"></spx-level>
  <spx-level label="At 5 g" value="68"></spx-level>
</div>
```

</div>
<div>

### A finger wears a glove

Make targets 60 px or more, 8 px apart. [After SpaceX][said]

</div>
<div>

### A finger is faster than a stylus

Ask for no stylus. [Station study][study]

</div>
<div>

### A push moves you back

Ask for a tap, never a drag or a long press. [Handbook 10.4.8][handbook]

</div>
<div>

### An arm is held up

Put navigation at the bottom, and ask for no typing. [SpaceX][said], [Handbook 10.4.2][handbook]

</div>
</div>

<details>
<summary>What was measured on the body</summary>

- Above 2 g an arm is only sure inside a cone, 30° to each side of straight ahead from the shoulder. Above 3 g only the hand and the wrist are (V2 10158 and 10159).
- The bars compare the forward reach with the same arm on the ground. Veteran astronauts and aviators did the test in suits.
- A glove is wide and feels little. SpaceX says its buttons have a smallest size for gloved fingers, and gives no number. We read the 60 px from a photograph.
- On the space station the finger was faster than the stylus in 420 tasks by two astronauts.
- Without weight, a push on the glass pushes the person back (handbook 10.4.8).
- The crew lifts an arm to reach the screen. NASA's handbook keeps touch screens away from long input (10.4.2.21).

</details>

## What changes for the eye

<div class="changes">
<div>

### The sun shines on the screen

Test values over pure white and pure black. [SpaceX][said]

</div>
<div>

### Eyes become farsighted

Leave room above the smallest size young eyes read. [Handbook 5.4][handbook]

</div>
</div>

### The screen shakes

Set numbers at 40 px and sentences at 20. [Handbook 6.7.3][handbook]

<details>
<summary>What was measured on the eye</summary>

- In low orbit the sun rises about every 90 minutes, and it comes straight through the window.
- After six months on the station, seven astronauts were 0.84 dioptres more farsighted on average (handbook 5.4).
- At 12 Hz and 0.7 g, people read 10 and 14 point text slower and with more mistakes (handbook 6.7.3.4.3). Keep a screen to one subject.

</details>

## What changes for the job

<div class="changes">
<div>

### A burn has no undo

[Arm it on the screen, send it from a key](command.md).

</div>
<div>

### A healthy craft is watched for hours

Stay white and gray until a value passes a limit. [SpaceX][said]

</div>
<div>

### The screen can fail

Give the last resort a [handle](../components/handle.md).

</div>
<div>

### The link to the ground drops

Mark what is old. Keep the [procedure](procedure.md) on screen.

```html
<spx-readout label="Altitude" value="393.3" unit="km" stale></spx-readout>
<spx-signal label="ISS" down></spx-signal>
```

</div>
</div>

<details>
<summary>What differs from a desk</summary>

- A desk has an undo. A burn can't be taken back.
- A healthy craft is watched for hours, so a display has no need to ask for attention.
- A screen may fail in the minute it is needed most. A handle works without one.
- The link to the ground drops, and beyond low orbit it is late as well. Put the values a procedure needs on the same screen.

</details>

## Nine rules are the same everywhere

| Rule | In a spacecraft | On the web |
| --- | --- | --- |
| Answer a press within 0.1 s | V2 10022, after Miller 1968 and Card 1991 | Nielsen's response times, after the same two |
| Show the state things are in | F.4.3.1 | Nielsen 1, visibility of system status |
| Make the same thing look and work the same | V2 10005 | Nielsen 4, consistency and standards |
| Give one thing one name | V2 10006 | WCAG 3.2.4 |
| Never say it with color alone | V2 10045 | WCAG 1.4.1 |
| Make words stand out from their ground | F.5.10, at 6:1 | WCAG 1.4.3, at 4.5:1 |
| Don't make people remember, or do sums | V2 10113 | Nielsen 6, recognition rather than recall |
| Show what the task needs and leave out the rest | F.4.1 | Nielsen 8, minimalist design |
| Prevent mistakes, show them and let people recover | V2 5053 and V2 10028 | Nielsen 5 and 9, WCAG 3.3.4 |

## Use it on the ground

- In a control room or a hospital ward, keep the quiet colors and the mark on old values.
- Where there is an undo, drop the second press.
- With a mouse, `class="spx spx-desk"` brings targets down to 48 px.

## Where it comes from

<details>
<summary>Six sources, and what each one says</summary>

- [NASA-STD-3001 Volume 2, Revision F][standard] has every rule numbered V2 or F, and the reach above 2 g and 3 g in V2 10158 and 10159.
- [NASA's Human Integration Design Handbook][handbook] has the shaking text in 6.7.3.4.3, the eyes in 5.4, touch screens in 10.4.2.21, the push in 10.4.8 and the test of the reach in 10.4.9.
- [Nielsen's ten heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/), the article on [response times](https://www.nngroup.com/articles/response-times-3-important-limits/) and [WCAG 2.2](https://www.w3.org/TR/WCAG22/) are the web's side.
- [A study on the space station][study] from 2026 has the finger and the stylus. It found no real difference between how well people pointed up there and on the ground.
- [Adobe's article](https://blog.adobe.com/en/publish/2022/01/20/ux-in-space-the-role-of-human-centered-design-in-space-exploration) describes how SpaceX tested its screens on a table that shakes.
- The targets, the bar at the bottom, the quiet colors and the keys come from [what SpaceX's engineers said][said]. SpaceX hasn't said which of NASA's rules it used, so what to do about each change is our reading.

</details>

[standard]: https://standards.nasa.gov/system/files/tmp/NASA-STD-3001%20Vol%202%20Rev%20F.pdf
[handbook]: https://www.nasa.gov/wp-content/uploads/2015/03/human_integration_design_handbook_revision_1.pdf
[study]: https://arxiv.org/abs/2604.17322
[said]: ../EVIDENCE.md#what-spacex-has-said
