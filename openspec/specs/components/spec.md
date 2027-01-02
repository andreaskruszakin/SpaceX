# components Specification

## Purpose

Lets a person or an agent build screens that look and behave like the flight displays of Crew Dragon, and shows for every value where it was read, so nobody has to take the likeness on trust.

## Requirements

### Requirement: A page works without a build step or a framework

The package SHALL draw its elements on a plain HTML page that loads one stylesheet and one script, and it MUST NOT fetch anything from outside its own folder.

#### Scenario: Two tags in a plain page

- **WHEN** a page loads `spacex.css` and `spacex.js` and holds a `spx-readout`
- **THEN** the readout shows its label, its value and its unit in the package's own typeface

#### Scenario: Only one element is wanted

- **WHEN** an app imports `spacex-unofficial-design-system/components/gauge.js`
- **THEN** the gauge and what it needs are loaded, and the other elements are not

### Requirement: A command is never sent by one press

A `spx-button` of kind `command` SHALL arm on the first press and send `execute` only when a `spx-key` with `action="execute"` is pressed. One command waits at a time, for 30 seconds.

#### Scenario: Armed and sent

- **WHEN** someone presses a command and then the Execute key
- **THEN** `arm` is sent for the first press and `execute` for the second

#### Scenario: Nobody presses Execute

- **WHEN** 30 seconds pass after a command was armed
- **THEN** it lets go by itself, sends `disarm`, and Execute does nothing

#### Scenario: Enter is held down

- **WHEN** someone holds Enter on the Execute key while two commands are pressed one after the other
- **THEN** the held key sends at most one of them

#### Scenario: The command is switched off while it waits

- **WHEN** a command is armed and the app sets `disabled`, sets `armed` to false, changes its `kind`, or hides the button or something it stands in
- **THEN** it sends `disarm`, and Execute does nothing

#### Scenario: It shows how long it waits

- **WHEN** a command is armed
- **THEN** its edge fills once in the 30 seconds it has, and under reduced motion it stays as it is

#### Scenario: The craft is still carrying it out

- **WHEN** a command has `running`
- **THEN** it stays raised with a ring in place of its four dots, a press, `armed` and Execute do nothing, and a screen reader hears "Being carried out"

### Requirement: A craft can be flown by hand

`spx-hand-control` SHALL send one `pulse` for each press, with the axis, the way and the size, and MUST NOT decide how far the craft moves. A finger that stays down MUST send again after 400 ms and every 200 ms from then on, until it lifts, slips off or the control is disabled.

#### Scenario: One press

- **WHEN** someone presses the upper arm of a `rotation` control
- **THEN** one `pulse` with `pitch`, 1 and `small` is sent, and nothing takes it back

#### Scenario: From the keyboard

- **WHEN** the focus is anywhere in the control and an arrow key, Page Up or Page Down is pressed
- **THEN** the same pulse is sent as for a finger on that part, and a key held down keeps sending

#### Scenario: Stronger pulses

- **WHEN** someone presses the middle
- **THEN** a cancelable `update` is sent, the middle turns yellow and says Large, and every pulse after it is `large`

### Requirement: The docking port stands where the scales say

`spx-docking-camera` SHALL draw the station's port from the craft's range, offset and attitude through the same lens as the `spx-forward-view` it stands in. It MUST come with the vehicle models and not with `spacex.js`, and MUST stay empty where there is no WebGL2.

#### Scenario: Off to one side

- **WHEN** the craft is 0.12 m to the right of the way in
- **THEN** the port moves to the left, the small cross in front of the target moves off its middle, and a screen reader hears 0.12 meters to the right

#### Scenario: What to aim at

- **WHEN** `marks` is `target`, and then `guides`
- **THEN** a green square stands round the target, and then the three guides of the ring are green instead

#### Scenario: No graphics card

- **WHEN** the browser has no WebGL2
- **THEN** the picture stays empty, and the Forward View shows range, speed and attitude as before

### Requirement: The Forward View makes room for a launch

`spx-forward-view` SHALL draw its field with a waist when `waist` is set, and hold what is in its slots `left` and `right` in the room that leaves. Without `waist` it MUST look as it did, and the ring, the scales and the four corners stand where they stood either way.

#### Scenario: Speed and altitude beside the ring

- **WHEN** a `waist` view has a `spx-tape` in each of the two slots
- **THEN** both stand beside the field at the height of the ring, and neither covers a figure of its scales

