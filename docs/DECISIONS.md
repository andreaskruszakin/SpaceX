# Decisions

What this system does a certain way, and why. Several of these had a wrong version first. When one stops being true, change it here in the same pull request.

## What it is

- **It is called SpaceX Unofficial Design System.** Until 0.3.0 it was Quiet Dark, a name nobody would search for. This one says whose displays it follows and that they didn't make it, in the same breath. "Unofficial" is never left out, and a sentence saying so stands at the foot of every page.
- **The package, the command and the prefix follow the name.** They were `quietdark` and `qd-` until 0.3.0. Two names for one thing meant every page had to explain the second. The prefix is `spx-`, which is what the crew displays write for SpaceX. The risk is that a registry may take a name away when it holds somebody else's trademark, and then the install lines break. A release on GitHub holds the same file.
- **The SpaceX logo is on the website and in the README, beside "Unofficial", and nowhere else.** It isn't the icon of the site and it isn't in the package. The logo is a trademark, so SpaceX may ask for it to go, and [a page says how](TRADEMARKS.md).
- **No photograph is in the repository.** The ones we measured belong to Shane Mielke, Discovery, SpaceX and NASA. `docs/EVIDENCE.md` links to each. What we keep are positions, which are facts.
- **Every value says where it came from.** A token has a `basis` and an `evidence` as well as a value (`src/tokens/`). Two of them are ours, 23 are judgments, and saying so is what makes the other 35 worth anything.
- **Closeness is measured by a script.** `fidelity/run.mjs` prints how many px each word, glyph and edge of our screens sits from the same one in the photograph. An eye can't tell 3 px from 12 on a picture taken at an angle.
- **A script reads the photographs too.** In 0.1.0 we read 171 positions by hand, and we read them from pictures whose lens we had not corrected. The average said 1.9 px while the bar was 12 px too high. `fidelity/read.py` now takes the bend out, finds each part by its shape, and leaves out what it can't tell for sure.
- **Porsche Design System's structure is the base, and none of its looks.** One typed source writes everything else, examples are data, and tests loop over that data. Its fonts, icons and marks have a license of their own and aren't used.

## The elements

- **Web components, written with Lit.** SpaceX says the real displays use web components in Chromium. They also work in every framework without a second package. Lit is the only dependency.
- **React gets types and no wrappers.** React 19 sets properties and listens to events on custom elements by itself. Event names are lower case and one word (`onupdate`, `onexecute`), because React listens for exactly what follows `on`.
- **A component changes by itself, and asks first.** `update` is sent before the value changes, and `preventDefault()` keeps the old one. A plain page works with no script, and an app that holds the state can still say no.
- **Lengths are counted in display px.** `u(57)` is `calc(57 * var(--spx-u))`. A page sets `--spx-u` once, and `spx-display` sets it to its own width divided by 1920, so a screen scales like a picture. The property is registered as a length. Without that, the division happened again inside every container.
- **Text never gets smaller than 11 px, except inside a display.** There the whole screen is a picture, and one label that stopped shrinking would push the rest out of place.
- **Attributes that a parent writes say so.** `spx-seats` writes `selected` on its seats. The description of such an attribute starts with "Written by", and the checker tells you not to set it.
- **A heading has a level you can set.** Panels, columns and sections draw a `role="heading"` with `heading-level`. They used to draw an `h3`, which skipped a level as soon as a page had no `h2` above it.
- **Words that don't fit break, then end in an ellipsis.** A gauge, a key and a seat hold two or three lines. "Donaudampfschifffahrtsgesellschaftskapitän" is in the tests.

## Commands

- **A command takes two presses.** `kind="command"` arms on the glass, and a key with `action="execute"` sends it. One waits at a time, for 30 seconds (`src/flight/command.ts`). A second press on the button lets go of it. Escape doesn't, because it closes other things and a hand that meant one of those shouldn't drop a command.
- **There is no "Are you sure?".** People answer that dialog without reading it. Two actions in two places can't be done by one slip.
- **A dialog covers its own display and no more.** In the photograph the other two screens stay usable. So `spx-dialog` makes what is beside it inside its display inert, and leaves the rest of the page alone.
- **A held key counts once.** The browser repeats a held Enter thirty times a second. Execute hears the first.

## The look

- **One theme, dark.** A cabin is dark on purpose, and every color was read against that ground.
- **Capitals and thin outlines stay.** Both are on the real screens. They are set by CSS, so a screen reader hears words.
- **An alert's glyph flashes at 0.8 Hz until someone has seen it.** That rate is from NASA-STD-3001. Its text never flashes, so it can always be read. Under reduced motion nothing flashes and the color carries it.
- **Reduced motion turns transitions off.** They used to last 0.01 ms. A color that children inherit then arrived one level of the page at a time, and white text took a tenth of a second to stop being black.
- **The site is light.** It is a document about dark screens, and on a light page the screens are what you look at.
- **The site has the layout of Porsche Design System's.** A menu on the left, one round corner, five pages for each component and its settings on the right. Somebody who has read one finds everything in the other. The type, the glyphs, the grays and every picture are ours.

## Speed

- **The still parts of the Forward View have a layer of their own.** The ground, the ring and the corridors change only with the roll. Drawn together with the numbers, WebKit painted all of it again for each frame: 73 ms, and 55 after the split.
- **Its ice is cut along real coastlines.** NASA's Blue Marble has sea ice on it, and the screens don't. `scripts/earth.py` keeps what lies inside the outlines of Natural Earth. The first version told ice from land by color and left a torn edge 17 px too far north.
- **The Earth is one picture of 64 KB.** `spx-globe` draws the ball and the map from it on the graphics card, and draws again after the browser takes its context away. Where there is no graphics card it draws the edge of the Earth and its grid, so the path still means something.
- **On the site only a moving view runs at 32 frames a second.** Screens that show numbers are written four times a second.

## For agents

- **The checker is strict about names and quiet about taste.** It fails on a tag, an attribute, a value or a variable that doesn't exist, on a hex and on a number with its unit inside. It never says how a screen should look, because it can't see one.
- **Docs, types, checker and tools are written from the source.** An agent that reads any of them reads the same thing. The build fails when a page and the source disagree.
- **`init` refuses a broken `.mcp.json`.** It says what is wrong and changes nothing. That file often holds other tools' servers.
