# Questions

## Is this SpaceX's own design system?

No. It is a fan project. SpaceX and NASA didn't make it, don't endorse it and aren't connected to it. SpaceX has never published the design system behind its displays, so every value here was read from photographs or from what its engineers said in public.

## What font does SpaceX use?

On Crew Dragon's flight displays, most likely Lato. SpaceX has never named it. Lato fits the letters in the photographs better than the nine other typefaces we tried, SpaceX's own [docking simulator](https://iss-sim.spacex.com) loads it, and someone who says they used to work there [names it](https://news.ycombinator.com/item?id=28157696). Its website is set in another typeface.

## How close is it to the real displays?

866 words, glyphs and edges on seven screens sit 1.1 px from the photographs on average, on a display 1920 px wide. The worst is 7 px off. [The readings](EVIDENCE.md#how-close-it-is) show each one, and a script measures them again after every change.

## Can I use it in my product?

Yes, the code is under the Apache License 2.0, commercial work included. The license doesn't cover SpaceX's name, logo or trademarks. Build a tank monitor or a game with it, and don't make something that looks as if it came from SpaceX.

## Does it work with React, Vue and Tailwind?

Yes. The elements are web components, so they work in plain HTML and in every framework. React 19 and TypeScript get types, Vue needs one line of settings, and there is a Tailwind theme. [Get started](START.md) has each.

## Why is there no light theme?

A cabin is dark on purpose, and every color was read against that ground. A light theme would be a new design with nothing to measure it against.

## Can an AI agent build with it?

Yes. `npx quietdark init` tells the agents in a project how the system works and gives them seven tools, one of which checks what they wrote. [For agents](START.md#with-an-agent) says how.

## Why is the package called quietdark?

SpaceX's Asher Dunn used the words in 2021: "For the control interfaces, we aim for a 'quiet-dark' philosophy". They are short enough to type in a command, and a package name isn't the place for somebody else's trademark.
