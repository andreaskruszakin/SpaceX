# How the numbers are made

There are two sets, and the first is the one that matters here.

## How close it is

`pnpm fidelity` draws three of the example screens in a browser, reads where their parts landed, and compares them with the same points read
off photographs of the real displays. The readings are in `fidelity/`, with the photograph each one came from. A point counts as close
when it is within 5 pixels on a screen 1,920 wide. `node fidelity/run.mjs --write` puts the result in the README.

What it can't tell you: a photograph of a screen carries the lens, the angle and the exposure. Positions come out of that well and colors
don't, so the comparison is of positions and sizes only. `docs/EVIDENCE.md` says how each color was read.

## What a page pays

`node bench/run.mjs 9`, then `node bench/report.mjs`.

- Four systems draw the same three things: a button, four tabs and a warning. `bench/systems.mjs` has the four pages. Each loads its system
  the way that system's readme says to, with only those parts where the system lets you choose.
- The phone is 412 by 839, its processor is slowed four times, and the line is 400 ms there and back at 50 KB a second.
- **Drawn after** runs from pressing Enter until all three things have a shape on the screen. Text may still be in a stand-in typeface.
- **Downloaded** is everything that came down, compressed, with typefaces and requests to a system's own servers. Porsche's and Astro's
  typefaces come from the internet, so their numbers depend on those servers too.
- The systems take turns, and each round starts with the next one. The table shows the middle round. `rows.jsonl` has every round, with the
  load of the machine beside it, and `setup.json` has the versions.

Carbon was left out. Its typeface installs apart from its web components, and a page without it would have looked lighter than anybody's
real one.
