# Changelog

What changed for people who use Quiet Dark, newest first. Each version's entry is also its GitHub release: the date, a sentence on what it is about, then the lists.

## 0.1.0

29 December 2026

The flight displays of Crew Dragon as 43 web components, measured from photographs, with the source of every value written down.

### New

- 43 elements in 34 pages: the display and its bar, gauges, clocks, timelines, procedures, the Forward View with its attitude math, a globe and a map with a ground track, and the physical keys under the glass.
- 58 tokens as CSS variables, JSON, TypeScript and a Tailwind theme. Each says whether it was measured, inferred, taken from a NASA standard or made up here, and names the frame.
- Commands that take two presses. A button arms, a key sends, and nothing goes out on one touch.
- Eight finished screens to start from, three of them measured against the photograph they follow.
- `npx quietdark`, which prints the design rules, any component and any screen, and checks your files for names that don't exist. `npx quietdark init` gives the same answers to your agent as tools.
- Types for React 19, and guides for Vue, Tailwind and a page with no build.
