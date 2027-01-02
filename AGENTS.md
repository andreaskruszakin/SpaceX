# SpaceX Unofficial Design System

An open-source design system rebuilt from photographs of Crew Dragon's flight displays: web components, tokens that name the frame each
value was read from, and docs an agent can follow. The package and its command are called `spacex-unofficial-design-system`, the elements `spx-*` and the CSS
variables `--spx-*`. It must never pass for official: "unofficial" stands wherever Crew Dragon is named, the SpaceX logo stands on the
website and in the README only, always beside that word and never in the package. There is no NASA logo and no photograph that belongs to
SpaceX. The one on the home page is NASA's, with its credit.

Facts about this project, for the people and the agents that work on it. When a fact stops being true, change the line. Don't add a
second one under it.

## Run

- build: `pnpm build`; checks: `pnpm typecheck`, `pnpm test`. The unit tests read `dist/`, so build first
- site: `pnpm site` builds the package and the site, `pnpm dev` serves both on http://127.0.0.1:4177 without a reload. Run `pnpm site` again
  after a change, or `node site/build.mjs` when only the site changed. `/examples/orbit` is one screen alone. The build stops at a link that
  leads nowhere. Vercel builds `main` and puts it on https://spacexdesign.dev/, and every branch on an address
  of its own. `vercel.json` has the headers and the redirects, which `pnpm dev` reads too. `site/moved.mjs` writes what is left on GitHub
  Pages: each old address, sending people on
- browser tests: `pnpm e2e` (Bonker, in `chromium`, `firefox`, `webkit` and `touch`). They start a server of their own on port 4179 and read `dist/`
  and `site/out/`, so run `pnpm site` first
