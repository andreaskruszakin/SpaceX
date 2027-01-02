# Changelog

What changed for people who use `spacex-unofficial-design-system`, newest first. Each version's entry is also its GitHub release: the date, a sentence on what it is about, then the lists.

## Unreleased

A large Earth is sharp.

### Changed

- `spx-globe` draws every coast as sharp as the screen. Before, it was as soft as the picture of the ground.
- A globe with a radius of more than 700 dots loads a finer picture of the ground after the first one, 179 KB, with its coasts and the large lakes cut along real outlines. A smaller one never asks for it. Your bundler copies it on its own, like the first.

### Corrected

- A path on `spx-globe` with no length drew its round ends. With `ahead="360"` or `near="0"` that was a stray dot that flew along the orbit.

## 0.5.0

30 December 2026

A cockpit you can sit in, a launch you can watch, a docking you can fly, the hooks that hold it, and the pipes behind the thrusters. The cabin stands round your displays in three dimensions, and every screen and every key in it works. The way up follows the timeline of Crew-2, and the handle gets you out of it. The last twenty meters to the station answer to a finger, a mouse and the arrow keys. The displays lose their navy. It came from the cameras, and the screens are a dark gray.

### New

- `spx-cockpit` draws the front of the cabin round three displays and the row of keys. Press a display to go to it, drag to look round, Escape to go back. It comes with `spacex-unofficial-design-system/models`, and `npx spacex-unofficial-design-system screen cockpit` prints a whole one.
- `spx-guard` has the slots `start` and `end` for a key its cover leaves free, and `outline="none"` for keys that name themselves.
- `spx-key` has `glyph-only`, and `spx-keys` has `mark`, the word on the lip under the plate.
- Three glyphs for the keys that switch a display: `display-1`, `display-2` and `display-3`.
- `examples/ascent.html`: the Forward View on the way up, from a photograph of the crew of Crew-2 in training. On the website it flies by itself, with a button each for liftoff, max Q, separation and orbit. Pull the handle and Dragon leaves the rocket.
- `examples/mechanisms.html`: the hooks, latches, seats, parachutes and pumps, from a photograph of the crew of Inspiration4 in training. On the website they move: the nosecone opens, the ring retracts, twelve hooks close, and one of them can fail.
- `examples/propulsion.html`: helium, six tanks and the valves between them, from a photograph of two people in suits in front of the displays. On the website it burns, a check valve sticks, a tank leaks, and every valve takes a command.
- `spx-schematic` with `spx-pipe`, `spx-fitting` and `spx-tank`: a drawing of a system where a part is pressed to read it. What is open, what flows and what is empty each have a shape of their own. It is one stop for Tab, and the arrows go along the pipes.
- `spx-fitting` has `kind="pump"`, with `reversed` for one that points the other way. `spx-pipe` has `unknown` for a pipe nobody can vouch for, and draws it dotted.
- `spx-state-tile`: one fact about a mechanism, answered with a ring for no, a square for yes, stripes while it is on its way, and an amber cross when its switches disagree.
- `spx-docking-hooks`: the docking mechanism from the front, with a tile on each of its twelve hooks, three latches and two umbilicals.
- `spx-bar` takes a second line in `clock`, for the time since liftoff.
- The glyph `rest`, for a motor that stands still.
- `spx-tape`: a scale that runs past a number which stands still, for speed and altitude.
- `spx-engines`: the engines of a stage from below, which of them run and which are lost. It knows Falcon 9 and its second stage, Super Heavy and Starship.
- `spx-forward-view` has `waist`, an outline that leaves room for something at its left and its right, and the slots `left` and `right` for it.
- `spx-gauge` has `target` and `target-name`, a green point to compare the value with, and `bare` for a small one that is mostly its number.
- `spx-thrusters` has `escape` for the eight engines that pull the craft away, and takes `off="all"`.
- `examples/docking.html`: the Forward View close to the station, the limits for a contact, two hand controls, and Hold and Retreat. On the website it flies itself in and docks after a minute and a half. Touch a control and it is yours.
- `spx-docking-camera` draws the docking port from where the craft is. It comes with `spacex-unofficial-design-system/models`.
- `spx-hand-control` moves or turns the craft by hand, one pulse a press.
- `spx-forward-view` has `zoom` for a docking, `range` and `range-rate` with a second sensor each, and a mark for the sun.
- `spx-thrusters` shows the gas of a thruster that turns the craft, and `off` puts a tile over the ones that are switched off.
- `spx-button` has `running` for a command the craft is still carrying out.
- `spx-check` has `compact`, with the expected value under the name.
- Three glyphs: `busy`, `roll-left` and `roll-right`.

