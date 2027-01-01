// Writes DESIGN.md, the file an agent reads when it has nothing else, in the format of https://github.com/google-labs-code/design.md.
// The values come from src/tokens, the rules from docs/DESIGN.md, docs/design and docs/components, and the plain HTML and CSS from
// scripts/design/plain.css and PARTS below. tests/e2e/design-md.spec.ts holds those parts against the elements they stand for.
import { readFileSync } from 'node:fs';

/** What only the cabin and two instruments use. This file builds neither. */
const LEFT_OUT = ['sky', 'bezel', 'bezel-edge', 'guard'];
const FONTS = 'https://fonts.googleapis.com/css2?family=Barlow:wght@600&family=Lato:wght@300;400;700&display=swap';

/** The parts as tokens, in the format's own words. It has no name for a border, so a line is a part with a height. */
const COMPONENTS = {
  window: { backgroundColor: '{colors.void}' },
  display: { backgroundColor: '{colors.canvas}', textColor: '{colors.text}', typography: '{typography.body}', width: '1920px', height: '1080px' },
  'display-frame': { backgroundColor: '{colors.line-strong}', height: '{spacing.line-frame}' },
  strip: { backgroundColor: '{colors.canvas}', height: '{spacing.top}' },
  divider: { backgroundColor: '{colors.line-soft}', height: '{spacing.line-control}' },
  bar: { backgroundColor: '{colors.bar}', textColor: '{colors.text-soft}', height: '{spacing.bar}' },
  'bar-next': { backgroundColor: '{colors.raised}', textColor: '{colors.text}' },
  'readout-label': { textColor: '{colors.text-soft}', typography: '{typography.label}' },
  'readout-value': { textColor: '{colors.text}', typography: '{typography.readout}' },
  'readout-rate': { textColor: '{colors.rate}' },
  'readout-nominal': { textColor: '{colors.nominal}' },
  'readout-caution': { textColor: '{colors.caution}' },
  'readout-warning': { textColor: '{colors.warning-text}' },
  'gauge-arc': { backgroundColor: '{colors.fill}', size: '196px' },
  'gauge-well': { backgroundColor: '{colors.well}', textColor: '{colors.text}' },
  'level-track': { backgroundColor: '{colors.line-soft}', height: '12px' },
  panel: { backgroundColor: '{colors.surface}', textColor: '{colors.text}', rounded: '{rounded.none}', padding: '{spacing.inset}' },
  button: { backgroundColor: '{colors.surface}', textColor: '{colors.text}', typography: '{typography.label}', rounded: '{rounded.control}', height: '72px', padding: '8px 28px' },
  'button-outline': { backgroundColor: '{colors.line}', height: '{spacing.line-control}' },
  'button-hover': { backgroundColor: '{colors.field}' },
  'button-pressed': { backgroundColor: '{colors.raised}' },
  'button-selected': { backgroundColor: '{colors.primary}', textColor: '{colors.text-invert}' },
  'button-disabled': { backgroundColor: '{colors.canvas}', textColor: '{colors.text-faint}' },
  key: { backgroundColor: '{colors.key}', textColor: '{colors.legend}', width: '136px', height: '124px' },
  'alert-warning': { backgroundColor: '{colors.surface}', textColor: '{colors.text}', height: '{spacing.target}' },
  'alert-warning-edge': { backgroundColor: '{colors.warning}', width: '{spacing.line-active}' },
  'alert-caution-edge': { backgroundColor: '{colors.caution}', width: '{spacing.line-active}' },
  'icon-degraded': { textColor: '{colors.degraded}' },
};

