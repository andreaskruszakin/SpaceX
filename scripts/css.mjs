// The stylesheets and token files, written from src/tokens. Nothing here is typed by hand twice.
const name = (category, token) => `--spx-${category}-${token}`;

const LATIN = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
const LATIN_EXT = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF';

const face = (family, weight, file, range) => `@font-face {
  font-family: '${family}';
  font-weight: ${weight};
  font-style: normal;
  font-display: swap;
  src: url('./fonts/${file}.woff2') format('woff2');
  unicode-range: ${range};
}`;

/** Only what a page can draw. A browser fetches a file when a character on the page needs it. */
export const FONTS = [
  ...[300, 400, 700].flatMap((weight) => [
    { from: `@fontsource/lato/files/lato-latin-${weight}-normal.woff2`, file: `lato-${weight}`, css: face('Lato', weight, `lato-${weight}`, LATIN) },
    { from: `@fontsource/lato/files/lato-latin-ext-${weight}-normal.woff2`, file: `lato-ext-${weight}`, css: face('Lato', weight, `lato-ext-${weight}`, LATIN_EXT) },
  ]),
  { from: '@fontsource/barlow/files/barlow-latin-600-normal.woff2', file: 'barlow-600', css: face('Barlow', 600, 'barlow-600', LATIN) },
];

/** The dash, the keys and the handle are hardware, so a white page leaves them dark. */
export const HARDWARE = ['spx-keys', 'spx-key', 'spx-handle'];

export const tokensCss = ({ tokens, scaled }) => {
  const color = Object.entries(tokens.color);
  const dark = color.map(([key, token]) => `  ${name('color', key)}: ${token.value};`);
  const white = color.filter(([, token]) => token.white).map(([key, token]) => `  ${name('color', key)}: ${token.white};`);
  const whiteMode = [...white, '  --spx-scheme: light;', '  /* Red words on a control that is picked, which is dark here. */', `  --spx-halt-on: ${tokens.color['warning-text'].value};`];
  const rest = Object.entries(tokens).filter(([category]) => category !== 'color').flatMap(([category, group]) => [
    `  /* ${category}${scaled.includes(category) ? ': display px, multiply by var(--spx-u)' : ''} */`,
    ...Object.entries(group).map(([key, token]) => `  ${name(category, key)}: ${token.value};`),
  ]);
  return `/* Written by scripts/build.mjs from src/tokens. */
:root {
${rest.join('\n')}
}

/* The colors of the displays. \`spx-dark\` brings them back inside something white, and hardware keeps them everywhere. */
:root,
.spx-dark,
.spx-system,
:is(.spx-white, .spx-system) :is(${HARDWARE.join(', ')}) {
${dark.join('\n')}
  --spx-scheme: dark;
}
.spx-dark,
.spx-system {
  --spx-halt-on: initial;
}

/* The white mode: the same roles on a white ground. */
.spx-white {
${whiteMode.join('\n')}
}

/* \`spx-system\` follows the reader's own setting: white where the system is light, the colors of the displays where it is dark. */
@media (prefers-color-scheme: light) {
  .spx-system {
${whiteMode.map((line) => `  ${line}`).join('\n')}
  }
}
.spx-dark,
.spx-white,
.spx-system {
  color: var(--spx-color-text);
  color-scheme: var(--spx-scheme);
}
`;
};

export const mainCss = (parts) => `${FONTS.map((font) => font.css).join('\n')}

@property --spx-u {
  syntax: '<length>';
  inherits: true;
  initial-value: 1px;
}

${tokensCss(parts)}
/* Put this on the body, or on any box that holds the components outside a spx-display. */
.spx {
  background: var(--spx-color-canvas);
  color: var(--spx-color-text);
  font: 400 calc(var(--spx-size-body) * var(--spx-u)) / 1.4 var(--spx-font-family);
  color-scheme: var(--spx-scheme);
}

/* Three quarters of flight size, for a mouse and a screen half a meter away. */
.spx-desk {
  --spx-u: 0.75px;
}

/* Before its script has run, an element shows nothing of its raw contents, and an instrument already holds its place. */
spx-display:not(:defined) {
  display: block;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background: var(--spx-color-canvas);
}
:is(spx-dialog, spx-strip, spx-bar, spx-timeline, spx-forward-view, spx-handle):not(:defined),
spx-display:not(:defined) > * {
  visibility: hidden;
}
spx-model:not(:defined),
spx-docking-camera:not(:defined) {
  display: block;
}
spx-cockpit:not(:defined) {
  display: block;
  height: 100%;
  overflow: hidden;
  visibility: hidden;
}
:is(spx-attitude-ball, spx-docking-ring, spx-thrusters, spx-engines):not(:defined) {
  display: block;
  width: calc(256 * var(--spx-u));
  aspect-ratio: 1;
}
spx-state-tile:not(:defined) {
  display: block;
  min-height: calc(44 * var(--spx-u));
}
spx-docking-hooks:not(:defined) {
  display: block;
  width: calc(636 * var(--spx-u));
  max-width: 100%;
  aspect-ratio: 636 / 432;
}
spx-schematic:not(:defined) {
  display: block;
  visibility: hidden;
}
spx-gauge:not(:defined) {
  display: inline-block;
  width: calc(196 * var(--spx-u));
  aspect-ratio: 1;
}
spx-handle:not(:defined) {
  display: inline-block;
  width: calc(740 * var(--spx-u));
  max-width: 100%;
  height: calc(296 * var(--spx-u));
}
`;

/** Tailwind 4: `text-spx-readout`, `bg-spx-panel`, `p-spx-inset`. */
export const tailwindCss = ({ tokens, scaled }) => {
  const map = { color: 'color-spx', size: 'text-spx', space: 'spacing-spx', shape: 'spacing-spx', line: 'border-width-spx' };
  const lines = Object.entries(map).flatMap(([category, prefix]) =>
    Object.keys(tokens[category]).map((key) => {
      const value = `var(${name(category, key)})`;
      return `  --${prefix}-${key}: ${scaled.includes(category) ? `calc(${value} * var(--spx-u))` : value};`;
    }),
  );
  return `/* Written by scripts/build.mjs. Import it after spacex.css. */
@theme inline {
  --font-spx: var(--spx-font-family);
  --ease-spx: var(--spx-motion-ease);
${lines.join('\n')}
}
`;
};

const TYPE = { color: 'color', font: 'fontWeight', size: 'number', space: 'number', line: 'number', shape: 'number', motion: 'duration' };

/** The Design Tokens Community Group format, with where each value came from under `$extensions`. */
export const tokensJson = ({ tokens }) => {
  const out = {};
  for (const [category, group] of Object.entries(tokens)) {
    out[category] = {};
    for (const [key, token] of Object.entries(group)) {
      const $type = key === 'family' ? 'fontFamily' : key === 'ease' ? 'cubicBezier' : TYPE[category];
      const raw = token.value;
      const $value =
        $type === 'number' || $type === 'fontWeight'
          ? Number(raw)
          : $type === 'duration'
            ? { value: Number.parseFloat(raw), unit: 'ms' }
            : $type === 'cubicBezier'
              ? raw.match(/[\d.]+/g).map(Number)
              : $type === 'fontFamily'
                ? raw.split(',').map((family) => family.trim().replaceAll("'", ''))
                : raw;
      out[category][key] = { $type, $value, $description: token.use, $extensions: { 'spacex-unofficial-design-system': { variable: name(category, key), basis: token.basis, evidence: token.evidence, ...(token.white && { white: token.white }) } } };
    }
  }
  return `${JSON.stringify(out, null, 2)}\n`;
};
