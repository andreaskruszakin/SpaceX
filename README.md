<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/spacex-white.svg">
    <img src="assets/spacex-black.svg" width="260" alt="SpaceX">
  </picture>
  <br><br>
  SpaceX Unofficial Design System
</h1>

<p align="center">
  <strong>The flight displays of Crew Dragon, rebuilt from photographs as 56 web components. 63 tokens name the picture each value was read from. Made by a fan. SpaceX has nothing to do with it.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.5.0-18191b?style=flat-square&labelColor=26282d" alt="Version 0.5.0">
  <img src="https://img.shields.io/badge/works%20in-HTML%2C%20React%20and%20Vue-18191b?style=flat-square&labelColor=26282d" alt="Works in HTML, React and Vue">
  <img src="https://img.shields.io/badge/node-20%2B-18191b?style=flat-square&labelColor=26282d" alt="Node 20 or newer">
  <img src="https://img.shields.io/badge/MCP-7%20tools-18191b?style=flat-square&labelColor=26282d" alt="7 MCP tools">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache%202.0-18191b?style=flat-square&labelColor=26282d" alt="Apache License 2.0"></a>
</p>

<p align="center">
  <a href="https://spacex-unofficial-design-system.vercel.app/"><b>Website</b></a> |
  <a href="#install">Install</a> |
  <a href="#give-it-to-your-agent">For agents</a> |
  <a href="#how-close-is-it">How close is it</a> |
  <a href="#what-is-in-it">What is in it</a> |
  <a href="docs/DESIGN.md">Design rules</a> |
  <a href="docs/EVIDENCE.md">Evidence</a> |
  <a href="#what-it-doesnt-do">Limits</a>
</p>

<p align="center">
  <img src="assets/demo.gif" alt="The cabin of Crew Dragon in three dimensions. The camera goes to the left display, a command is armed on it, Execute is pressed on the keys under it, and the craft turns">
</p>

## Install

```sh
npm install spacex-unofficial-design-system
```