- Bonker carries one patch, in `patches/`: in Firefox, a request that a page drops when it moves on no longer fails the test
  (https://github.com/andreaskruszakin/Bonker/issues/98). Remove the patch and its line in `pnpm-workspace.yaml` at the first Bonker release after 0.4.13 that has the fix
- closeness: `pnpm fidelity` prints how far each word, glyph and edge is from the photograph, and fails when one has moved more than 2 px
  further away than last time. With `--write` it saves `fidelity/results.json` and the numbers in the README and `docs/EVIDENCE.md`, so
  never type one there by hand. `python3 fidelity/read.py <folder>` reads the photographs again and needs numpy and opencv. Run it when a
  screen gains parts or a photograph is added: a part it can't tell for sure gets no landmark, so a wrong word is never scored
- room for the examples: a page holds the height of each live example until the script has arrived. `node site/heights.mjs` measures them again
  after an example changed its height, and a browser test says when that is needed
- size: `node bench/run.mjs 9` loads the same three things in four design systems on a slow phone, then `node bench/report.mjs` writes
  the README's table and `assets/weight.svg`. `bench/README.md` has the method
- what a stranger gets: `pnpm check:pack` packs the package, installs it into an empty folder, and runs the README's lines there
- pictures: after a change someone can see, `node scripts/pictures.mjs` draws the README's screens again and `node film/film.mjs` the film and
  its GIF. The film takes about a quarter of an hour without a graphics card, so look at `DRAFT=1 node film/film.mjs` first
- spec: `npx --yes @fission-ai/openspec@1.14.3 validate --specs --strict`
- DESIGN.md: `npx --yes @google/design.md@0.5.0 lint DESIGN.md` checks the format
- release: raise `version`, give it an entry in `docs/CHANGELOG.md`, change the badge and the install line in `README.md` and the one in
  `docs/START.md`, run `pnpm fidelity --write` and the bench, then push a tag `vX.Y.Z`. `.github/workflows/publish.yml` makes the GitHub
  release from that entry. It publishes to npm only while the repository's variable `NPM_PUBLISH` is `yes`, which waits for Andreas's go

## How it fits together

- `src/tokens/*.ts` is the one place a value lives. `scripts/css.mjs` writes the CSS, the JSON and the Tailwind theme from it. A color's
  `white` is its value in the white mode. A color without one is hardware and stays dark
- `src/components/*.ts` holds the elements. The comment above an attribute is its documentation everywhere: `scripts/meta.mjs` reads the
  source and `docs/components/*.md` and writes `dist/meta.json`, `custom-elements.json`, `react.d.ts` and `llms.txt`. The build fails when a
  page and the source disagree
- `DESIGN.md` at the root is for an agent without the package. `pnpm build` writes it with `scripts/design.mjs`, from the tokens, the rules in `docs/`
  and `scripts/design/plain.css`, so never edit it by hand. `docs/DESIGN.md` is the rules for the elements. When an element changes its look, change
  `plain.css` with it: `design-md.spec.ts` compares the two
- An HTML block in a component's page is a story. The site draws it live and writes its React and its Vue, and the browser tests run every
  one and compile both. A `js live` block under it runs on the page. `html right` and
  `html wrong` are the pair near the end of a page; wrong ones are drawn and never tested
- `examples/*.html` are whole screens. `bar.html` is the bar they share, filled in by `scripts/examples.mjs`. Every rule in a screen's
  styles starts with its name, such as `.orbit`, because our docs put several screens on one page
- The site is plain HTML from `site/build.mjs`. `site/src/map.mjs` is its menu and `shell.mjs` the frame around every page. `home.mjs` is the
  front page. `docs/patterns/*.md` are its patterns. A class of the site's own must not be one a screen uses, and a test compares the two
- `site.js` runs on every page, `docs.js` where there are live examples and `home.js` on the front page. `assets.mjs` puts the styles in the page and bundles, so a page
  loads the elements that are on it and no others. A page waits for `html[data-drawn]`, and so does a test, with `open()` from the helpers
- A component's page opens with the element, a control for each attribute (`config.js`, from `meta.json`) and its code. `demos.js` lists the
  states it plays once by itself, there and on its card. The controls and the code follow along. Give a new component a line there
- The site is this system with `spx-white`, whatever the reader's system is, and the screens on it are `spx-dark` until a reader presses
  White. `site/src/site.css` takes every color and size from the tokens
- A table in the docs is plain Markdown. `site/src/table.mjs` picks how it is drawn from the names of its columns and from what they hold, so
  write `What | Size | Basis | Source` for sizes and `Key | What it does` for keys, and put only the number and its unit in a column of numbers
- A list with names and values that isn't Markdown (`dl`, a key, a tree) gets the class `strips`, which draws it like a table. `site.spec.ts` fails
  on one without it
- `evidence/font` draws a reader's words in D-DIN and Lato (`font.js`, `figures/font.mjs`). `site/fonts/` holds D-DIN as its makers published it: its
  license reserves the name, so never cut, convert or rename a file there, and load it on no other page
- `site/src/titles.mjs` has what a page is called in search results, when its heading is too short to stand there alone. The build stops at a name over 52
  characters, a description over 160, and one that two pages share. `site/indexnow.mjs` tells search engines which pages a merge changed
- `draft.js` turns the drawing on the home page into the live screen. `node site/draft.mjs` writes that drawing again from the live orbit
  screen, so run it when that screen changes
- The home page shows and says little: a section has a name, a picture and at most 32 words. `site.spec.ts` counts them. Draw a new fact
  before you write it
- Every other page has limits too: `node site/words.mjs` counts what a reader sees, and [Contributing](CONTRIBUTING.md) says how to write a page.
  A picture that Markdown can't hold goes in `site/src/figures/`, by page and heading. Long background goes in a `<details>`
- A control of the site is a solid fill from the tokens (`.tool`, `.button`, `.pick`, `.switch`, `.field` in `site.css`), in sentence case, with
  no line round it. The outlined ones in capitals are the displays' own and stay on the screens
- `leak.js` is the air leak on the home page: `AIR` is the pressure for each place in the story and `shots` is what the camera shows there.
  Change a line of the story in `home.mjs` and look at what the camera shows beside it, on a phone too. `leak.spec.ts` checks the pairs
- `traffic.js` turns the Earth on the home page and draws what flies round it, on a canvas over `spx-globe` with the camera of `src/ground.ts`.
  Its comments say which numbers of a flight are published and which are judged. The ground is most of the work: it is drawn 30 times a
  second and stands still where a processor has to draw it. A test machine has no graphics card, so a test that needs the ground to turn
  calls `card(page)` first (`orbit.spec.ts`). `horizon.js` draws the edge of the Earth that the home page ends over, and hands it to `traffic.js`
- `assets/earth.webp` is the ground of every globe, and `earth-fine.webp` the one a large globe loads after it. `scripts/earth.py` and
  `scripts/earth-fine.py` make them, and name the pictures and outlines to download first
- Write a number that changes with the scroll as a property (`gauge.value = 14`). As an attribute it costs Chromium 10 ms each time, because
  rules like `:has([value])` make it look at the whole page again
- `site/src/flight.js` moves the screens on the site, while one is in the window. The package itself has no simulation in it
- `src/cli/` reads `dist/meta.json` only, so a new element needs no change there
- `context7.json` tells https://context7.com, an index coding agents search for docs, which folders to read and the rules to give with them

## Rules that are easy to break

- Lengths go through `u()`, colors through `c()`, durations through `m()`. A px or a hex in a component is a bug
- A property comment that starts with "Written by" or "Set from" marks an attribute the parent writes. The checker tells people not to set it
- Lit writes a default `''` as an empty attribute. Give the property `useDefault: true` when CSS asks for `[attr]`
- `armed` is written to the attribute after the event, so read the property in a handler
- An event is sent before the value changes and can be cancelled: `update` on everything a person sets. `spx-globe`'s can't be
- Anything pressed, held or dragged takes `grippable` from `src/base.ts`, or Safari selects a word and starts a text drag
- Words from outside go through `clamp()` or break. `tests/e2e/edges.spec.ts` fills every story with long ones
- Don't name a member after one `HTMLElement` has, such as `title`, `hidden` or `prefix`
- `src/cli` runs on Node 20, so no `Object.groupBy` there

## Where the rest is

- [Decisions](docs/DECISIONS.md): what was tried and what settled it
- [Evidence](docs/EVIDENCE.md): every frame, and what is a guess
- [Spec](openspec/specs/components/spec.md): what it promises
- [Contributing](CONTRIBUTING.md): which tests a change needs