### Requirement: A tape runs and its number stands still

`spx-tape` SHALL draw a scale that slides past the value, with a figure every `step` and a dash half way. The number MUST be the value itself from the first frame, and MUST stay in one place while the scale runs. It has as many decimals as the scale unless `digits` says otherwise. With `min` nothing is drawn under it.

#### Scenario: On the pad

- **WHEN** the value is 0 and `min` is 0
- **THEN** the scale has figures over the number and none under it

#### Scenario: Someone listens

- **WHEN** a screen reader reads the tape
- **THEN** it says the name, the value and the unit, and none of the figures on the scale

### Requirement: An engine is on, off or lost

`spx-engines` SHALL draw each engine of its stage where it stands, seen from below, and say in words how many run and which are lost. A lost engine MUST have a shape of its own as well as a color, and it never counts as one that runs.

#### Scenario: One stops on the way up

- **WHEN** `firing` is `all` and `out` is `3`
- **THEN** eight discs are white, the third is red with a cross, and a screen reader hears "8 of 9 engines running. Stopped: 3"

#### Scenario: A number the stage doesn't have

- **WHEN** `firing` holds a number higher than the stage has engines, or a word it doesn't know
- **THEN** it is left out, and nothing is counted for it

### Requirement: A mechanism that moves or can't be trusted is neither open nor closed

`spx-state-tile` and `spx-docking-hooks` SHALL give no, yes, on its way and its switches disagree a shape each, so that none of them depends on a color, and say the same in words. What can't be trusted MUST win over what moves, and what moves over what is engaged, whichever lists a part is in.

#### Scenario: One hook has a bad switch

- **WHEN** `engaged` is `all` and `wrong` is `h5`
- **THEN** the fifth tile is amber with a cross, and a screen reader hears "11 of 12 hooks" and the name of the one that disagrees

#### Scenario: A part nobody knows

- **WHEN** `engaged` holds a name the mechanism doesn't have, or a count
- **THEN** it is left out, and nothing is counted for it

### Requirement: A drawing of pipes is read without its colors

`spx-fitting` SHALL draw open, closed, moving and wrong with a shape each: a bar along the pipe, a bar across it, stripes and a cross. The triangle of a pump that runs is filled, and the one of a pump that stopped is an outline. `spx-pipe` SHALL draw what flows, what is full, what is empty and what nobody can vouch for differently, by the number of each run. `spx-tank` SHALL light its wall as high as it is full. A part MUST say in words what it is and how it stands.

#### Scenario: Someone who can't tell green from blue

- **WHEN** one valve is open and the next is closed
- **THEN** the bar on the first lies along its pipe, and the bar on the second lies across it

#### Scenario: A screen reader

- **WHEN** it comes to a tank with `level` 93.6 and to a check valve that is `wrong`
- **THEN** it says "94% full" and "stuck", each after the part's label

#### Scenario: A sensor goes quiet

- **WHEN** a run is named in `unknown` and in `flow`
- **THEN** its walls are dotted and nothing flows in it

#### Scenario: The current part has no plate

- **WHEN** a joint or an outlet is picked
- **THEN** a ring stands round it

#### Scenario: A point that isn't one

- **WHEN** `points` has a run with a single corner or a word in it
- **THEN** that run is left out, and the others are drawn

### Requirement: A press in a schematic picks a part and commands nothing

`spx-schematic` SHALL be one stop for Tab. The arrows SHALL go to the nearest part that way, along the same pipe first, and Home and End to the first and the last. A press, Enter or Space SHALL pick the part and send `update` once. It MUST NOT change how a part stands.

#### Scenario: From valve to valve

- **WHEN** a part has the focus and someone presses the right arrow
- **THEN** the next part along the pipe has the focus, and the one that was picked still is

#### Scenario: Someone presses a valve

- **WHEN** they press a valve that is open
- **THEN** `update` carries its `value`, the valve is still open, and cancelling the event leaves the old part picked

### Requirement: A person can sit in the cabin and use it

`spx-cockpit` SHALL draw the front of the cabin in three dimensions and hold a page's own displays and keys in their places in it. They MUST stay elements: a press, the keyboard and a screen reader work on them where they are seen. From the whole cabin what is on them is `inert`, and each display and each third of the keys is one button that takes the camera there.

