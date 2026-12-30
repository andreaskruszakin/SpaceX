---
name: spacex-unofficial-design-system
description: Build flight display screens with spacex-unofficial-design-system, the SpaceX Unofficial Design System, rebuilt from photographs of Crew Dragon's displays. Use for mission control, telemetry, cockpit, spacecraft or status screens, when a project has the spacex-unofficial-design-system package or spx- elements, or when someone asks for a SpaceX or Dragon look.
---

# SpaceX Unofficial Design System (spacex-unofficial-design-system)

Web components and the rules for using them. Look things up with the command and never write a tag from memory: attributes take a
closed set of values, and a wrong one fails without a message.

## Steps

1. **Read the rules once.** `npx spacex-unofficial-design-system rules`. Then the topic you need: `rules color`, `type`, `layout`, `commands`, `words`.
2. **Start from a finished screen** when one is close. `npx spacex-unofficial-design-system screen` lists them, and
   `npx spacex-unofficial-design-system screen orbit` prints one as a whole page. Its readings stand still until you write your own into the attributes.
3. **Pick each element.** The tree in the rules ends in a name. `npx spacex-unofficial-design-system component spx-gauge` prints its examples, one right and one
   wrong, and every attribute. For a job that takes several, a command, an alarm or a procedure, `npx spacex-unofficial-design-system pattern` lists the recipes.
4. **Check.** `npx spacex-unofficial-design-system check <files>` after every change. It names the line of anything that doesn't exist, and of a unit, a color or a length in the wrong place. Go on when it says
   "No problems".
5. **Look at it.** Open the page at the width people use and at 390 px. The checker can't see a screen.

## What goes wrong most

- **Too much color.** A value that is fine is white. Blue is a rate or progress, green an error inside its limit, yellow a caution, red a
  warning. A healthy screen has no yellow and no red.
- **A command on one press.** Anything that changes the real world is a `<spx-button kind="command">`, answered by a `<spx-key action="execute">`.
  The button then emits `execute`, and your listener does the sending. Never listen for `click`. No "Are you sure?" dialog.
- **px and hex.** Lengths are `calc(57 * var(--spx-u))` or `calc(var(--spx-space-row) * var(--spx-u))`. Colors are `var(--spx-color-*)`.
- **A list longer than its place.** `<spx-scroll>` inside a `<spx-panel>`, never `overflow: auto`: the browser's own scrollbar is no part of the glass.
- **A unit in the value.** `value="393.3" unit="km"`.
- **The wrong size on a page.** A whole screen goes in `spx-display` and scales by itself. Loose elements on a page for a mouse need
  `class="spx spx-desk"` on the body.
- **White in the wrong place.** `class="spx spx-white"` turns a page white, for documents, reports and offices in daylight. A screen that copies the
  craft stays dark, with `class="spx-dark"` when it stands on a white page. Without either, everything is dark.
- **React.** Events are lower case: `onupdate`, `onexecute`. `onUpdate` listens to nothing.
- **Holding the state in the app.** Elements change by themselves. To decide yourself, call `event.preventDefault()` in `update` and set the
  property.

## Say that it is unofficial

A page that shows this look to the public says it isn't made by or connected with SpaceX or NASA. Don't add their logos, and don't call the
page an official display.
