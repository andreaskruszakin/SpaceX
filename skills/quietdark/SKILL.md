---
name: quietdark
description: Build flight display screens with quietdark, the SpaceX Unofficial Design System, rebuilt from photographs of Crew Dragon's displays. Use for mission control, telemetry, cockpit, spacecraft or status screens, when a project has the quietdark package or qd- elements, or when someone asks for a SpaceX or Dragon look.
---

# SpaceX Unofficial Design System (quietdark)

44 web components and the rules for using them. Look things up with the command and never write a tag from memory: attributes take a
closed set of values, and a wrong one fails without a message.

## Steps

1. **Read the rules once.** `npx quietdark rules`. Then the topic you need: `rules color`, `type`, `layout`, `commands`, `words`.
2. **Start from a finished screen** when one is close. `npx quietdark screen` lists eight: orbit, forward-view, map, vehicle, cabin,
   audio, procedure and console. `npx quietdark screen orbit` prints one.
3. **Pick each element.** The tree in the rules ends in a name. `npx quietdark component qd-gauge` prints its examples, one right and one
   wrong, and every attribute. For a job that takes several, a command, an alarm or a procedure, `npx quietdark pattern` lists six recipes.
4. **Check.** `npx quietdark check <files>` after every change. It names the line of anything that doesn't exist. Go on when it says
   "No problems".
5. **Look at it.** Open the page at the width people use and at 390 px. The checker can't see a screen.

## What goes wrong most

- **Too much color.** A value that is fine is white. Blue is a rate or progress, green an error inside its limit, yellow a caution, red a
  warning. A healthy screen has no yellow and no red.
- **A command on one press.** Anything that changes the real world is a `<qd-button kind="command">`, answered by a `<qd-key action="execute">`.
  The button then emits `execute`, and your listener does the sending. Never listen for `click`. No "Are you sure?" dialog.
- **px and hex.** Lengths are `calc(57 * var(--qd-u))` or `calc(var(--qd-space-row) * var(--qd-u))`. Colors are `var(--qd-color-*)`.
- **A list longer than its place.** `<qd-scroll>` inside a `<qd-panel>`, never `overflow: auto`: the browser's own scrollbar is no part of the glass.
- **A unit in the value.** `value="393.3" unit="km"`.
- **The wrong size on a page.** A whole screen goes in `qd-display` and scales by itself. Loose elements on a page for a mouse need
  `class="qd qd-desk"` on the body.
- **React.** Events are lower case: `onupdate`, `onexecute`. `onUpdate` listens to nothing.
- **Holding the state in the app.** Elements change by themselves. To decide yourself, call `event.preventDefault()` in `update` and set the
  property.

## Say that it is unofficial

A page that shows this look to the public says it isn't made by or connected with SpaceX or NASA. Don't add their logos, and don't call the
page an official display.