npm can be a version behind. Install the newest file from [the releases page](https://github.com/andreaskruszakin/SpaceX/releases), with its link in place of the name.

Then put this in a page:

```html
<link rel="stylesheet" href="node_modules/spacex-unofficial-design-system/dist/spacex.css">
<script type="module" src="node_modules/spacex-unofficial-design-system/dist/spacex.js"></script>

<body class="spx spx-desk">
  <spx-gauge label="Cabin pressure" unit="psia" value="13.2" max="20" caution-low="13.9" warning-low="12"></spx-gauge>
</body>
```

The gauge is yellow, because 13.2 is under its caution limit. [Get started](docs/START.md) has bundlers, React, Vue and Tailwind.

Or start from a whole screen. Thirteen come with it:

```sh
npx spacex-unofficial-design-system screen orbit > orbit.html
npx vite
```

Vite prints a link. Add `/orbit.html` to it. A browser doesn't load modules from a file you double-click, so use a server.

## Give it to your agent

```sh
npx spacex-unofficial-design-system init
```

This adds a section to `AGENTS.md` and a server to `.mcp.json`. Start a new session with your agent in that folder and ask:

```
Build a screen for our water tanks with spacex-unofficial-design-system. Four tanks, each with a level and a pressure, and one of them is low.
```

It gets seven tools over [MCP](https://modelcontextprotocol.io). One is a checker, because a made-up attribute on a web component fails without a message:

```text
$ npx spacex-unofficial-design-system check src
src/cabin.html:4:7  kind="danger" doesn't exist on <spx-button>. It takes outline, command, halt, pill.

1 problem in 1 file.
```

<details>
<summary>The seven tools, and agents without MCP</summary>

They give the design rules, the list of elements, one element, one pattern, a finished screen, the tokens, and the checker.

The command gives the same answers without MCP. The package also has a [skill](skills/spacex-unofficial-design-system/SKILL.md).

</details>

## How close is it

![The orbit screen with a yellow ring at each place read off the photograph, and a white dot where this system drew that part. The dots sit inside the rings](docs/images/measured.webp)

A yellow ring is where a part sits in the photograph, and a white dot is where we draw it.

`pnpm fidelity` measures the distance, on screens of 1920 by 1080:

<!-- fidelity -->

| Screen | Photograph | Parts | Mean | Median | Worst |
| --- | --- | --- | --- | --- | --- |
| [orbit](examples/orbit.html) | discovery7 | 123 | 0.7 px | 0.6 px | 3.4 px |
| [orbit](examples/orbit.html) | discovery6 | 125 | 0.7 px | 0.6 px | 3.4 px |
| [map](examples/map.html) | discovery10 | 104 | 1.7 px | 1.4 px | 5.6 px |
| [map](examples/map.html) | discovery11 | 105 | 1.5 px | 1.2 px | 4.7 px |
| [forward-view](examples/forward-view.html) | discovery9 | 82 | 1.4 px | 1.1 px | 4.9 px |
| [procedure](examples/procedure.html) | discovery1 | 63 | 1.1 px | 0.9 px | 3 px |
| [procedure](examples/procedure.html) | discovery2 | 57 | 1.6 px | 0.9 px | 7 px |
| [cabin](examples/cabin.html) | discovery7 | 46 | 0.9 px | 0.6 px | 5.2 px |
| [audio](examples/audio.html) | discovery6 | 73 | 1.1 px | 0.9 px | 4.8 px |
| [audio](examples/audio.html) | discovery11 | 42 | 1.2 px | 0.9 px | 5.6 px |
| [vehicle](examples/vehicle.html) | ui1 | 46 | 0.9 px | 0.6 px | 5.7 px |
| [ascent](examples/ascent.html) | crew2_2 | 65 | 3.1 px | 2.8 px | 8.2 px |
| [mechanisms](examples/mechanisms.html) | inspiration4_2 | 65 | 1.8 px | 1.5 px | 7.5 px |
| [propulsion](examples/propulsion.html) | demo1_3 | 20 | 1.9 px | 1.4 px | 5.3 px |
| **All ten** |  | **1016** | **1.3 px** | **0.9 px** | **8.2 px** |

825 of the 1016 parts are within 2 px. Two photographs of one screen differ by 0.6 px themselves, over 306 parts.

<!-- /fidelity -->

Of the 63 tokens, 30 were measured, 24 are judgments by eye, 4 come from a NASA standard and 5 are our own.

[Evidence](docs/EVIDENCE.md) links to every picture.

<details>
<summary>What was measured, and why some screens score worse</summary>

It counts every word, glyph and edge the photographs show clearly enough. They were taken with a wide lens, some from the side.

We first worked out the bend of the lens and the angle of each screen, and [both are in the repo](fidelity/cameras.json).

The ascent scores worst because its photograph shows that screen at a quarter of its size. 3.1 px here is less than one pixel there. The leak check in discovery2 is next, because that photograph shows another revision, with its rows 6 to 7 px lower.

SpaceX has never published this design. The values come from eighteen pictures, a NASA video, a film on the designer's own site, and what SpaceX's engineers wrote in public. A token is a judgment where glare or blur hid the number. Each one says which it is and names the frame.

</details>

## The website

[![The page for the gauge on the website: the menu of elements on the left, a live gauge, a control for each of its attributes beside it, and its code underneath](docs/images/site.webp)](https://spacex-unofficial-design-system.vercel.app/components/gauge/)

[Every element has a page](https://spacex-unofficial-design-system.vercel.app/components/introduction/) where you change what it shows and copy the code, in HTML, React or Vue.

## What is in it

### A cockpit you can sit in

[![The cockpit of Crew Dragon in three dimensions: a dark panel with three lit displays, a row of physical keys under them, and the white cabin round it](docs/images/cockpit.webp)](https://spacex-unofficial-design-system.vercel.app/#cockpit)

[Sit down](https://spacex-unofficial-design-system.vercel.app/#cockpit), press a display and arm a command. The camera takes you to the key that sends it.

`spx-cockpit` holds your own screens too. A finger, the keyboard and a screen reader all work on them.

### Screens that stay quiet

SpaceX's Asher Dunn [called the idea "quiet-dark"](https://web.archive.org/web/20210604070016/https://www.reddit.com/r/spacex/comments/ncj4vz/we_are_the_spacex_software_team_ask_us_anything/): while the vehicle is fine, the interface is minimal.

A gauge changes color at the limits you give it.

| Color | Means |
| --- | --- |
| White | A healthy value |
| Blue | A rate or progress |
| Green | An error inside its limit |
| Yellow | Look at this |
| Red | Act on this |

![The vehicle screen: gauges, batteries and tanks, nearly all of it white on dark gray](docs/images/vehicle.webp)

### Commands that take two presses

A button on the glass arms a command, and a key on the panel sends it.

One command at a time stays armed, for 30 seconds.

`spx-button`, `spx-key` and `spx-bar` arrange this. You listen for `execute` and send the command.

![A procedure for a suit leak check, with its steps, their checks and the button that starts it](docs/images/procedure.webp)

### A Forward View with a camera in it

You give `spx-forward-view` an attitude in degrees. It draws the figures round the ring through a camera we worked out from the photograph.

![The Forward View, with the ring, the attitude ball, the thrusters and the acceleration dial](docs/images/forward-view.webp)

### A launch you can leave

The way up, second by second, as Crew-2 flew it on 23 April 2021. [Launch it](https://spacex-unofficial-design-system.vercel.app/templates/ascent/).

Pull the handle, and Dragon leaves the rocket with 3.3 g and comes down under its parachutes.

<details>
<summary>Beside the photograph</summary>

It shows this screen 2 minutes and 14 seconds after liftoff. Ours says the same then: 1256 m/s, 48.37 km, 3.25 g. `spx-tape` draws the speed and the altitude, and `spx-engines` the nine engines.

</details>

![The ascent screen: the ring of the Forward View between a scale for the velocity and one for the altitude, with the acceleration and its target at the upper left and nine lit engines at the lower right](docs/images/ascent.webp)

### A docking you can fly

The last twenty meters to the station. [Fly it](https://spacex-unofficial-design-system.vercel.app/templates/docking/) by hand, or let it dock by itself in a minute and a half.

Every press is one pulse, and nothing takes it back.

The limits for a contact come from the [docking standard](https://ntrs.nasa.gov/citations/20220011643). A craft that comes in too fast is refused.

![The docking screen: the station's port in the ring of the Forward View, its guides marked in green, the limits for a contact on the left, and a hand control on each side](docs/images/docking.webp)

`spx-docking-camera` draws the port from where the craft is, and `spx-hand-control` sends the pulses.

### Twelve hooks, one by one

Twelve hooks, three latches and two umbilicals hold Dragon to the station, with a tile for each.

[Open the nosecone, close the hooks, fire the parachutes](https://spacex-unofficial-design-system.vercel.app/templates/mechanisms/).

A ring means no, a square yes, and stripes moving. Amber means the switches disagree, as they did [on Crew-6](https://www.cbsnews.com/news/spacex-crew-dragon-docks-space-station-four-man-crew-six-month-stay/) in 2023.

![The mechanisms screen: twelve hooks on a ring with three petals, a column of tiles for the nosecone and the capture ring, one for the parachutes, and the four seats](docs/images/mechanisms.webp)

### A valve that sticks

Helium, six tanks and the valves that feed the thrusters. A bar along the pipe is an open valve. A bar across it is a closed one.

On 1 March 2013 the valves of an earlier Dragon [were stuck](https://www.universetoday.com/articles/how-the-air-force-and-spacex-saved-dragon-from-doom), and three tanks had lost their pressure. New software sent pulses until they came free. [Send the pulses yourself](https://spacex-unofficial-design-system.vercel.app/templates/propulsion/).

![The propulsion screen: two halves of a drawing that mirror each other, each with helium on the left, three tanks between green and blue valves, and a panel on the right that reads out the regulator](docs/images/propulsion.webp)

The simulations of the launch, the docking, the hooks and the pipes are on the website only.

### A globe and a flat map

`spx-globe` draws the craft, the path ahead and where a ground station can see it.

The ground is NASA's Blue Marble in gray, 64 KB.

![The flat map of the world with the craft's path going round it more than once](docs/images/map.webp)

### The vehicles in 3D

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/vehicles-dark.webp">
  <img src="docs/images/vehicles-white.webp" alt="Dragon, Falcon 9, Super Heavy, Starship and Starship on Super Heavy side by side at one scale, from 8.1 to 124.4 meters">
</picture>

`spx-model` draws the four vehicles from published sizes. You can turn them, open the nose or put the legs out. [Each has a page](https://spacex-unofficial-design-system.vercel.app/vehicles/introduction/).

They are an import of their own. [How each vehicle was drawn](docs/VEHICLES.md) has the source of every number, and says which are a guess.

### A white mode for daylight

`spx-white` turns a page white, and `spx-dark` keeps a screen inside it dark. `spx-system` follows the light or dark of the reader's system.

```html
<body class="spx spx-system">
```

### What space does to an interface

[Design for space](docs/patterns/space.md) lists twelve things that change in a spacecraft and nine rules that don't. Each cites NASA's standard or a SpaceX engineer.

### The rest

Clocks, levels, steppers, timelines, alerts, dialogs, seats and more. `npx spacex-unofficial-design-system components` lists them all, and [each has a page](docs/components).

The tokens come as [CSS variables, JSON, TypeScript and a Tailwind theme](docs/TOKENS.md).

## How fast it loads

<!-- bench/report.mjs writes everything between these two lines -->
<!-- bench -->
| Library | Drawn after | Downloaded | Files | Typeface |
| --- | --- | --- | --- | --- |
| **SpaceX Unofficial** 0.5.0 | 1.3 s | 93 KB | 5 | Lato and Barlow, its own files |
| Web Awesome 3.16.0 | 1.8 s | 49 KB | 5 | the ones on the device |
| Porsche Design System 4.12.0 | 3.6 s | 125 KB | 13 | Porsche Next, from Porsche |
| Astro UXDS 8.0.1 | 4.1 s | 125 KB | 12 | Roboto, from Google |

Web Awesome is lighter, because it sends no typeface.

<details>
<summary>The browser and the machine</summary>

The middle of 9 rounds, in turns, in Chromium 161 on AMD Ryzen 5 5600X, 12 threads, Linux.

</details>
<!-- /bench -->

![Seconds until the page is drawn and kilobytes downloaded, for four design systems](assets/weight.svg)

A button, four tabs and a warning, on a cheap phone with one bar. [How it was measured](bench/README.md), and [every round](bench/rows.jsonl).

<details>
<summary>The phone and the line</summary>

400 ms there and back, 50 KB a second, and a processor slowed four times.

</details>

## What it doesn't do

- **SpaceX's approval.** Nobody there made it, checked it or helped. Don't use it to look like them.
- **Flight.** Nothing here is certified, and no part was tested for safety. Don't fly anything with it.
- **A measured white mode.** No photograph shows a white display, so those colors are our guess.
- **Text field, date picker, data table.** We found none on these displays. [Astro UXDS](https://github.com/RocketCommunicationsInc/astro) has them.
- **3D without WebGL2.** A picture of the craft stays in its place.
- **Simulation.** The elements draw the numbers you give them.
- **A confirmed typeface.** SpaceX has never named it. Lato is [the best fit we found](docs/QUESTIONS.md#what-font-does-spacex-use).
- **A test in Safari.** Every example runs in Chromium, Firefox and WebKit on Linux.

<details>
<summary>More about these limits</summary>

- White text measures at least 4.5 to 1, as WCAG asks. Dark text measures 6, as NASA asks.
- Astro UXDS is made for space apps too. Its readme says nobody maintains it at the moment.
- Some small parts of the 3D vehicles are judged by eye. [How each vehicle was drawn](docs/VEHICLES.md) says which.
- The orbit and the attitude on the site move because the site has a small simulation of its own.
- WebKit is the closest thing to Safari on Linux.

</details>

## How it is built

```mermaid
flowchart LR
  PHOTO["Photographs and a video"] -->|"measured"| TOKENS["src/tokens"]
  PHOTO -->|"positions"| FIT["fidelity/"]
  TOKENS --> ELEMENTS["src/components"]
  TOKENS --> CSS["CSS, JSON, Tailwind"]
  ELEMENTS --> META["meta.json"]
  PAGES["docs/components"] --> META
  META --> SITE["The site"]
  META --> TYPES["React types"]
  META --> AGENT["The checker and the agent's tools"]
  PAGES -->|"every example"| TESTS["Browser tests"]
  ELEMENTS --> FIT
```

An element is described once, in its source. The build stops when its page and the source disagree.

How the repo is organized and the website laid out follows the [Porsche Design System](https://github.com/porsche-design-system/porsche-design-system). None of its fonts, icons or marks are here.

| Folder | What it holds |
| --- | --- |
| [`src/tokens/`](src/tokens) | Every value, how sure we are of it, and the frame it came from |
| [`src/components/`](src/components) | The elements, written with [Lit](https://lit.dev), the only dependency |
| [`src/flight/`](src/flight) | The math: the camera, the orbit, the clock, and the two steps of a command |
| [`src/cli/`](src/cli) | `spacex-unofficial-design-system`, its checker and the seven tools |
| [`docs/`](docs) | The design rules, a page per element and per pattern, the evidence |
| [`examples/`](examples) | Thirteen whole screens |
| [`fidelity/`](fidelity) | The positions in the photographs, the script that read them and the one that compares |
| [`bench/`](bench) | How fast a page with it loads, with the raw rows |
| [`site/`](site) | [The website](https://spacex-unofficial-design-system.vercel.app/): plain HTML written from the docs and the source |
| [`tests/`](tests) | Unit tests, and every example in three browsers |

## Build it yourself

Node 24 and pnpm.

```sh
pnpm install
pnpm site
pnpm dev
```

The website is on http://127.0.0.1:4177. `pnpm test` runs the unit tests and `pnpm e2e` the browser tests.

A better photograph is the most useful thing you can send. [Contributing](CONTRIBUTING.md) says how.

[Contributing](CONTRIBUTING.md) | [Getting help](SUPPORT.md) | [Security](SECURITY.md) | [Code of conduct](CODE_OF_CONDUCT.md) | [Decisions](docs/DECISIONS.md) | [Spec](openspec/specs/components/spec.md) | [Changelog](docs/CHANGELOG.md)

## Who made this

[Andreas Kruszakin](https://andreas.vision), a design engineer and a fan. I don't work for SpaceX.

## Thanks

To [Shane Mielke](https://shanemielke.com/work/spacex/crew-dragon-displays/), who led the design of the real displays, and to the SpaceX engineers who answered questions about them on Reddit.

To NASA for the videos and the Earth. [Notice](NOTICE) names the open-source work this is built on.

## License

[Apache License 2.0](LICENSE). This is a fan project. SpaceX and NASA didn't make it, don't endorse it and aren't connected to it.

SpaceX, the SpaceX logo and the names of its vehicles belong to Space Exploration Technologies Corp. [The license doesn't cover them](docs/TRADEMARKS.md).