#### Scenario: Someone goes to a display and back

- **WHEN** they press the left display from the whole cabin, and later press Escape
- **THEN** the camera and the focus go to that display and everything on it answers, and Escape takes both back to where they were

#### Scenario: Someone looks round

- **WHEN** a pointer goes down on a display and moves more than 4 px
- **THEN** the camera turns with it, and nothing is pressed when it lifts

#### Scenario: A cover in the cabin

- **WHEN** someone presses the middle of a closed cover on the keys
- **THEN** the cover lifts, in Chromium, WebKit and Firefox

#### Scenario: Tab along the keys

- **WHEN** Tab reaches a key that is out of the picture
- **THEN** the camera goes along to it

### Requirement: The camera in the cabin arrives on time on a slow machine

A move of the camera SHALL take the same time whether a machine draws sixty frames a second or three. While two frames in a row take longer than 34 ms the picture MUST be drawn with fewer dots, and at rest it is always sharp. Under reduced motion the camera is there at once, and with no WebGL the displays and the ways to them are still there.

#### Scenario: A machine without a graphics card

- **WHEN** each frame takes a sixth of a second
- **THEN** the camera is at the display within two seconds, and the picture is sharp again when it stops

### Requirement: An app can refuse a change

Every element a person can set SHALL send a cancelable `update` before its value changes, and MUST keep the old value when the event is cancelled.

#### Scenario: Nothing listens

- **WHEN** someone presses the plus of a `spx-stepper` on a page without a script
- **THEN** the number goes up by one step

#### Scenario: The app says no

- **WHEN** a listener calls `preventDefault()` on the `update` of a `spx-bar`
- **THEN** the tab that was on stays on

#### Scenario: The app answers later

- **WHEN** a listener cancels the `update` of a `spx-stepper`, sets `value` after a moment, and the finger stays on plus
- **THEN** the number goes on to the end of its range, and each step is asked for once

### Requirement: A value that is taken away goes back to its default

An element SHALL use the documented default of a property when its attribute is removed or the property is set to `null` or `undefined`, and MUST NOT read a limit that is missing as zero.

#### Scenario: A limit is lifted

- **WHEN** a page removes `caution-high` from a yellow `spx-gauge`
- **THEN** the gauge turns blue again

### Requirement: The globe draws without a graphics card

A `spx-globe` SHALL show the Earth's edge, a grid, the craft and its path when the browser has no WebGL or the picture of the ground doesn't load.

#### Scenario: WebGL is switched off

- **WHEN** a page with a `spx-globe` opens in a browser without WebGL
- **THEN** the Earth is a dark ball with lines every 30 degrees, the craft and its path are in the right place, and dragging still turns it

#### Scenario: The globe is large on a sharp screen

- **WHEN** a globe is drawn with a radius of more than 700 dots
- **THEN** it asks for a finer picture of the ground, shows the first one until that has come, and keeps the first when it doesn't come

#### Scenario: Screens come and go all day

- **WHEN** an app has shown and removed forty globes while one stayed on the page
- **THEN** the one that stayed still shows its picture of the ground

### Requirement: A vehicle can be shown in three dimensions

`spx-model` SHALL draw Dragon, Falcon 9, Super Heavy, Starship, Starship on Super Heavy and a crew seat from measurements in meters, in a file of its own that `spacex.js` doesn't hold. It MUST NOT load a model, a texture or a library, and no craft in it MUST carry a name, a logo, a flag or a badge.

#### Scenario: A page without vehicles

- **WHEN** a page loads `spacex.js` alone
- **THEN** `spx-model` isn't defined, nothing of it is loaded, and a `spx-seat` shows its drawing

#### Scenario: A page that also loads the models

- **WHEN** a page loads `models.js` as well and holds a `spx-seat`
- **THEN** the seat is drawn in three dimensions in the same place, and the one that is picked turns toward the reader

#### Scenario: Two vehicles to scale

- **WHEN** two models have the same `scale` in boxes of the same height
- **THEN** a meter is equally long on both

#### Scenario: Someone turns it

- **WHEN** a model has `turnable` and someone drags it sideways, or presses an arrow key while it has focus
- **THEN** it turns, sends `update` with its new yaw and pitch, and Home puts it back

#### Scenario: A first stage by itself

- **WHEN** a Falcon 9 has `payload="none"`
- **THEN** it is the first stage with the black interstage on top and nothing above it, 47 m tall in the drawing and in `measures`

