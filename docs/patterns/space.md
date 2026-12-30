---
title: Design for space
order: 0
elements: spx-level, spx-readout, spx-signal, spx-button, spx-keys, spx-handle, spx-forward-view
---

A crew works a touch screen in gloves, strapped to a seat, while the cabin shakes. Twelve things that are true at a desk stop being true up there. Nine rules hold in both places.

## What changes for the body

| At a desk | In a spacecraft | What to do |
| --- | --- | --- |
| An arm reaches anywhere | Above 2 g it is only sure inside a cone of 30° in front of the shoulder. Above 3 g only the hand and the wrist are. | Ask for no touch while the engines burn hard. Let the crew watch. |
| A finger is bare | A glove is wide and feels little. | Make every target 60 px or more, and keep 8 px between two of them. |
| A pen is as good as a finger | On the space station the finger was faster, in 420 tasks by two astronauts. | Design for the finger, and ask for no stylus. |
| You stay where you are | Without weight, a push on the glass pushes you back. | Take a tap. Nothing should need a drag or a long press. |
| The arm rests on the table | It is held up in front of the chest. NASA's handbook keeps touch screens away from long input. | Put navigation at the bottom, and never ask for typing. |

This is how far forward an arm in a suit still gets while the seat pushes, next to the same arm on the ground. Veteran astronauts and aviators did the test.

```html
<div style="display: grid; gap: calc(var(--spx-space-tight) * var(--spx-u)); width: calc(360 * var(--spx-u))">
  <spx-level label="At 3 g" value="94"></spx-level>
  <spx-level label="At 4 g" value="82"></spx-level>
  <spx-level label="At 5 g" value="68"></spx-level>
</div>
```

## What changes for the eye

| At a desk | In a spacecraft | What to do |
| --- | --- | --- |
| The screen is still | It shakes on the way up. At 12 Hz and 0.7 g, people read 10 and 14 point text slower and with more mistakes. | Set numbers at 40 px and sentences at 20. Keep a screen to one subject. |
| The light is even | In low orbit the sun rises about every 90 minutes, and it comes straight through the window. | Test each value over pure white and over pure black. |
| Your eyes stay the same | After six months on the station, seven astronauts were 0.84 dioptres more farsighted on average. | Leave room above the smallest size a young eye can read. |

## What changes in the job

| At a desk | In a spacecraft | What to do |
| --- | --- | --- |
| There is an undo | A burn can't be taken back. | [Arm it on the glass, send it from a key](command.md). |
| The network is there | The link to the ground drops. Beyond low orbit it is late as well. | Mark what is old, and keep the [procedure](procedure.md) on the screen with the values it needs. |
| An app wants to be looked at | A healthy craft is watched for hours. | Stay white and gray until something passes a limit. |
| The screen works | It may not, in the minute it matters most. | Give the last resort a [handle](../components/handle.md) that needs no screen. |

An old number and a lost link look like this.

```html
<spx-readout label="Altitude" value="393.3" unit="km" stale></spx-readout>
<spx-signal label="ISS" down></spx-signal>
```

## What never changes

NASA writes these down for spacecraft. The web has the same ones, and the first comes from the same two papers.

| Rule | For a spacecraft | For the web |
| --- | --- | --- |
| Answer a press within 0.1 s | V2 10022, after Miller 1968 and Card 1991 | Nielsen's response times, after the same two |
| Show the state things are in | F.4.3.1 | Nielsen 1, visibility of system status |
| Make the same thing look and work the same | V2 10005 | Nielsen 4, consistency and standards |
| Give one thing one name | V2 10006 | WCAG 3.2.4 |
| Never say it with color alone | V2 10045 | WCAG 1.4.1 |
| Make words stand out from their ground | F.5.10, at 6:1 | WCAG 1.4.3, at 4.5:1 |
| Don't make people remember, or do sums | V2 10113 | Nielsen 6, recognition rather than recall |
| Show what the task needs and leave out the rest | F.4.1 | Nielsen 8, minimalist design |
| Expect mistakes. Prevent them, then let people see them and recover | V2 5053 and V2 10028 | Nielsen 5 and 9, WCAG 3.3.4 |

## On the ground again

- Keep all nine. They were never about space.
- Keep the quiet colors and the mark on old values for anything people watch all day, such as a control room or a hospital ward.
- Where you can offer an undo, offer it and drop the second press. Then nobody has to be sure first.
- With a mouse, use `class="spx spx-desk"`. It brings the targets down to 48 px.

## Where it comes from

- [NASA-STD-3001 Volume 2, Revision F](https://standards.nasa.gov/system/files/tmp/NASA-STD-3001%20Vol%202%20Rev%20F.pdf) has every rule numbered V2 or F, and the reach above 2 g and 3 g in V2 10158 and 10159.
- [NASA's Human Integration Design Handbook](https://www.nasa.gov/wp-content/uploads/2015/03/human_integration_design_handbook_revision_1.pdf) has the shaking text in 6.7.3.4.3, the eyes in 5.4, touch screens in 10.4.2.21, the push in 10.4.8 and the test of the reach in 10.4.9.
- [Nielsen's ten heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/), his [response times](https://www.nngroup.com/articles/response-times-3-important-limits/) and [WCAG 2.2](https://www.w3.org/TR/WCAG22/) are the web's side.
- [A study on the space station](https://arxiv.org/abs/2604.17322) from 2026 has the finger and the stylus. It found no real difference between how well people pointed up there and on the ground.
- [Adobe's article](https://blog.adobe.com/en/publish/2022/01/20/ux-in-space-the-role-of-human-centered-design-in-space-exploration) describes how SpaceX tested its screens on a table that shakes.
- The targets, the bar at the bottom, the quiet colors and the keys come from [what SpaceX's engineers said](../EVIDENCE.md#what-spacex-has-said). SpaceX hasn't said which of NASA's rules it used, so the last column is our reading.
