# Get started

## Install

```sh
npm install spacex-unofficial-design-system
```

It needs no build step and no framework. The one dependency is Lit, 6 KB of it.

npm can be a version behind these pages. When an element you copied stays empty, install the newest file from [the releases page](https://github.com/andreaskruszakin/SpaceX/releases), with its link in place of the name.

## In a page

```html
<link rel="stylesheet" href="node_modules/spacex-unofficial-design-system/dist/spacex.css">
<script type="module" src="node_modules/spacex-unofficial-design-system/dist/spacex.js"></script>

<body class="spx">
  <spx-readout label="Altitude" value="393.3" unit="km"></spx-readout>
</body>
```

Open it through a server, such as `npx vite`. A browser doesn't load modules from a file you double-click.

`class="spx"` gives the ground, the type and the size of one display px. Add `spx-desk` for a page people use with a mouse: everything is drawn at three quarters.

Everything is dark, as in the cabin. `class="spx spx-white"` turns the page white for reading in daylight, `class="spx spx-system"` follows the light or dark of the reader's system, and `class="spx-dark"` on a box keeps that box dark. [Color](design/color.md#the-white-mode) says when to use which.

Or start from a finished screen. `npx spacex-unofficial-design-system screen` lists them, and this writes one as a whole page. A screen with a command on it brings the two keys that answer it.

```sh
npx spacex-unofficial-design-system screen orbit > orbit.html
```

## With a bundler

```js
import 'spacex-unofficial-design-system/spacex.css';
import 'spacex-unofficial-design-system';
```

To load only what you use, import single files: `import 'spacex-unofficial-design-system/components/gauge.js'`.

The vehicles in three dimensions come in a file of their own, because most pages show none:

```js
import 'spacex-unofficial-design-system/models';
```

Then [`<spx-model name="dragon">`](components/model.md) draws one, and `spx-seat` draws its seats that way too. In a plain page, load `dist/models.js` in a second script tag.

Vite 7 and older lose the globe's picture while you develop, and it draws lines instead. Builds are fine, and so is Vite 8. This keeps the picture:

```js
// vite.config.js
export default { optimizeDeps: { exclude: ['spacex-unofficial-design-system'] } };
```

## React

React 19 sets properties and listens to events on custom elements by itself, so there are no wrappers. Load the types once.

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

Then `bg-spx-surface`, `text-spx-text-soft` and the rest exist, and they follow the variables.

## With an agent

[Install](#install) the package in the project first. `npx` runs the copy it finds there. Without one it downloads the newest version, which may not be the one your screens were built with.

```sh
npx spacex-unofficial-design-system init
```

It writes a short section into `AGENTS.md` and adds an MCP server to `.mcp.json`, so an agent looks a component up before writing it and checks its work after.

```sh
npx spacex-unofficial-design-system check src
```

```text
src/cabin.html:4:7  kind="danger" doesn't exist on <spx-button>. It takes outline, command, halt, pill.
```

These answer the rest: `rules`, `components`, `component <tag>`, `pattern <name>`, `screen <name>` and `tokens`.
