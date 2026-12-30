// The stylesheets and token files, written from src/tokens. Nothing here is typed by hand twice.
const name = (category, token) => `--qd-${category}-${token}`;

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

export const tokensCss = ({ tokens, scaled }) => {
  const lines = Object.entries(tokens).flatMap(([category, group]) => [
    `  /* ${category}${scaled.includes(category) ? ': display px, multiply by var(--qd-u)' : ''} */`,
    ...Object.entries(group).map(([key, token]) => `  ${name(category, key)}: ${token.value};`),
  ]);
  return `/* Written by scripts/build.mjs from src/tokens. */
:root {
${lines.join('\n')}
}
`;
};

export const mainCss = (parts) => `${FONTS.map((font) => font.css).join('\n')}

@property --qd-u {
  syntax: '<length>';
  inherits: true;
  initial-value: 1px;
}

${tokensCss(parts)}
/* Put this on the body, or on any box that holds the components outside a qd-display. */
.qd {
  background: var(--qd-color-canvas);
  color: var(--qd-color-text);
  font: 400 calc(var(--qd-size-body) * var(--qd-u)) / 1.4 var(--qd-font-family);
  color-scheme: dark;
}

/* Three quarters of flight size, for a mouse and a screen half a meter away. */
.qd-desk {
  --qd-u: 0.75px;
}

/* Before its script has run, an element shows nothing of its raw contents, and an instrument already holds its place. */
qd-display:not(:defined) {
  display: block;
  aspect-ratio: 16 / 9;
  background: var(--qd-color-canvas);
}
:is(qd-dialog, qd-strip, qd-bar, qd-timeline, qd-forward-view, qd-handle):not(:defined) {
  visibility: hidden;
}
:is(qd-attitude-ball, qd-docking-ring, qd-thrusters):not(:defined) {
  display: block;
  width: calc(256 * var(--qd-u));
  aspect-ratio: 1;
}
qd-gauge:not(:defined) {
  display: inline-block;
  width: calc(196 * var(--qd-u));
  aspect-ratio: 1;
}
qd-handle:not(:defined) {
  display: inline-block;
  width: calc(740 * var(--qd-u));
  max-width: 100%;
  height: calc(296 * var(--qd-u));
}
`;

/** Tailwind 4: `text-qd-readout`, `bg-qd-panel`, `p-qd-inset`. */
export const tailwindCss = ({ tokens, scaled }) => {
  const map = { color: 'color-qd', size: 'text-qd', space: 'spacing-qd', shape: 'spacing-qd', line: 'border-width-qd' };
  const lines = Object.entries(map).flatMap(([category, prefix]) =>
    Object.keys(tokens[category]).map((key) => {
      const value = `var(${name(category, key)})`;
      return `  --${prefix}-${key}: ${scaled.includes(category) ? `calc(${value} * var(--qd-u))` : value};`;
    }),
  );
  return `/* Written by scripts/build.mjs. Import it after quietdark.css. */
@theme inline {
  --font-qd: var(--qd-font-family);
  --ease-qd: var(--qd-motion-ease);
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
      out[category][key] = { $type, $value, $description: token.use, $extensions: { quietdark: { variable: name(category, key), basis: token.basis, evidence: token.evidence } } };
    }
  }
  return `${JSON.stringify(out, null, 2)}\n`;
};