#### Scenario: A part moves

- **WHEN** a page sets `legs` from 0 to 1 and back to 0 before they are out
- **THEN** they turn round where they are, without a jump

### Requirement: A model leaves its still in place until it has drawn

What stands inside a `spx-model` SHALL show until the model has drawn with everything on its skin, and MUST stay where there is no WebGL2, no script, or after the browser has taken the graphics away.

#### Scenario: WebGL is switched off

- **WHEN** a model with a picture inside it opens in a browser without WebGL
- **THEN** the picture stays, in the size of the box, and a screen reader hears the name of the craft

#### Scenario: The first visit

- **WHEN** a graphics card hasn't read the shader with the wear and the joints yet
- **THEN** a model without a still shows a plainer picture of itself at once, one with a still keeps it, and `ready` comes with the whole picture

#### Scenario: The graphics come back

- **WHEN** the browser takes the graphics away and gives them back
- **THEN** the still shows in between, and the model draws again by itself

### Requirement: A model costs nothing while nothing changes

All models on a page SHALL share one graphics context, and a model MUST NOT draw while its pose, its size and the mode of the page stay the same, or while it is out of sight.

#### Scenario: Twenty on one page

- **WHEN** a page shows twenty models
- **THEN** one WebGL context exists, and each of the twenty has its picture

#### Scenario: At rest

- **WHEN** nobody touches a model for two seconds
- **THEN** not one draw call is made

### Requirement: Color is never the only sign of a state

An element SHALL show a caution, a warning or a check with a word or a glyph as well as a color, and a screen reader MUST hear the state.

#### Scenario: A value crosses its limit

- **WHEN** the value of a `spx-gauge` falls below `warning-low`
- **THEN** the arc turns red and the gauge announces a warning together with the value

#### Scenario: Nothing is wrong

- **WHEN** every value on a screen is inside its limits
- **THEN** no yellow and no red is on it

### Requirement: A cover keeps every key under it from a brush

The keys under a closed `spx-guard` SHALL be `inert`. A key in its slot `start` or `end` MUST answer whether the cover is open or not, and the cover is cut round it.

#### Scenario: Cancel beside a closed cover

- **WHEN** a command is armed and someone presses the Cancel in the corner of a closed cover
- **THEN** the command is disarmed, and the cover stays closed

#### Scenario: A key that shows a glyph alone

- **WHEN** a `spx-key` has `glyph-only`
- **THEN** its label isn't drawn, and a screen reader still says it

### Requirement: Everything works from the keyboard

Every control SHALL be reachable by Tab, show where focus is, and answer the keys its role has: arrows, Home and End in a set, Enter and Space on a button, Escape on a dialog that may be dismissed.

#### Scenario: The end of a set

- **WHEN** focus is on the first option of a `spx-options` and someone presses End
- **THEN** the last option takes focus and is picked

#### Scenario: Enter twice on a cover

- **WHEN** someone lifts the cover of a `spx-guard` with Enter and presses Enter again
- **THEN** the cover closes, and no key under it is pressed

#### Scenario: A dialog closes

- **WHEN** an open `spx-dialog` closes or is taken off the page
- **THEN** focus returns to what had it before, and the rest of its screen answers again

#### Scenario: Two dialogs on one screen

- **WHEN** a second `spx-dialog` opens over the first and then closes
- **THEN** the first answers again, and the screen behind it stays quiet

### Requirement: A screen scales like a picture

A `spx-display` SHALL draw everything inside it in proportion to its own width, from a phone to a wall, and MUST keep 16 to 9.

#### Scenario: Half the width

- **WHEN** a display is drawn 960 px wide instead of 1920
- **THEN** every position, size and line inside is half as large

#### Scenario: An element outside a display

- **WHEN** an element stands on a page with `spx-desk`
- **THEN** it is drawn at three quarters, and none of its text is smaller than 11 px

### Requirement: Words from outside stay in their box

An element SHALL hold a long name, one unbroken word, an empty value and right-to-left text without spilling out of its own box or its page.

#### Scenario: One word with nowhere to break

- **WHEN** a gauge is labelled "Donaudampfschifffahrtsgesellschaftskapitän"
- **THEN** the label breaks, ends in an ellipsis after its second line, and stays inside the arc

#### Scenario: Nothing to show

