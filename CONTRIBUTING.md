# Contributing

Bug reports, better photographs, ideas and pull requests are welcome. Send a small fix straight away. For anything bigger, [open an issue](https://github.com/andreaskruszakin/SpaceX/issues/new/choose) first so we agree on the shape before you build it.

One person maintains this.

## The most useful thing you can send

A better photograph. The values here were read from sixteen pictures and a video, some taken from the side and some with glare on the glass. If you know a public one that shows a screen flat, sharp or in motion, [send the link](https://github.com/andreaskruszakin/SpaceX/issues/new?template=measurement.yml). Please link and don't upload: the photographs belong to the people who took them, and none is in this repository.

If you worked on the real displays, send only what your employer lets you share.

## Get it running

You need Node 24 and pnpm. The published package runs on Node 20, but building this repo doesn't. Fork the repo, then:

```sh
git clone https://github.com/<you>/SpaceX.git
cd SpaceX
pnpm install
pnpm site
pnpm dev
```

Open http://127.0.0.1:4177. That is the documentation, with every component live. http://127.0.0.1:4177/examples/orbit is one screen alone. After a change, run `pnpm site` again and refresh.

## Where things are

```
src/
  tokens/      every value, with where it was read. CSS, JSON, Tailwind and the docs are written from here
  components/  the elements, one file for each family
  flight/      the math behind them: the camera, the orbit, the clock, and the two steps of a command
  icons/       the glyphs, drawn for this package on a 32 px grid
  cli/         the spacex-unofficial-design-system command, the checker and the agent's tools
docs/
  components/  a page per component. Its examples are the stories the tests run
  design/      the rules: color, type, layout, commands, words
  patterns/    what several elements do together: a command, an alert, a procedure
  EVIDENCE.md  every frame, and what was read from it
examples/      ten whole screens
fidelity/      how each photograph is laid flat, the positions read from it, and the scripts that read and compare
scripts/       the build. meta.mjs turns the source and the pages into what the checker, the agent and the site read
assets/        the mark, the Earth, the GIF and the chart in the README
site/          the documentation site
bench/         what a page pays to load this, beside three other systems
film/          draws the film frame by frame. Its master is in exports/, through Git LFS
tests/         unit tests, and e2e/ for the browser
openspec/      the spec: what the package promises, as scenarios
```

A component's attributes are described once, in its source. The page, the React types, the checker and the agent's tools are all written from that comment, so a sentence you change there changes everywhere.

## Add or change a component

1. Write or change the element in `src/components/`. Its values come from tokens, and its lengths go through `u()`.
2. Give every attribute a comment. That comment is the documentation.
3. Write its page in `docs/components/`, in the order the other pages have: when to use it and what to use instead, examples, one right and one wrong, accessibility, where it comes from.
4. Run `pnpm build`. If the page and the source disagree, it says so.
5. Run the tests. Every example on the page is now tested in Chromium, Firefox and WebKit: it draws, it passes axe, and it holds a long name, one unbroken word and right-to-left text.

## Write a page

A page shows first and says little. `node site/words.mjs` counts the words of every page after `pnpm site`, and the tests hold the limits.

| Text | Most words |
| --- | --- |
| The sentence under the title | 18 |
| A paragraph | 24 |
| A line of a list | 18 |
| A component's page, without its code and tables | 130 |

- Draw it before you write it. A live element, a pair of right and wrong, a bar or a drawing goes in the page or in `site/src/figures/`.
- A heading that says it needs no sentence under it.
- State the fact, the number or the action, once, in everyday words. Leave out what the picture beside it shows.
- Leave out the reason, unless somebody would do it wrong without it.
- No sayings, no pairs of sentences that mirror each other, and no closing line that sums up. "A limit is a line you stay behind. A target is one you want to reach." became "`target` adds a green mark to aim for."
- A thing doesn't know, want or wait. A gauge has a number, and it never "knows where it has got to".
- How something was measured goes in a `<details>` with a short `<summary>`, in the same file. GitHub folds it too.

In "Use it for", write one line of at most 12 words. In "Use something else when", write the case in at most 8 words, then the element to use: "- No limits to show. Use `spx-readout`." The site draws that element beside the case.

## Change a value

Say where the new one comes from. Each token has a `basis`: `measured`, `inferred`, `standard` or `ours`. Change it together with its `evidence`, then run `pnpm fidelity` and put the numbers before and after in the pull request.

## Run the tests your change needs

| You changed | Run |
| --- | --- |
| Anything | `pnpm typecheck` and `pnpm build && pnpm test`, about 15 seconds together |
| A component | `pnpm e2e tests/e2e/stories.spec.ts tests/e2e/edges.spec.ts` |
| How something is pressed, dragged or reached with keys | `pnpm e2e tests/e2e/keyboard.spec.ts tests/e2e/pointer.spec.ts tests/e2e/touch.spec.ts` |
| A size, a position or an example screen | `pnpm fidelity` |
| The site or a page | `pnpm site`, then `pnpm e2e tests/e2e/site.spec.ts tests/e2e/frame.spec.ts tests/e2e/touch.spec.ts` |
| What the package holds | `pnpm check:pack` |

The browser tests run on [Bonker](https://usebonker.dev), which takes Playwright files as they are and uses the browsers Playwright installs. Get those once: `pnpm exec playwright install chromium firefox webkit`.

## A good pull request

- It does one thing, and its first lines say what was wrong for someone who uses it.
- A bug fix comes with a test that fails without it.
- A change you can see comes with a picture before and after.
- A change to a value names the photograph.
- A change someone using it would notice gets a line under Unreleased in [the changelog](docs/CHANGELOG.md).
- A change to how something behaves updates [the spec](openspec/specs/components/spec.md).

## What won't change

These are settled. A pull request that goes against one will be turned down, so open an issue first if you think one is wrong.

| Decision | Why |
| --- | --- |
| The SpaceX logo only beside "Unofficial", on the website and in the README. No NASA logo, and no photograph that belongs to SpaceX | It is a fan project, and it says so. Those belong to somebody else |
| A command that reaches the craft takes two presses | That is how the real one works, and the rule is the most useful thing in here |
| The flight colors are dark, and the white mode never changes one of them | They were read off photographs. The white values are ours |
| Every value says where it came from | Without that this is one more set of dark blue cards |
| No sound and no motion for decoration | A quiet screen is the idea |
| Lit is the only dependency | The package has to be easy to say yes to |

[Decisions](docs/DECISIONS.md) has the rest, with the reason for each.

## Written with an agent?

Fine. Most of this was, and [AGENTS.md](AGENTS.md) has the commands and the map it needs. Say so in the pull request. Read and run what it wrote before you send it, because you're the one answering for it in the review.

## License

What you send is licensed under the [Apache License 2.0](LICENSE), like the rest of the project.
