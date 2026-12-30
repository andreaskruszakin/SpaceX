# Getting help

- **How do I start?** [Get started](docs/START.md) covers a plain page, a bundler, React, Vue and Tailwind.
- **Which element do I need?** [The design rules](docs/DESIGN.md) have a tree that ends in one, and `npx spacex-unofficial-design-system components`
  lists all 44.
- **Everything is huge, or tiny.** Lengths are counted in display px, and `--spx-u` is the size of one. Put `spx-desk` on the body
  for a page people use with a mouse. Inside `spx-display` the screen scales itself.
- **The page is white or the font is wrong.** Load `spacex-unofficial-design-system/spacex.css` and put `class="spx"` on the body.
- **An attribute does nothing.** `npx spacex-unofficial-design-system check src` finds tags, attributes, values and variables that don't exist.
- **A value looks wrong next to a photograph.** [Where the values come from](docs/EVIDENCE.md) says how each one was read. If you
  have a better photograph, [tell us](https://github.com/andreaskruszakin/spacex-unofficial-design-system/issues/new?template=measurement.yml).
- **Something else is broken.** [Open an issue](https://github.com/andreaskruszakin/spacex-unofficial-design-system/issues/new/choose).