- **WHEN** a panel has no heading
- **THEN** it draws no heading and no empty space for one

### Requirement: A long list scrolls without a scrollbar of the browser

`spx-scroll` SHALL draw its own thumb when its content is taller than its box, open on the child whose id is in `opens-on`, and send `end` once when someone reaches the last line. It MUST scroll with a finger, a wheel and the keyboard.

#### Scenario: A procedure opens in the middle

- **WHEN** a `spx-scroll` with `opens-on="step-4"` is drawn
- **THEN** the fourth step is in view, and the ones before it are a scroll away

#### Scenario: Everything fits

- **WHEN** the content is shorter than the box
- **THEN** no thumb is drawn, and Tab doesn't stop on the box

### Requirement: A press lands with a glove

Every press target SHALL be at least 60 display px high and wide, and at least 44 CSS px at the size a phone gets.

#### Scenario: On a phone

- **WHEN** a stepper is drawn on a phone outside a display
- **THEN** its minus and its plus are each at least 44 CSS px on both sides

### Requirement: A shape glides and its number is right at once

When a value changes, the shape that draws it (a needle, a bar, a ring, a ball, a mark or a hook) SHALL go from where it stands to the new value within 420 ms, and MUST NOT go past it. The number, the color and the words for a screen reader MUST be the new ones in the first frame. Under a stream of values the shape MUST NOT be further behind than one glide, and at rest the elements MUST NOT ask for a frame.

#### Scenario: A value changes

- **WHEN** a `spx-gauge` goes from 1 to 4.6 with `caution-high` at 3
- **THEN** its number reads 4.60 and its arc is yellow in the first frame, and its needle passes the places between and stops at 4.6

#### Scenario: A new value on the way

- **WHEN** the value changes again while the needle is half way
- **THEN** the needle goes on from where it is, without a jump

#### Scenario: Telemetry

- **WHEN** 32 values a second arrive for two seconds
- **THEN** the needle is drawn where each value is, and the package asks for no frames between them

#### Scenario: The first drawing

- **WHEN** a page opens with a gauge on it
- **THEN** the needle stands at its value and doesn't move

#### Scenario: A screen comes on

- **WHEN** a `spx-display` has `enter`
- **THEN** its instruments come up from empty once, one group after another, within 600 ms, with their numbers right from the start

### Requirement: What comes in leaves quicker

A `spx-alert` SHALL come in within 220 ms, a `spx-tray` and a `spx-dialog` within 260 ms, and all three MUST be gone 140 ms after `hidden` is set or `open` is taken away. A dialog that is closing MUST NOT hold back the screen behind it.

#### Scenario: A dialog closes

- **WHEN** `open` is taken away from a `spx-dialog`
- **THEN** the screen behind it answers at once, while the dialog fades

#### Scenario: A browser that can't hold on to display

- **WHEN** the browser has no transition for `display`
- **THEN** the element is gone at once, and nothing is left over the screen

### Requirement: Motion stops when someone asks for less

Under `prefers-reduced-motion` the elements SHALL NOT animate, flash or glide, and MUST still show every state.

#### Scenario: An alert nobody has seen

- **WHEN** a `spx-alert` appears for someone who asked for less motion
- **THEN** its glyph stands still in the alert's color, and a screen reader hears the word for it

#### Scenario: A model gets a new pose

- **WHEN** a page changes the `yaw` of a `spx-model` for that person
- **THEN** the next frame shows the new pose, with none in between

#### Scenario: A value changes for someone who asked for less

- **WHEN** a `spx-gauge` gets a new value under reduced motion
- **THEN** its needle is at the new value in the next frame

### Requirement: Every value names its source

Every token SHALL carry a value, a use, a basis (`measured`, `inferred`, `standard` or `ours`) and the evidence for it, in the TypeScript, in `tokens.json` and in the docs.

#### Scenario: Someone doubts a color

- **WHEN** they look up `--spx-color-caution` in `docs/TOKENS.md`
- **THEN** they read which photograph it came from and whether it was measured or judged

#### Scenario: Something was made up

- **WHEN** no photograph shows a value
- **THEN** its basis is `ours`, and `docs/EVIDENCE.md` lists it under what is a guess

#### Scenario: Someone doubts the size of a vehicle

- **WHEN** they open `docs/VEHICLES.md`
- **THEN** each measurement has its source and says whether it was published, measured or judged

