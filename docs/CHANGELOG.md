# Changelog

What changed for people who use `spacex-unofficial-design-system`, newest first. Each version's entry is also its GitHub release: the date, a sentence on what it is about, then the lists.

## 0.3.0

30 December 2026

The project has a new name, SpaceX Unofficial Design System, a white mode, and a website where you can set an element up and copy the code.

### New

- [A website](https://andreaskruszakin.github.io/spacex-unofficial-design-system/) laid out like Porsche's. Every element has a page to set it up on, and pages for its examples, how to use it, its API and its accessibility. The code beside it changes with the settings, in HTML, React or Vue. The site is drawn with this system: white where your device is light, the flight colors where it is dark, and the screens on it dark in both.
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
