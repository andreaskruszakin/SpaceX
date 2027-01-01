# Questions

## Is this SpaceX's own design system?

No. It is a fan project. SpaceX and NASA didn't make it, don't endorse it and aren't connected to it.

SpaceX has never published its design system. Every value here was read from photographs or from what its engineers said in public.

## What font does SpaceX use?

D-DIN on its website, and most likely Lato on Crew Dragon's flight displays. [Both are free](FONT.md).

- The logo is custom lettering, with no font.
- SpaceX has never named its fonts. Its website's stylesheet loads D-DIN.
- Lato fits the letters in the photographs better than the nine others we tried.
- SpaceX's own [docking simulator](https://iss-sim.spacex.com) loads it.
- Someone who says they used to work there [names it](https://news.ycombinator.com/item?id=28157696).

## How close is it to the real displays?

1016 words, glyphs and edges on ten screens sit 1.3 px from the photographs on average. The worst is 8.2 px off.

[The readings](EVIDENCE.md#how-close-it-is) show each one. A script measures them again after every change.

## Can I use it in my product?

Yes. The Apache License 2.0 covers the code, for commercial work too. It doesn't cover SpaceX's name, logo or trademarks.

Don't make something that looks as if it came from SpaceX. [License and trademarks](TRADEMARKS.md) has the rest.

## Does it work with React, Vue and Tailwind?

Yes, and in plain HTML. React 19 and TypeScript get types, Vue needs one setting, and Tailwind gets a theme. [Get started](START.md) has each.

## Is there a light theme?

Yes, since 0.3.0.

| Class on the page | What it does |
| --- | --- |
| `spx spx-white` | White |
| `spx spx-system` | White or dark, as the reader's system is |

The dark colors are read from photographs, and the white ones are ours. [Color](design/color.md#the-white-mode) says when to use which.

## Can an AI agent build with it?

Yes. `npx spacex-unofficial-design-system init` gives it the rules and seven tools. One of them checks what it wrote. [For agents](START.md#with-an-agent) says how.
