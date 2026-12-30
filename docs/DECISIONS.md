# Decisions

What this system does a certain way, and why. Several of these had a wrong version first. When one stops being true, change it here in the same pull request.

## What it is

- **It is called SpaceX Unofficial Design System.** Until 0.3.0 it was Quiet Dark, a name nobody would search for. This one says whose displays it follows and that they didn't make it, in the same breath. "Unofficial" is never left out, and a sentence saying so stands at the foot of every page.
- **The package, the command and the prefix follow the name.** They were `quietdark` and `qd-` until 0.3.0. Two names for one thing meant every page had to explain the second. The prefix is `spx-`, which is what the crew displays write for SpaceX. The risk is that a registry may take a name away when it holds somebody else's trademark, and then the install lines break. A release on GitHub holds the same file.
- **The SpaceX logo is on the website and in the README, beside "Unofficial", and nowhere else.** The shapes are those of spacex.com, and its X is the icon of the browser tab, where the title beside it says "Unofficial". For a day we had a mark of our own there, and it told nobody whose displays these are. Neither is in the package. The logo is a trademark, so SpaceX may ask for it to go, and [a page says how](TRADEMARKS.md).
- **None of the photographs we measured is in the repository.** They belong to Shane Mielke, Discovery, SpaceX, NASA and Proxima Report. `docs/EVIDENCE.md` and `docs/VEHICLES.md` link to each. What we keep are positions, which are facts.
- **The one photograph on the website is NASA's.** It shows Crew Dragon coming up to the station, taken by the crew on board. SpaceX's own pictures say © SpaceX at the foot of its site, so we link to those and copy none. NASA's may be used with credit, and it has its credit.
- **Every value says where it came from.** A token has a `basis` and an `evidence` as well as a value (`src/tokens/`). Five of them are ours, 23 are judgments, and saying so is what makes the other 35 worth anything.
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

- **The vehicles have no 3D library behind them.** three.js alone is several times the size of our whole script, and it would be there to draw six things that never change. `src/model/` makes their shapes from measurements, in meters, and lights them in one shader. `dist/models.js` is 31 KB compressed with Lit in it, and a page that has Lit already loads 20 KB.
- **No picture of a surface is loaded.** The card paints one square of grain by itself, and the shader draws every joint, rivet and tile from its size in meters. A photograph of steel would be larger than the whole file, and it would belong to somebody.
- **The first picture comes from a short shader.** A card takes about a tenth of a second to read the long one, the first time somebody visits. The short one has the shapes, the colors and the light, and is there at once. The long one takes over when the card says it is done, and nobody waits for it.
- **The vehicles are a file of their own.** `spx-model` isn't in `spacex.js`, because most screens show no vehicle. `spx-seat` looks whether it is on the page and draws in three dimensions when it is. It never asks for it.
- **All models on a page share one graphics context.** A browser gives a page about sixteen and takes the oldest one away without a word. Each model copies its picture into a canvas of its own, as the globes do.
- **A model at eye level has no perspective.** The vehicle screen shows the craft the way an engineer draws it, so a flat base is flat and a measure is true. Depth comes in as you look up or down.
- **The still is the slot.** Whatever stands inside `<spx-model>` shows until the model has drawn, and stays where it can't. A page without a script then has a picture and no empty box.

## Commands

- **A command takes two presses.** `kind="command"` arms on the glass, and a key with `action="execute"` sends it. One waits at a time, for 30 seconds (`src/flight/command.ts`). A second press on the button lets go of it. Escape doesn't, because it closes other things and a hand that meant one of those shouldn't drop a command.
- **There is no "Are you sure?".** People answer that dialog without reading it. Two actions in two places can't be done by one slip.
- **A dialog covers its own display and no more.** In the photograph the other two screens stay usable. So `spx-dialog` makes what is beside it inside its display inert, and leaves the rest of the page alone.
- **A held key counts once.** The browser repeats a held Enter thirty times a second. Execute hears the first.

## The look