- `npx spacex-unofficial-design-system check` finds more: a color or a fixed length in the CSS of a page with the class `spx`, a unit such as m³/h in a value, two parts with one name, a pipe with no corners, and a command nothing on the page can send. A page that passed before can get a problem from it.
- Every command takes `--help`.

### Changed

- A `spx-button` that waits for Execute lets go when it is hidden, or when something round it is. Before, Execute still sent a command nobody could see.
- A `spx-alert` that was seen takes a press, so a page can show the part it is about. It was switched off.
- A screen printed with `npx spacex-unofficial-design-system screen` has the keys that send its commands. The Forward View and the procedure could arm a command and never send it.
- The keys, the cover and the handle are drawn again from photographs of the cabin. The keys lie flat and a hairline apart, the plate ends in a lip, a cover is hinged on that lip and hangs from it when it is open, and the handle is a bar on a stem over a disc that says EJECT.
- The keys of the console carry the words in the photographs. Among them are the ones for the parachutes, the flight computers and the displays.
- The colors of the displays are corrected, in the dark and in the white mode. The grounds are a dark gray, the labels are neutral, and the blue and the green are stronger. Yellow, orange and red stay. The names stay too, so your code doesn't change and your screens do. [The evidence](EVIDENCE.md#where-the-blue-comes-from) has one screen in one film that is black from the front and blue from the side.
- `spx-globe` and the drawings on the vehicle and cabin screens follow. The land was violet, and now it is gray.
- A label on a panel measures 11.3:1, where it was 10:1.
- On a slow line a `spx-display` holds its place as an empty dark screen until its script is there. Before, its words poured out over the page under it. On the website nothing under an example moves any more when the scripts arrive.
- On the website the page of every finished screen names its photographs, what was read from them and what is ours. Ten of them have a switch, Live or Measured, that lays a ring over each part where the photograph has it.
- On a slow line the search of the website fetches its list once. It fetched it up to three times, and each answer took the focus from what you had pressed.
- On a slow line the words of the website stay where they are when Lato arrives. The font that stood in for it was too narrow, so a long paragraph on a phone wrapped a second time.
- `spx-dock` lets a press through beside its own keys. It lay over the full width of a screen, so on the vehicle screen the switch between Cautions and Every part couldn't be pressed.
- On an open `spx-timeline` the name of a phase stays in its column. A long word without a space ran under the glyph beside it.
- On the home page the headline comes 0.4 seconds sooner on one bar of signal. The screens of the cockpit are in a file that loads when somebody gets near it.
- Under an example on the website the languages and Copy are on one line, over the code on a strip of its own. Dark and White are the last row of the settings, and what a setting does is said right under them, after its name.

## 0.4.1

30 December 2026

The package is on npm, so it installs by its name. The components and the tokens are the ones of 0.4.0.

### Changed

- `npm install spacex-unofficial-design-system` is all it takes. Before, you installed a file from a GitHub release. A project with that long address in its `package.json` keeps working and stays on 0.4.0. `npm install spacex-unofficial-design-system@latest` moves it to npm.
- The website is white for everyone. It followed the reader's system before, and `spx-system` still does that for a page of yours.
- Every table on the website is drawn for what it holds. Sizes stand in groups by how sure they are, numbers to compare have a bar, keys look like keys, and a phone shows each row as a block.

## 0.4.0

30 December 2026

The vehicles stand on the page in three dimensions, needles glide to their values, and the website is laid out again and opens in half the time.

### New

