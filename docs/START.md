# Get started

## Install

```sh
npm install spacex-unofficial-design-system
```

No build step and no framework. It brings one dependency, Lit, which is 6 KB.

<details>
<summary>An element you copied stays empty</summary>

npm can be a version behind these pages. Install the newest file from [the releases page](https://github.com/andreaskruszakin/SpaceX/releases), with its link in place of the name.

</details>

## In a page

```html
<link rel="stylesheet" href="node_modules/spacex-unofficial-design-system/dist/spacex.css">
<script type="module" src="node_modules/spacex-unofficial-design-system/dist/spacex.js"></script>

<body class="spx">
  <spx-readout label="Altitude" value="393.3" unit="km"></spx-readout>
</body>
```

Open it through a server, such as `npx vite`. A browser doesn't load modules from a file you double-click.

### Dark or white

| Class | What it does |
| --- | --- |
| `spx` | The dark ground, the type and the size of one display px |
| `spx spx-white` | White, for reading in daylight |
| `spx spx-system` | Follows the light or dark of the reader's system |
| `spx spx-desk` | Everything at three quarters, for a page people use with a mouse |
| `spx-dark` | On a box, keeps that box dark |

[Color](design/color.md#the-white-mode) says when to use which.

### Start from a finished screen

```sh
npx spacex-unofficial-design-system screen orbit > orbit.html
```

This writes a whole page, with the two keys that answer a command when it needs them. Without a name, `screen` lists them all.

## With a bundler

```js
import 'spacex-unofficial-design-system/spacex.css';
import 'spacex-unofficial-design-system';
```

### One element

```js
import 'spacex-unofficial-design-system/components/gauge.js';
```

### The vehicles

```js
import 'spacex-unofficial-design-system/models';
```

[`<spx-model name="dragon">`](components/model.md) draws one, and `spx-seat` gets its seats from there too. In a plain page, load `dist/models.js` in a second script tag.

<details>
<summary>The globe shows lines in Vite 7 or older</summary>

It loses the globe's picture while you develop. Builds are fine, and so is Vite 8. This keeps the picture:

```js
// vite.config.js
export default { optimizeDeps: { exclude: ['spacex-unofficial-design-system'] } };
```

</details>

## React

React 19 works with the elements as they are. Import the types once.

```tsx
import 'spacex-unofficial-design-system';
import type {} from 'spacex-unofficial-design-system/react';

export const Pressure = ({ psia, onTrim }: { psia: number; onTrim: (value: number) => void }) => (
  <>
    <spx-gauge label="Cabin" unit="psia" value={psia} min={0} max={20} warningLow={12} cautionLow={13.9} />
    <spx-stepper label="Trim" value={0} onupdate={(event) => onTrim(event.detail.value)} />
  </>
);
```

Events keep their lower case: `onupdate`, `onexecute`.

## Vue

Vue needs one setting, which leaves the `spx-` tags to the browser.

```js
// vite.config.js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('spx-') } } });
```

```html
<spx-stepper label="Trim" :value="trim" @update="trim = $event.detail.value"></spx-stepper>
```

## Tailwind

```css
@import 'tailwindcss';
@import 'spacex-unofficial-design-system/tailwind.css';
```

This adds `bg-spx-surface`, `text-spx-text-soft` and a class for each of the other [tokens](TOKENS.md). They follow the CSS variables.

## With an agent

[Install](#install) the package in the project first.

```sh
npx spacex-unofficial-design-system init
```

Your agent now looks a component up before it writes one. Afterwards it checks its work:

```sh
npx spacex-unofficial-design-system check src
```

```text
src/cabin.html:4:7  kind="danger" doesn't exist on <spx-button>. It takes outline, command, halt, pill.
```

It can also ask for `rules`, `components`, `component <tag>`, `pattern <name>`, `screen <name>` and `tokens`.

<details>
<summary>What init writes, and which version runs</summary>

It adds a short section to `AGENTS.md` and an MCP server to `.mcp.json`.

`npx` runs the copy it finds in the project. Without one it downloads the newest version, which may not be the one your screens were built with.

</details>