/** The text under one heading of a page, up to the next heading of its kind. */
const section = (text, name) => {
  const [, after] = text.split(new RegExp(`^#{2,3} ${name.replace(/[?+.]/g, '\\$&')}\n`, 'm'));
  if (after === undefined) throw new Error(`No heading "${name}"`);
  return after.split(/^#{1,3} /m)[0];
};

/** Each part in plain HTML. The names of the classes are the names of the elements in the package. */
const parts = (icons) => {
  const icon = (name) => `<svg viewBox="0 0 32 32" aria-hidden="true">${icons[name].replace(/\d+\.\d{3,}/g, (number) => String(Number(Number(number).toFixed(2))))}</svg>`;
  return {
    readout: `<div class="spx-readout"><span class="label">Altitude</span><span class="value">393.3<span class="unit">km</span></span></div>
<div class="spx-readout" data-status="caution"><span class="label">Cabin pressure</span><span class="value">13.20<span class="unit">psia</span></span></div>
<div class="spx-readout heading"><span class="label">Active phase</span><span class="value">Deorbit Coast</span></div>`,
    gauge: `<div class="spx-gauge" style="--share: 0.74" role="meter" aria-label="Cabin pressure" aria-valuemin="0" aria-valuemax="20" aria-valuenow="14.7" aria-valuetext="14.70 psia">
  <svg viewBox="-98 -98 196 196" aria-hidden="true"><circle class="track" r="93.3" pathLength="360"/><circle class="arc" r="93.3" pathLength="360"/><path class="end" d="M0 -88.8V-97.8"/><path class="limit" style="--at: 0.85" d="M0 -88.8V-97.8"/><path class="needle" d="M0 -79.3V-97.8"/></svg>
  <span class="label">Pressure</span><span class="number">14.70</span><span class="unit">psia</span>
</div>`,
    level: `<div class="spx-level" style="--share: 0.27" data-status="caution"><span class="label">Battery 2 charge</span><span class="number">27%</span><div class="track" role="meter" aria-label="Battery 2 charge" aria-valuenow="27"></div></div>`,
    panel: `<section class="spx-panel">
  <h2 data-status="caution">${icon('active')}Crew Interrupt Conditions</h2>
  <dl>
    <div class="spx-row"><dt>30° sustained attitude error</dt><dd>FAR FIELD POINTING</dd></div>
    <div class="spx-row"><dt>600°/m attitude rate</dt><dd>FAR FIELD POINTING</dd></div>
  </dl>
</section>`,
    button: `<button class="spx-button">Reset</button>
<button class="spx-button command" aria-pressed="false">${icon('command')}Initiate suit leak check</button>
<button class="spx-key" data-action="cancel">Cancel</button><button class="spx-key" data-action="execute">Execute</button>`,
    alert: `<button class="spx-alert" data-status="warning">${icon('emergency')}<span>Cabin temperature high</span><time>14:31:09</time></button>
<button class="spx-alert seen" data-status="caution">${icon('interrupt')}<span>Loop A flow low</span><time>14:22:40</time></button>`,
    display: `<body class="spx">
  <main class="spx-display" aria-label="Orbit">
    <div class="spx-frame">
      <header class="spx-strip">
        <div class="spx-readout heading"><span class="label">Active phase</span><span class="value">Deorbit Coast</span></div>
        <div class="numbers">
          <div class="spx-readout"><span class="label">Altitude</span><span class="value">393.3<span class="unit">km</span></span></div>
          <div class="spx-readout"><span class="label">Apogee</span><span class="value">416.2<span class="unit">km</span></span></div>
        </div>
      </header>
      <div><!-- The middle: one subject --></div>
    </div>
    <footer class="spx-bar"><!-- The bar, below --></footer>
  </main>
</body>`,
    bar: `<footer class="spx-bar">
  <div class="places">
    <nav aria-label="Screens"><a href="#orbit" aria-label="Orbit" aria-current="page">${icon('orbit')}</a><a href="#vehicle" aria-label="Vehicle">${icon('vehicle')}</a><a href="#settings" aria-label="Settings">${icon('settings')}</a></nav>
    <div class="spx-readout fine"><span class="label">Current state</span><span class="value">Far Field Pointing</span></div>
  </div>
  <div class="next" role="status"></div>
  <div class="spx-readout fine"><span class="label">Pointing mode</span><span class="value">Sun + GEO</span></div>
  <time>79/14:23:55Z</time>
</footer>`,
  };
};

/** A press arms a command, and Execute sends it. */
const COMMAND = `let armed, timer;
const release = () => { clearTimeout(timer); armed?.setAttribute('aria-pressed', 'false'); armed = undefined; };
document.addEventListener('click', ({ target }) => {
  const command = target.closest('.spx-button:is(.command, .halt)');
  const key = target.closest('.spx-key');
  if (!command && !key) return;
  const waiting = armed;
  release();
  if (key?.dataset.action === 'execute') waiting?.dispatchEvent(new CustomEvent('execute', { bubbles: true }));
  if (command && command !== waiting) { armed = command; command.setAttribute('aria-pressed', 'true'); timer = setTimeout(release, 30000); }
});`;

const block = (language, text) => `\`\`\`${language}\n${text}\n\`\`\``;
/** \`discovery7, ALTITUDE over 393.3km\` is too long beside a value. The name of the picture is enough, and docs/TOKENS.md has the rest. */
const short = ({ basis, evidence }) => `${basis}, ${evidence.split(/[,;:] |\. (?=[A-Z])/)[0]}`;

export const designMd = ({ root, tokens, icons }) => {
  const { homepage, version } = JSON.parse(readFileSync(`${root}package.json`, 'utf8'));
  const at = homepage.replace(/\/$/, '');
  const colors = Object.entries(tokens.color).filter(([name]) => !LEFT_OUT.includes(name));
  const value = (category, name) => tokens[category][name].value;

  // The rules. Each is a part of a page in docs, and a change there that this file can't follow stops the build.
  const read = (file) => readFileSync(`${root}docs/${file}.md`, 'utf8').replace(/<details>[\s\S]*?<\/details>\n*/g, '').trim();
  /** A section of a page. `swap` is what reads differently without the package: \`[from, to]\`, and each \`from\` has to be there. */
  const rule = (file, name, swap = []) =>
    swap.reduce((text, [from, to]) => {
      if (!text.includes(from)) throw new Error(`docs/${file}.md, "${name}" no longer says "${from}". Change scripts/design.mjs with it`);
      return text.replace(from, to);
    }, section(read(file), name)).replace(/\n{3,}/g, '\n\n').trim();
  /** Leaves out the rows of a table about a part this file doesn't have. */
  const without = (text, rows) =>
    rows.reduce((left, row) => {
      if (!left.includes(`| ${row}`)) throw new Error(`No row about "${row}" any more. Change scripts/design.mjs with it`);
      return left.split('\n').filter((line) => !line.startsWith(`| ${row}`)).join('\n');
    }, text);
  /** The first line of a page. A link to a file beside it leads nowhere from here, so its words stay and the link goes. */
  const lead = (file) => read(file).split('\n\n')[1].replace(/\[([^\]]+)\]\((?!https:|#)[^)]*\)/g, '$1');
  const under = (title, file, swap) => `### ${title}\n\n${rule(file, title, swap)}`;

  // The stylesheet, cut by the comments on top of each part, with the lengths as numbers.
  const css = Object.fromEntries(
    readFileSync(`${root}scripts/design/plain.css`, 'utf8')
      .replace(/var\(--spx-(size|space|line|shape)-([\w-]+)\)/g, (_, category, name) => value(category, name))
      .split(/^\/\* (?=\w+ \*\/$)/m).slice(1).map((text) => [text.slice(0, text.indexOf(' ')), text.slice(text.indexOf('\n') + 1).trim()]),
  );
  const html = parts(icons);
  const variables = `:root {
  --spx-u: 1px;
  --spx-font-family: ${value('font', 'family')};
${colors.map(([name, token]) => `  --spx-color-${name}: ${token.value};`).join('\n')}
${Object.entries(tokens.motion).map(([name, token]) => `  --spx-motion-${name}: ${token.value};`).join('\n')}
}`;

  const type = (name, weight, leading, more = '') => `  ${name}: # ${short(tokens.size[name])}\n    fontFamily: Lato\n    fontSize: ${value('size', name)}px\n    fontWeight: ${value('font', weight)}\n    lineHeight: ${leading}${more}`;
  const move = (name, curve = value('motion', 'ease')) => `  ${name}: # ${short(tokens.motion[name])}\n    duration: ${value('motion', name)}\n    timingFunction: ${curve}`;
  const lengths = (category, names) => names.map((name) => `  ${{ space: '', line: 'line-', shape: '' }[category]}${name}: ${value(category, name)}px # ${short(tokens[category][name])}`);

  const front = `---
version: alpha
name: SpaceX Unofficial Design System
description: Unofficial. Dark flight displays for status and control screens, rebuilt by a fan from photographs of Crew Dragon. It does not describe spacex.com.
colors:
  primary: "${value('color', 'text')}" # the same white as text
${colors.map(([name, token]) => `  ${name}: "${token.value}" # ${short(token)}`).join('\n')}
typography:
${[type('display', 'light', 1), type('readout', 'regular', 1), type('title', 'regular', 1.1), type('heading', 'bold', 1.15), type('body', 'regular', 1.4), type('label', 'regular', 1.2, '\n    letterSpacing: 0.02em'), type('fine', 'regular', 1.2, '\n    letterSpacing: 0.02em')].join('\n')}
rounded:
  none: 0px # ours, a panel has square corners
  control: ${value('shape', 'control')}px # ${short(tokens.shape.control)}
spacing:
${[...lengths('space', Object.keys(tokens.space)), ...lengths('line', Object.keys(tokens.line)), ...lengths('shape', ['chamfer', 'target', 'bar', 'top'])].join('\n')}
motion:
${[...['press', 'change', 'glide', 'arrive', 'enter', 'leave'].map((name) => move(name)), move('flash-slow', 'steps(1, end)')].join('\n')}
components:
${Object.entries(COMPONENTS).map(([name, lines]) => `  ${name}:\n${Object.entries(lines).map(([key, text]) => `    ${key}: ${/^\{/.test(text) ? `"${text}"` : text}`).join('\n')}`).join('\n')}
---`;

  return `${front}

# SpaceX Unofficial Design System

This file is unofficial. A fan rebuilt the flight displays of Crew Dragon from photographs, and these are the values and the rules.
SpaceX and NASA did not make or approve it. It does not describe spacex.com.

Use it for a screen that shows the state of something and lets a person act on it. You need no package: the HTML and CSS are under [Components](#components).

The comment beside a value says where it comes from. \`measured\` and \`inferred\` values were read from a photograph, \`standard\` is NASA-STD-3001, and \`ours\` is a choice of this project. A name such as \`discovery7\` is a photograph on [this list](${at}/evidence/photographs/).

## Overview

${rule('DESIGN', 'Color').split('\n')[0].slice(2)}

${rule('design/layout', 'The parts of a screen', [['`slot="top"`', 'Strip'], ['`spx-strip`: where', 'Where'], ['`slot="bar"`', 'Bar'], ['`spx-bar`, 5', '5']]).split('\n\n')[0]}

${lead('design/layout')}

## Colors

${lead('design/color')}

${rule('design/color', 'What each color means').split('\n\n').slice(0, 2).join('\n\n')}

${[under('Green is for an error', 'design/color'), under('A word or a glyph beside a color', 'design/color'), under('What is selected is white', 'design/color'), under('Text', 'design/color')].join('\n\n')}

## Typography

${lead('design/type')}

${[under('Seven sizes', 'design/type').split('\n\n```')[0], under('Bold for commands and answers', 'design/type'), under('Capitals for a label, never for a sentence', 'design/type', [['Write the attribute in ordinary case: `label="Active phase"`. The component sets the capitals, 0.02em apart.', 'Write the HTML in ordinary case. The class `label` sets the capitals, 0.02em apart.']]), under('The unit is part of the number', 'design/type', [['Set it with `unit`. It', 'It']]), under('A minus as wide as a digit', 'design/type')].join('\n\n')}

## Layout

${[under('One unit for every length', 'design/layout', [['`class="spx"` on a page', '\`.spx\` on a page'], ['`class="spx spx-desk"`', '`.spx` with `--spx-u: 0.75px`'], ['Inside `spx-display`', 'Inside `.spx-display`'], ['`spx-display` never', '`.spx-display` never']]).split('\n\n```')[0], rule('design/layout', 'One unit for every length').split('```\n\n')[1].replace('`spx-display`', '`.spx-display`'), under('Space', 'design/layout'), under('Things you press', 'design/layout')].join('\n\n')}

## Elevation & Depth

${without(rule('design/color', 'One panel deep', [['The bottom bar, the phase rail, the dock and the trays', 'The bottom bar'], ['Around the ring of the Forward View | Panels', 'A button under the pointer | Panels']]), ['`sky`'])}

## Shapes

${rule('design/layout', 'The parts of a screen').split('\n\n')[1]}

| Shape | px | Use |
| --- | --- | --- |
${[['line', 'hair'], ['line', 'control'], ['line', 'frame'], ['line', 'active'], ['shape', 'control'], ['shape', 'chamfer']].map(([category, name]) => `| ${category === 'line' ? `Line, \`${name}\`` : `\`${name}\``} | ${value(category, name)} | ${tokens[category][name].use} |`).join('\n')}

${under('One of your own', 'components/icon').replace('One of your own', 'A glyph of your own')}

## Motion & Micro-interaction

${lead('design/motion')}

${rule('design/motion', 'The needle glides, the number is there at once').split('\n\n```')[0]}

${without(rule('design/motion', 'What moves, and for how long', [['A needle, a bar, a ring, a ball, the marks of the Forward View, the craft on the globe', 'A needle, a bar, a ring']]).split('\n\n')[0], ['The marker of a tab', 'The hooks', 'A vehicle', 'A tray', 'A dialog'])}

${under('What stands still', 'design/motion')}

## Voice & Content Strategy

${lead('design/words')}

${[under('Labels name the quantity', 'design/words', [['The component sets', 'The class `label` sets']]), under('Buttons start with the verb', 'design/words'), under('One action per step', 'design/words'), under('Alerts name the system first', 'design/words'), under('Numbers keep their shape', 'design/words', [['A rate in the Forward View', 'A turning rate']])].join('\n\n')}

## Components

Each class has the name of the element in the npm package. Put the styles in one stylesheet, in this order, and use no other library.

### The page

${block('html', `<link rel="stylesheet" href="${FONTS}">`)}

${block('css', `${variables}\n${css.page}`)}

### Display and strip

One whole screen. It fills the window at 16 by 9.

${block('css', css.display)}

${block('html', html.display)}

### Bar

${rule('components/bar', 'Use it for')}
- Write in \`next\` what starts by itself soon. Leave it empty at other times.

${block('css', css.bar)}

${block('html', html.bar)}

### Readout

${summary(read('components/readout'))}

${block('css', css.readout)}

${block('html', html.readout)}

### Gauge and level

- A value with limits that matter is a gauge. A share of something full is a level.
- \`--share\` is how far the value is from the minimum to the maximum, 0 to 1. \`--at\` is the same for a limit.
- Set \`data-status\` when the value passes a limit.

${block('css', `${css.gauge}\n${css.level}`)}

${block('html', `${html.gauge}\n${html.level}`)}

### Panel

${summary(read('components/panel'))}

${block('css', css.panel)}

${block('html', html.panel)}

### Button and command

${lead('design/commands')} Give every screen with a command both keys.

${rule('design/commands', 'Arm it, then execute it', [['The lamp over Execute lights, and the edge of the button fills for 30 seconds.', 'The lamps over the keys light, and the edge of the button fills for 30 seconds.'], ['makes the button emit', 'makes the button send']]).split('\n\n```')[0]}

Add the class \`halt\` in place of \`command\` to stop something that runs.

${block('css', css.button)}

${block('html', html.button)}

${block('js', COMMAND)}

### Alert

${summary(read('components/alert'))} Then give it the class \`seen\`.

${block('css', css.alert)}

${block('html', html.alert)}

### The package

These parts and the rest are finished as web components, with keyboard support, a globe, whole screens and a checker for agents:

${block('sh', 'npm install spacex-unofficial-design-system')}

The documentation is at ${at}/. This file is from version ${version}.

## Do's and Don'ts

${[...rule('DESIGN', 'Color').split('\n').filter((line) => /^- /.test(line) && !/\.md\)/.test(line)), ...rule('DESIGN', 'Layout').split('\n').filter((line) => /^- /.test(line) && !/\.md\)/.test(line))].join('\n')}
${rule('DESIGN', 'Motion').split('\n').filter((line) => !/\.md\)/.test(line)).join('\n')}
- Give every number its unit.
- Never ask "Are you sure?". A command takes two actions.
`;
};
const summary = (text) => text.replace(/^---[\s\S]*?---\n+/, '').split('\n\n')[0];