### Requirement: A page can be white, and a screen in it dark

The class `spx-white` SHALL give every color of the displays a value for a white ground, on a whole page or on one box, and `spx-dark` inside it MUST bring the flight colors back. Every word MUST measure 4.5 to 1 or more on its ground in both. The keys, the handle and the dash keep their colors, because they are hardware.

#### Scenario: A report read in daylight

- **WHEN** a page has `class="spx spx-white"` and holds a gauge and an alert
- **THEN** both are drawn on white, and a caution is still yellow in kind and says so in words

#### Scenario: A screen on a white page

- **WHEN** a `spx-display` on that page has `class="spx-dark"`
- **THEN** it looks as it does on a page of its own

#### Scenario: The page follows the system

- **WHEN** a page has `class="spx spx-system"` and the reader's system turns from light to dark
- **THEN** the page turns from white to the flight colors without a reload, and a box with `spx-dark` stays as it was

#### Scenario: The class is added later

- **WHEN** a script puts `spx-white` on a box with a globe in it
- **THEN** the globe is painted again in the new colors, and no element has to be told

### Requirement: Closeness is a number anyone can repeat

`node fidelity/run.mjs` SHALL compare every word, glyph and edge listed in `fidelity/landmarks.json` with the same part of our screens and print the distance in display px. The bend of the lens and the angle of each photograph MUST be in `fidelity/cameras.json`, taken out before a position is read. It MUST exit with 1 when one has moved more than 2 px further from its photograph than `fidelity/results.json` says.

#### Scenario: A change moves something

- **WHEN** a change moves the bar by 6 px
- **THEN** the mean for that screen rises, the row that moved shows 6, and the check fails with the name of the part

#### Scenario: Two photographs show one screen

- **WHEN** a part can be read in two photographs of the same screen
- **THEN** the report also says how far the two photographs are from each other, so a reader knows how much of the distance is the reading

### Requirement: The checker finds names that don't exist

`npx spacex-unofficial-design-system check` SHALL name the file, line and column of every tag, attribute, value, slot and `--spx-` variable that the package doesn't have, and exit with 1. It SHALL do the same for a unit inside a value, a hex color or a fixed length in the CSS of a page with the class `spx`, two parts of one element with the same `value`, and a page with a command and no key that sends it. It MUST exit with 0 on every example and every page the package ships.

#### Scenario: An agent invents a kind

- **WHEN** a file holds `<spx-button kind="danger">`
- **THEN** the checker prints its place and the four kinds that exist

#### Scenario: A page can arm a command and never send it

- **WHEN** a whole page has a `spx-button kind="command"` and no `spx-key action="execute"`
- **THEN** the checker says that nothing on the page can send it, and which tag to add

#### Scenario: A page borrows one gauge

- **WHEN** a page without the class `spx` has colors and lengths of its own
- **THEN** nothing is reported about them

#### Scenario: A comment talks about a tag

- **WHEN** the wrong markup is inside a comment
- **THEN** nothing is reported

### Requirement: An agent can read everything a person can

The `spacex-unofficial-design-system` command and its MCP server SHALL give the design rules, each element with its examples, each pattern, and each finished screen as text, from the same source as the site. A printed screen MUST be a whole page that works when it is saved and opened.

#### Scenario: A screen that has a command and no keys of its own

- **WHEN** an agent prints the propulsion screen, which leaves Execute to the keys of the cabin
- **THEN** the page brings a row of keys under the display, and a command on it can be sent

#### Scenario: A project is set up

- **WHEN** someone runs `npx spacex-unofficial-design-system init` in a project
- **THEN** `AGENTS.md` gains one section and `.mcp.json` one server, and running it again changes nothing

#### Scenario: The file can't be read

- **WHEN** `.mcp.json` isn't valid JSON
- **THEN** the command says so and leaves both files as they were

### Requirement: Nothing claims to be official

The package, its docs and its site SHALL say that the system is unofficial wherever they name Crew Dragon as the source. The SpaceX logo MUST stand beside the word "Unofficial", and only on the site and in the README. The package MUST NOT hold that logo, and nothing here holds a NASA logo, a photograph that belongs to somebody else, or a vehicle with a mark on it.

#### Scenario: Someone finds the package

- **WHEN** they read the first screen of the README, the site or the npm page
- **THEN** they see that SpaceX didn't make it
