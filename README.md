<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/spacex-white.svg">
    <img src="assets/spacex-black.svg" width="260" alt="SpaceX">
  </picture>
  <br><br>
  SpaceX Unofficial Design System
</h1>

<p align="center">
  <strong>The flight displays of Crew Dragon, rebuilt from photographs as 56 web components. 63 tokens name the picture each value was read from, and the docs are written so a person or a coding agent can build from them. Made by a fan. SpaceX has nothing to do with it.</strong>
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

npm can be a version behind. The newest file is on [the releases page](https://github.com/andreaskruszakin/SpaceX/releases) and installs the same way, with its link in place of the name.

Then put this in a page:

```html
<link rel="stylesheet" href="node_modules/spacex-unofficial-design-system/dist/spacex.css">
<script type="module" src="node_modules/spacex-unofficial-design-system/dist/spacex.js"></script>

<body class="spx spx-desk">
  <spx-gauge label="Cabin pressure" unit="psia" value="13.2" max="20" caution-low="13.9" warning-low="12"></spx-gauge>
</body>
```

The gauge is yellow, because 13.2 is under its caution limit. It needs no build step and no framework. [Get started](docs/START.md) has bundlers, React, Vue and Tailwind.

Or start from a whole screen. Thirteen come with it:

```sh
npx spacex-unofficial-design-system screen orbit > orbit.html
npx vite
```

Vite prints a link. Add `/orbit.html` to it. Any server will do, but a browser doesn't load modules from a file you double-click.

## Give it to your agent

```sh
npx spacex-unofficial-design-system init
```

That writes a short section into `AGENTS.md` and adds a server to `.mcp.json`. Start a new session with your agent in that folder and ask for a screen:

```
Build a screen for our water tanks with spacex-unofficial-design-system. Four tanks, each with a level and a pressure, and one of them is low.
```

It gets seven tools over [MCP](https://modelcontextprotocol.io): the design rules, the list of elements, one element with its examples, the patterns several elements make together, a finished screen, the tokens, and a checker. The checker matters most, because a made-up attribute on a web component fails without a message:

```text
$ npx spacex-unofficial-design-system check src
src/cabin.html:4:7  kind="danger" doesn't exist on <spx-button>. It takes outline, command, halt, pill.

1 problem in 1 file.
```

An agent without MCP gets the same answers from the command, and there is a [skill](skills/spacex-unofficial-design-system/SKILL.md) in the package.

## How close is it

![The orbit screen with a yellow ring at each place read off the photograph, and a white dot where this system drew that part. The dots sit inside the rings](docs/images/measured.webp)

A yellow ring is where a part sits in the photograph. The white dot in it is where this system draws that part. `pnpm fidelity` opens every screen that has a photograph, at 1920 by 1080, and measures the distance for every word, glyph and edge the photographs show clearly enough:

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

825 of the 1016 parts are within 2 px. 306 of them show in two photographs of the same screen, and the two photographs differ from each other by 0.6 px on average, so that much of the distance is the reading and not the design.

<!-- /fidelity -->

The photographs were taken with a wide lens, some of them from the side. We worked out the bend of the lens and the angle of each screen first, and [both are in the repo](fidelity/cameras.json). The ascent scores worst because its photograph shows that screen at a quarter of its size, so 3.1 px here is less than one pixel there. The leak check in discovery2 comes next: that photograph shows another revision of it, with its rows 6 to 7 px lower.

SpaceX has never published this design, so there is no original to copy from. Every value here was read from eighteen pictures, a NASA video and a film on the designer's own site, or taken from what SpaceX's engineers wrote in public. Of the 63 tokens, 30 were measured, 24 are judgments because glare or blur hid the number, 4 come from a NASA standard and 5 are our own. Each token says which, and names the frame. [Evidence](docs/EVIDENCE.md) has all of it, with a link to every picture.

## The website

[![The page for the gauge on the website: the menu of elements on the left, a live gauge, a control for each of its attributes beside it, and its code underneath](docs/images/site.webp)](https://spacex-unofficial-design-system.vercel.app/components/gauge/)

[Every element has a page](https://spacex-unofficial-design-system.vercel.app/components/introduction/) where you change what it shows and copy the code that comes out, in HTML, React or Vue. Under that are more examples, when to use it, its keys and names for a screen reader, and its API. `pnpm site` builds the same site on your own machine.

## What is in it

### A cockpit you can sit in

[![The cockpit of Crew Dragon in three dimensions: a dark panel with three lit displays, a row of physical keys under them, and the white cabin round it](docs/images/cockpit.webp)](https://spacex-unofficial-design-system.vercel.app/#cockpit)

Three displays over one row of keys, where they are in the capsule. [Sit down](https://spacex-unofficial-design-system.vercel.app/#cockpit), press a display to go to it, arm a command, and the camera takes you to the key that sends it. `spx-cockpit` holds your own screens the same way. They stay elements, so a finger, the keyboard and a screen reader work on them.

### Screens that stay quiet

SpaceX's Asher Dunn [called the idea "quiet-dark"](https://web.archive.org/web/20210604070016/https://www.reddit.com/r/spacex/comments/ncj4vz/we_are_the_spacex_software_team_ask_us_anything/): while the vehicle is fine, the interface is minimal. So a healthy value is white. Blue is a rate or progress, green an error inside its limit, yellow asks for a look and red asks for action. A gauge knows its own limits and changes color by itself.

![The vehicle screen: gauges, batteries and tanks, nearly all of it white on dark gray](docs/images/vehicle.webp)

### Commands that take two presses

A button on the glass arms a command. A key on the panel sends it. One waits at a time, for 30 seconds, and there is no "Are you sure?" to press without reading. `spx-button`, `spx-key` and `spx-bar` arrange this between them. You listen for `execute` and send the command.

![A procedure for a suit leak check, with its steps, their checks and the button that starts it](docs/images/procedure.webp)

### A Forward View with a camera in it

The figures round the ring aren't placed by hand. They are directions in space, seen through a camera we worked out from the photograph. You give `spx-forward-view` an attitude in degrees and it draws the rest.

![The Forward View, with the ring, the attitude ball, the thrusters and the acceleration dial](docs/images/forward-view.webp)

### A launch you can leave

The way up, second by second as Crew-2 flew it on 23 April 2021. The photograph of this screen shows it 2 minutes and 14 seconds after liftoff, and ours says the same then: 1256 m/s, 48.37 km, 3.25 g. `spx-tape` runs the speed and the altitude past the ring, and `spx-engines` has the nine engines. Pull the handle and Dragon leaves the rocket with 3.3 g and comes down under its parachutes. [Launch it](https://spacex-unofficial-design-system.vercel.app/templates/ascent/).

![The ascent screen: the ring of the Forward View between a scale for the velocity and one for the altitude, with the acceleration and its target at the upper left and nine lit engines at the lower right](docs/images/ascent.webp)

### A docking you can fly

The last twenty meters to the station. It flies itself in and docks after a minute and a half. Put a hand on one of the two controls and it is yours: every press is one pulse, and nothing takes it back. The limits for a contact are the ones of the [docking standard](https://ntrs.nasa.gov/citations/20220011643), so a craft that comes in too fast is refused. [Fly it](https://spacex-unofficial-design-system.vercel.app/templates/docking/).

![The docking screen: the station's port in the ring of the Forward View, its guides marked in green, the limits for a contact on the left, and a hand control on each side](docs/images/docking.webp)

`spx-docking-camera` draws the port from where the craft is, and `spx-hand-control` sends the pulses.

### Twelve hooks, one by one

After contact, twelve hooks, three latches and two umbilicals hold Dragon to the station, and this screen has a tile for each. A ring means no and a square means yes. Stripes are on their way. A tile turns amber when its switches disagree, as they did [on Crew-6](https://www.cbsnews.com/news/spacex-crew-dragon-docks-space-station-four-man-crew-six-month-stay/) in 2023. [Open the nosecone, close the hooks, fire the parachutes](https://spacex-unofficial-design-system.vercel.app/templates/mechanisms/).

![The mechanisms screen: twelve hooks on a ring with three petals, a column of tiles for the nosecone and the capture ring, one for the parachutes, and the four seats](docs/images/mechanisms.webp)

### A valve that sticks

Helium, six tanks and the valves between them: what feeds the thrusters. A bar along the pipe is an open valve, and a bar across it is a closed one. Press a part and the panel reads it out. Send it a command and Execute carries it out.

One button takes you to 1 March 2013. The valves in front of an earlier Dragon's oxidizer tanks [were stuck](https://www.universetoday.com/articles/how-the-air-force-and-spacex-saved-dragon-from-doom), three tanks had lost their pressure, and new software sent pulses until the valves came free. [Send the pulses yourself](https://spacex-unofficial-design-system.vercel.app/templates/propulsion/).

![The propulsion screen: two halves of a drawing that mirror each other, each with helium on the left, three tanks between green and blue valves, and a panel on the right that reads out the regulator](docs/images/propulsion.webp)

The simulations behind the launch, the docking, the hooks and the pipes are on the website and not in the package, because your craft has its own.

### A globe and a flat map

`spx-globe` draws the Earth, the craft, the path ahead of it and the stretches where a ground station can see it. The ground is NASA's Blue Marble in gray, 64 KB of it.

![The flat map of the world with the craft's path going round it more than once](docs/images/map.webp)

### The vehicles in 3D

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/vehicles-dark.webp">
  <img src="docs/images/vehicles-white.webp" alt="Dragon, Falcon 9, Super Heavy, Starship and Starship on Super Heavy side by side at one scale, from 8.1 to 124.4 meters">
</picture>

`spx-model` draws Dragon, Falcon 9, Super Heavy and Starship from published sizes, and you can turn them, open the nose or put the legs out. It is an import of its own, so a page without a vehicle doesn't pay for it. [Each has a page](https://spacex-unofficial-design-system.vercel.app/vehicles/introduction/), and [How each vehicle was drawn](docs/VEHICLES.md) says where every number comes from and which ones are a guess.

### A white mode for daylight

`class="spx spx-white"` turns a page white and keeps every color's job. `spx-dark` keeps a screen inside it dark. With `spx-system` the page follows the light or dark of the reader's system.

```html
<body class="spx spx-system">
```

### What space does to an interface

[Design for space](docs/patterns/space.md) lists twelve things a desk lets you count on that a spacecraft doesn't, from the arm to the undo, and nine rules that hold in both. Each has the clause of NASA's standard or the sentence of a SpaceX engineer behind it.

### The rest

Clocks, levels, steppers, timelines, step lists with checks, alerts, dialogs, seats, a docking ring, signal passes and thruster maps. `npx spacex-unofficial-design-system components` lists them all, and [each has a page](docs/components) with when to use it, what to use instead, and one right and one wrong example.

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

The middle of 9 rounds, in turns, in Chromium 161 on AMD Ryzen 5 5600X, 12 threads, Linux. Web Awesome is lighter: it sends no typeface.
<!-- /bench -->

![Seconds until the page is drawn and kilobytes downloaded, for four design systems](assets/weight.svg)

A button, four tabs and a warning, on a cheap phone with one bar: 400 ms there and back, 50 KB a second, a processor slowed four times. [How it was measured](bench/README.md), and [every round](bench/rows.jsonl).

## What it doesn't do

- **It isn't SpaceX's design system.** Nobody there made it, checked it or gave us anything. Don't use it to look like them.
- **It isn't for flying anything.** Nothing here is certified, and no part of it was tested for safety.
- **Its white mode is a guess.** Every dark color was read off a photograph. No photograph shows a white display, so those values are ours, and they meet WCAG's 4.5 to 1 where the dark ones meet NASA's 6.
- **It has no text field, date picker or data table.** Nothing we could find shows one on these displays. For a whole admin app in this mood, [Astro UXDS](https://github.com/RocketCommunicationsInc/astro) has them. It is made for space apps too, though its readme says nobody maintains it at the moment.
- **Its 3D needs WebGL2.** Where there is none, a picture of the craft stays in its place. Some small parts are judged by eye, and [How each vehicle was drawn](docs/VEHICLES.md) says which.
- **It has no simulation.** The elements draw the numbers you give them. The orbit and the attitude on the site move because the site has a small one of its own.
- **SpaceX has never named its typeface.** Lato fits the letters in the photographs better than the nine others we tried, SpaceX's public [docking simulator](https://iss-sim.spacex.com) loads it, and someone who says they used to work there [names it](https://news.ycombinator.com/item?id=28157696). That is as sure as we can be.
- **Nobody has tried it in Safari itself.** Every example runs in Chromium, Firefox and WebKit on Linux, and WebKit is the closest thing to Safari there.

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

An element is described once, in its source. Its page, the types, the checker and the agent's tools are written from that, and the build stops when a page and the source disagree. This way of working comes from the [Porsche Design System](https://github.com/porsche-design-system/porsche-design-system), which is the base for how the repo is organized and for the layout of the website. None of its fonts, icons or marks are here.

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

To [Shane Mielke](https://shanemielke.com/work/spacex/crew-dragon-displays/), who led the design of the real displays and shows them on his site, and to the SpaceX engineers who answered questions about them on Reddit. To NASA for the videos and the Earth. [Notice](NOTICE) names the open-source work this is built on.

## License

[Apache License 2.0](LICENSE). This is a fan project. SpaceX and NASA didn't make it, don't endorse it and aren't connected to it. SpaceX, the SpaceX logo and the names of its vehicles belong to Space Exploration Technologies Corp., and [the license doesn't cover them](docs/TRADEMARKS.md).
