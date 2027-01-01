# Getting help

- **How do I start?** [Get started](docs/START.md) has a plain page, a bundler, React, Vue and Tailwind.
- **Which element do I need?** Follow the tree in [the design rules](docs/DESIGN.md).
- **Everything is huge.** Put `spx-desk` on the body, for a page people use with a mouse.
- **The page is white or the font is wrong.** Load `spacex-unofficial-design-system/spacex.css` and put `class="spx"` on the body.
- **An attribute does nothing.** `npx spacex-unofficial-design-system check src` finds tags, attributes, values and variables that don't exist.
- **A value looks wrong next to a photograph.** [Where the values come from](docs/EVIDENCE.md) says how each was read.
- **You have a better photograph.** [Tell us](https://github.com/andreaskruszakin/SpaceX/issues/new?template=measurement.yml).
- **Something else is broken.** [Open an issue](https://github.com/andreaskruszakin/SpaceX/issues/new/choose).

<details>
<summary>How sizes work</summary>

Lengths are counted in display px, and `--spx-u` is the size of one. Inside `spx-display` the screen scales itself.

`npx spacex-unofficial-design-system components` lists every element.

</details>