- **`<spx-model>` draws Dragon, Falcon 9, Super Heavy, Starship and a crew seat in 3D**, in meters, from published sizes. Steel has its welds, Starship its tiles and a flown Falcon 9 its soot. Turn a craft, open its nose, show Falcon 9's first stage alone with its legs out, or stand two side by side to scale. It is its own import, `spacex-unofficial-design-system/models`, so a page without a vehicle loads nothing for it. There is no 3D library and no model file behind it. [How each one was drawn](VEHICLES.md) gives the source of every size and says which are a guess.
- A page for each vehicle on [the website](https://spacexdesign.dev/vehicles/introduction/), and one with all of them at one scale.
- **Shapes glide to a new value, and the number beside them is right at once.** That covers gauges, levels, the attitude ball, the Forward View, the docking ring and the craft on the globe. Values that come quicker than a glide are drawn where they are. Under reduced motion nothing glides.
- `enter` on `spx-display` lets its instruments come up from empty once, one group after another.
- Three tokens for time, `--spx-motion-glide`, `--spx-motion-arrive` and `--spx-motion-leave`, and [the rules for motion](design/motion.md). `npx spacex-unofficial-design-system rules motion` prints them.
- [What the designers and a pilot have said](EVIDENCE.md#what-spacex-has-said) about the displays since 2020. One of them says the blue in the photographs [comes from the cameras](EVIDENCE.md#where-the-blue-comes-from). The colors here still follow the photographs.

### Changed

- The vehicle screen shows the model of Dragon. The old drawing is there until it has drawn, and stays where there is no WebGL. `spx-seat` is in 3D too on a page that loads the models.
- Alerts and trays animate when you set or remove `hidden`, and a dialog leaves in 140 ms. Your code stays the same.
- The color of a gauge, a signal, a step and the Forward View changes at once. It used to fade over 180 ms, so a warning came late.
- The edge of an armed command fills once in the 30 seconds it waits.
- **The website has a new address**, https://spacex-unofficial-design-system.vercel.app, and the old one leads there. A component is one page with its element first, the bar floats at the bottom, and the settings sit on the example they change. On one bar of signal its pages open in about 3 seconds, where they took 6.

### Corrected

- `spx-scroll` waits for what is inside it before it goes to its end.
- A tray, an alert or a dialog whose code comes late no longer stands in the wrong layout for a moment.

## 0.3.0

30 December 2026

The project has a new name, SpaceX Unofficial Design System, a white mode, and a website where you can set an element up and copy the code.

### New

- [A website](https://spacexdesign.dev/) laid out like Porsche's. Every element has a page to set it up on, and pages for its examples, how to use it, its API and its accessibility. The code beside it changes with the settings, in HTML, React or Vue. The site is drawn with this system: white where your device is light, the flight colors where it is dark, and the screens on it dark in both.
- A white mode. `class="spx spx-white"` turns a page or a box white and every color keeps its job. `class="spx-dark"` keeps a screen inside it dark. `class="spx spx-system"` follows the light or dark of the reader's system. No photograph shows a white display, so these values are ours. The flight colors are what they were. [Color](design/color.md#the-white-mode) says when to use which.
- Patterns. Seven pages on what several elements make together: a command that takes two presses, how an alert shows, how the parts of a screen share it. The first, [Design for space](patterns/space.md), says what a spacecraft changes about an interface and which nine rules hold anywhere, with NASA's clause for each. `npx spacex-unofficial-design-system pattern` prints them, and the agent's tools have `pattern` too.
- The SpaceX logo, on the website, in its browser tab and at the top of the README. It is a trademark of SpaceX and not part of the package. [Trademarks](TRADEMARKS.md) says what is whose.
- `npx spacex-unofficial-design-system check` finds `onexecute="…"` and the like. A browser never runs a handler written that way on an event of ours, so use `addEventListener`.

### Changed

- The seats, the loudspeakers, the craft on the vehicle screen and the cabin are drawn again, with light, shade and the parts you see in the photographs. They are still our own drawings, and nothing you wrote changes.
- **Everything called `quietdark` has the project's name.** Coming from 0.2.1, replace these in your code:

  | Before | Now |
  | --- | --- |
  | `quietdark`, the package and the command | `spacex-unofficial-design-system` |
  | `quietdark.css`, `quietdark.js` | `spacex.css`, `spacex.js` |
  | `<qd-button>` and every other element | `<spx-button>` |
  | `--qd-color-surface` and every other variable | `--spx-color-surface` |
  | `class="qd"` | `class="spx"` |

  SPX is what the crew displays call SpaceX. Links to the old repo lead to the new one.
- `npx spacex-unofficial-design-system init` sets the agent's server up to run the copy in your project and nothing else. The package isn't on npm, so the old setting would have run whatever somebody else put there under that name. Take the `quietdark` entry out of `.mcp.json` and run `init` again.

### Corrected

- A dark `spx-display` on a light page tells the browser that it is dark, so `light-dark()` in your own styles picks the dark value inside it.
- TypeScript accepts `import 'spacex-unofficial-design-system/spacex.css'`, and a `--spx-` variable in a React `style`.
- A pill button keeps a long word clear of its glyph.
- The ball, the ring, the thrusters, the gauge and the handle hold their place while the script loads, so the page around them doesn't jump.
- An alert keeps half its row for what is wrong, however long its time is.
- The example for `spx-scroll` had a handler that never ran.
- A number too long for a gauge is set smaller and stays inside the dial.
- A turnable globe wears its focus ring round the Earth. The ring used to follow a box you couldn't see.

## 0.2.1

29 December 2026

Two finished screens can stand on one page without bending each other.

### Corrected

- The styles of the vehicle, forward view, map, orbit and console screens used names such as `.view` and `.links` that could reach other parts of a page. Each rule starts with the name of its screen now, such as `.vehicle`. If you copied one of these screens, print it again with `npx quietdark screen`.
- On the docs site, the vehicle screen had lost the words on its Systems and Seats switch for that reason, and the titles inside screens were set too tight.

## 0.2.0

29 December 2026

Every screen measured again, this time with the bend of the camera's lens taken out first, and redrawn from what that showed.

### Corrected

- **The closeness we published for 0.1.0 was wrong.** It came from positions read by hand on photographs nobody had corrected for the lens, and the bar at the foot of every screen was 12 px too high because of it. A script reads the photographs now, seven screens instead of three. 866 words, glyphs and edges are 1.1 px off on average, on a display 1920 px wide, and the worst is 7 px off.
- The attitude ball had its poles at the top and the bottom. They are at the sides. The 33 figures on the ball in two photographs now land within 2.3 px.
- The globe looks from as far away as the photographs do, 3.6 times the Earth's radius from its middle, and the ground track runs at 51.4 degrees.
- Fourteen colors and sizes have new values. The bar is 72 px high, the telemetry strip 100 px, the phase rail 114 px wide, and a frame's corners are cut by 28 px. The fills are darker, the labels lighter. [Tokens](TOKENS.md) has each with its photograph.
- Every icon with a photograph to follow was compared with it, and nine were redrawn.
- The names of the audio and cabin screens were hidden. The coast of Antarctica was missing under the sea ice.
- On the docs site, the settings beside some elements lay over each other.

### New

- `qd-scroll`, for a list longer than its place. It draws the thick thumb of the real screens, opens on the step you name and says when someone has reached the foot.
- `qd-gauge` takes `look="small"` for the row of small dials on the vehicle screen, and every gauge draws its limits as ticks.
- `qd-level` takes `digits`, `qd-globe` takes `events` for the marks along the path, and `qd-readout` has a `label` size.
- Two colors, `--qd-color-fill` for the arc of a gauge that is fine and `--qd-color-sky` for the upper half of the attitude ball.
- `fidelity/read.py`, which reads a photograph you give it, so a better one can correct us.

### Changed, and may need an edit

- `qd-tray` has `divided` in place of `roomy`. It draws a hairline between the things in it.
- `qd-display` has lost `plain`, because the ground is plain now. `floor` brings the light at its foot back.
- The icon `preparation` is now `active`.
- `--qd-color-rate` is the lighter blue of a number that moves. A bar or an arc of your own that used it wants `--qd-color-fill`.

`npx quietdark check` finds the first three in your files.

## 0.1.0

29 December 2026

The flight displays of Crew Dragon as 43 web components, measured from photographs, with the source of every value written down.

### New

- 43 elements in 34 pages: the display and its bar, gauges, clocks, timelines, procedures, the Forward View with its attitude math, a globe and a map with a ground track, and the physical keys under the glass.
- 58 tokens as CSS variables, JSON, TypeScript and a Tailwind theme. Each says whether it was measured, inferred, taken from a NASA standard or made up here, and names the frame.
- Commands that take two presses. A button arms, a key sends, and nothing goes out on one touch.
- Eight finished screens to start from, three of them measured against the photograph they follow.
- `npx quietdark`, which prints the design rules, any component and any screen, and checks your files for names that don't exist. `npx quietdark init` gives the same answers to your agent as tools.
- Types for React 19, and guides for Vue, Tailwind and a page with no build.