- **Dark is the design, and white is a mode of it.** Until 0.3.0 there was no white, because every color was read against a dark ground. Then we needed a website, and drawing it in another style made it look like somebody else's. So each color has a value for white too. All of them are ours, and the tokens say so.
- **The hue is from the film and the simulator, the lightness from the photographs.** Every photograph shows navy, so we drew navy until 0.5.0. Then we measured one ground in twelve of them and got twelve colors, from gray to violet. From the front the same screens are nearly black. We changed all the grays together, since correcting the ground alone would have left violet labels on it.
- **Only a page that asks follows the system.** A flight screen that turns white because someone's laptop did is a mistake nobody asked for, so the default is dark whatever the device says. `spx-system` is for the page around the screens, and it is CSS alone: a script that sets a class comes after the first frame, and then the page flashes.
- **Capitals and thin outlines stay.** Both are on the real screens. They are set by CSS, so a screen reader hears words.
- **An alert's glyph flashes at 0.8 Hz until someone has seen it.** That rate is from NASA-STD-3001. Its text never flashes, so it can always be read. Under reduced motion nothing flashes and the color carries it.
- **A needle glides and its number doesn't count.** A number on its way from 12.0 to 14.7 shows values nobody measured, and on a flight display that is a false reading. So the number, the color and the words for a screen reader are the new ones in the first frame. The needle takes 420 ms, because the way it goes says whether the value rose or fell.
- **A shape never swings past its value.** The spring in `src/glide.ts` is damped until it can't, and its speed is capped when a new value is close. Over a limit and back would be an alarm that didn't happen.
- **Telemetry isn't smoothed.** After five values in a row that each came sooner than a glide, the shape goes where the value is. Smoothing 32 values a second would draw every frame and show each value late.
- **Reduced motion turns transitions off.** They used to last 0.01 ms. A color that children inherit then arrived one level of the page at a time, and white text took a tenth of a second to stop being black.
- **The site is a white display with dark screens in it.** That is how the cabin looks: white walls, dark glass. The page has the strip of a screen on top, in the white mode. It had the frame with two cut corners round it as well, until a page of text inside a frame felt boxed in. A button under each element turns the screens white.
- **The places stand on the window's lower edge.** They have the shape of `spx-dock`, a tray whose sides run 4 across for every 3 up, and as in the dock the first and the last place reach into the slant. When the window fills the screen, a pointer thrown downwards stops on a place. The bar used to float 14 px above the edge with round corners, which no screen in the capsule has. A phone hasn't the width for the slants, so there the bar runs from side to side and its two upper corners are cut by the same slope. The other angle on a display is the 45° of the frame's lower corners. The bar had that one at first, and beside a dock it looked wrong.
- **The site is white whatever the reader's system says.** It used to turn dark with the system. The screens are dark too, so they were hard to tell from the page and needed a line round them, and the drawings and the tables lost contrast. `spx-system` is still in the package, for a product whose readers work in the dark.
- **Words on the photograph are white.** They stand on clouds that run from near white to deep blue, and no ink reads on all of that. So the picture carries a dark shade behind them. A test measures them against the lightest pixel behind each line.
- **The page about space gives its sources row by row.** Anybody can write that space is different. A clause of NASA's or a sentence of a SpaceX engineer stands behind each row, and where the last column is our reading, the page says so.
- **The site started from the layout of Porsche Design System's.** The menu on the left and the element with its controls come from there. Each component had five pages like theirs, and most of the five were half a screen long. Now it has one, with a list of its parts beside it, and what you search for is on the page you land on.
- **What a page needs is on the page.** There was a panel of settings for the whole site: the menu, the language of the code, the color of the displays. Nobody looks for those in a panel. The language and the color stand under the code and the element they change, and the menu is just there.
- **An element shows what it can do before anybody touches it.** It plays its states once when it comes into view, and the controls and the code beside it change with it, so the three never say different things. The first press gives it to the reader and it stops for good. It doesn't loop, and with reduced motion it doesn't play.
- **The vehicles stand on the page itself.** Each has the page as its ground, with no box and no stage round it, and it is the largest thing there. Side by side they share one scale, so Dragon is as small beside Starship as it is.
- **The home page draws a screen before it shows one.** The lines and the measurements come first and turn into the live orbit screen as you scroll. It is the shortest way to say that the screen was measured. `site/draft.mjs` writes the drawing from the real screen, so the two can't differ. With reduced motion or on a narrow window the finished screen is there from the start, and without a script the drawing is.

## Speed

- **The still parts of the Forward View have a layer of their own.** The ground, the ring and the corridors change only with the roll. Drawn together with the numbers, WebKit painted all of it again for each frame: 73 ms, and 55 after the split.
- **Its ice is cut along real coastlines.** NASA's Blue Marble has sea ice on it, and the screens don't. `scripts/earth.py` keeps what lies inside the outlines of Natural Earth. The first version told ice from land by color and left a torn edge 17 px too far north.
- **The Earth is one picture of 64 KB.** `spx-globe` draws the ball and the map from it on the graphics card, and draws again after the browser takes its context away. Where there is no graphics card it draws the edge of the Earth and its grid, so the path still means something.
- **A model draws when something about it changed.** At rest, off the screen and in a hidden tab nothing runs. Each vehicle's triangles are made once and kept, however many of it a page shows.
- **On the site only a moving view runs at 32 frames a second.** Screens that show numbers are written four times a second. With no screen in the window nothing runs at all, and a test counts the frames.
- **The site's words need nothing but the page.** Its styles are in the HTML, 13 KB on every page. As a file of their own they shared the line with the fonts and the scripts, and a phone on one bar of signal waited 6 seconds for its first word instead of 3. Until Lato arrives the words stand in Arial or Roboto, cut to Lato's widths and line heights, so nothing jumps.
- **A page loads the elements that are on it, in one file.** All of them are 53 KB, and the page of one component needs 18 to 28. The first try gave every element a file of its own: the home page asked for 45 files in three rounds and settled 4 seconds later than with one big file. Now a page has a file that every page shares, one of our own and one with its elements. Loading them apart showed a fault in `spx-scroll`: it could say it had been read before what was inside had drawn. Now it waits.
- **The font files are not cut down any further.** Fewer letters would save a few KB on the first visit. Lato's license reserves its name for the font as it is, and a cut one would have to be called something else.
- **The site has an address of its own.** GitHub Pages can't set a header, so a browser asked for every file again after ten minutes. On Vercel a file with its content in its name is kept for a year, and an old address leads on with a real redirect.

## For agents

- **The checker is strict about names and quiet about taste.** It fails on a tag, an attribute, a value or a variable that doesn't exist, on a hex and on a number with its unit inside. It never says how a screen should look, because it can't see one.
- **Docs, types, checker and tools are written from the source.** An agent that reads any of them reads the same thing. The build fails when a page and the source disagree.
- **`init` refuses a broken `.mcp.json`.** It says what is wrong and changes nothing. That file often holds other tools' servers.
