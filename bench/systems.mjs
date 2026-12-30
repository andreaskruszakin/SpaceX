// The four systems and the page each one gets: a button, four tabs with one picked, and a warning. Every page loads its system
// the way that system's own readme says to, with only these parts where it lets you choose.
import { cpSync } from 'node:fs';

const words = ['Orbit', 'Vehicle', 'Procedures', 'Settings'];

export const systems = [
  {
    id: 'spacex-unofficial-design-system',
    name: 'SpaceX Unofficial',
    entry: `import 'spacex-unofficial-design-system/spacex.css'; import 'spacex-unofficial-design-system/components/button.js'; import 'spacex-unofficial-design-system/components/bar.js'; import 'spacex-unofficial-design-system/components/tab.js'; import 'spacex-unofficial-design-system/components/status.js';`,
    body: `<main class="spx"><spx-button>Halt</spx-button><spx-bar value="0">${words.map((word, i) => `<spx-tab value="${i}" label="${word}" icon="orbit"></spx-tab>`).join('')}</spx-bar><spx-alert status="warning">Cabin pressure is low</spx-alert></main>`,
    parts: ['spx-button', 'spx-tab', 'spx-alert'],
  },
  {
    id: 'astro',
    name: 'Astro UXDS',
    package: '@astrouxds/astro-web-components@8.0.1',
    copy: (from, to) => cpSync(`${from}/@astrouxds/astro-web-components/dist/astro-web-components`, `${to}/astro`, { recursive: true }),
    head: `<link rel="preconnect" href="https://fonts.gstatic.com"><link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="astro/astro-web-components.css"><script type="module" src="astro/astro-web-components.esm.js"></script>`,
    body: `<main><rux-button>Halt</rux-button><rux-tabs id="t">${words.map((word, i) => `<rux-tab id="t${i}" ${i ? '' : 'selected'}>${word}</rux-tab>`).join('')}</rux-tabs><rux-notification open status="critical" message="Cabin pressure is low"></rux-notification></main>`,
    parts: ['rux-button', 'rux-tab', 'rux-notification'],
  },
  {
    id: 'porsche',
    name: 'Porsche Design System',
    package: '@porsche-design-system/components-js@4.12.0',
    entry: `import '@porsche-design-system/components-js/index.css';`,
    copy: (from, to) => cpSync(`${from}/@porsche-design-system/components-js/index.js`, `${to}/porsche.js`),
    head: `<script src="porsche.js"></script>`,
    body: `<main><p-button>Halt</p-button><p-tabs-bar active-tab-index="0">${words.map((word) => `<button type="button">${word}</button>`).join('')}</p-tabs-bar><p-inline-notification heading="Cabin pressure is low" state="error"></p-inline-notification></main><script>porscheDesignSystem.load()</script>`,
    parts: ['p-button', 'p-tabs-bar', 'p-inline-notification'],
  },
  {
    id: 'webawesome',
    name: 'Web Awesome',
    package: '@awesome.me/webawesome@3.16.0',
    entry: `import '@awesome.me/webawesome/dist/styles/webawesome.css'; import '@awesome.me/webawesome/dist/components/button/button.js'; import '@awesome.me/webawesome/dist/components/tab-group/tab-group.js'; import '@awesome.me/webawesome/dist/components/tab/tab.js'; import '@awesome.me/webawesome/dist/components/callout/callout.js';`,
    body: `<main><wa-button>Halt</wa-button><wa-tab-group active="t0">${words.map((word, i) => `<wa-tab panel="t${i}">${word}</wa-tab>`).join('')}</wa-tab-group><wa-callout variant="danger">Cabin pressure is low</wa-callout></main>`,
    parts: ['wa-button', 'wa-tab', 'wa-callout'],
  },
];
