# Get started

## Install

```sh
npm install https://github.com/andreaskruszakin/spacex-unofficial-design-system/releases/download/v0.3.0/quietdark-0.3.0.tgz
```

It needs no build step and no framework. The one dependency is Lit, 6 KB of it.

## In a page

```html
<link rel="stylesheet" href="node_modules/quietdark/dist/quietdark.css">
<script type="module" src="node_modules/quietdark/dist/quietdark.js"></script>

<body class="qd">
  <qd-readout label="Altitude" value="393.3" unit="km"></qd-readout>
</body>
```

Open it through a server, such as `npx vite`. A browser doesn't load modules from a file you double-click.

`class="qd"` gives the ground, the type and the size of one display px. Add `qd-desk` for a page people use with a mouse: everything is drawn at three quarters.

Or start from a finished screen. `npx quietdark screen` lists eight, and this writes one as a whole page:

```sh
npx quietdark screen orbit > orbit.html
```

## With a bundler

```js
import 'quietdark/quietdark.css';
import 'quietdark';
```

To load only what you use, import single files: `import 'quietdark/components/gauge.js'`.

Vite 7 and older lose the globe's picture while you develop, and it draws lines instead. Builds are fine, and so is Vite 8. This keeps the picture:

```js
// vite.config.js
export default { optimizeDeps: { exclude: ['quietdark'] } };
```

## React

React 19 sets properties and listens to events on custom elements by itself, so there are no wrappers. Load the types once.

```tsx
import 'quietdark';
import type {} from 'quietdark/react';

export const Pressure = ({ psia, onTrim }: { psia: number; onTrim: (value: number) => void }) => (
  <>
    <qd-gauge label="Cabin" unit="psia" value={psia} min={0} max={20} warningLow={12} cautionLow={13.9} />
    <qd-stepper label="Trim" value={0} onupdate={(event) => onTrim(event.detail.value)} />
  </>
);
```

Events keep their lower case: `onupdate`, `onexecute`.

## Vue

```js
// vite.config.js
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('qd-') } } });
```

```html
<qd-stepper label="Trim" :value="trim" @update="trim = $event.detail.value"></qd-stepper>
```

## Tailwind

```css
@import 'tailwindcss';
@import 'quietdark/tailwind.css';
```

Then `bg-qd-surface`, `text-qd-text-soft` and the rest exist, and they follow the variables.

## With an agent

[Install](#install) the package in the project first. `npx` runs the copy it finds there. The package isn't on npm, so without that copy these commands have nothing to run.

```sh
npx quietdark init
```

It writes a short section into `AGENTS.md` and adds an MCP server to `.mcp.json`, so an agent looks a component up before writing it and checks its work after.

```sh
npx quietdark check src
```

```text
src/cabin.html:4:7  kind="danger" doesn't exist on <qd-button>. It takes outline, command, halt, pill.
```

Six commands answer the rest: `rules`, `components`, `component <tag>`, `pattern <name>`, `screen <name>` and `tokens`.
