// Builds dist/: modules and types, one bundled file, stylesheets, token files, metadata and the docs an agent reads.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { FONTS, mainCss, tailwindCss, tokensCss, tokensJson } from './css.mjs';
import { tight } from './tight.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist/`;
const require = createRequire(import.meta.url);
const write = (file, text) => writeFileSync(`${dist}${file}`, text);
const quick = process.argv.includes('--quick');

if (!quick) rmSync(dist, { recursive: true, force: true });
mkdirSync(`${dist}fonts`, { recursive: true });
execFileSync('node_modules/.bin/tsc', ['-p', '.'], { cwd: root, stdio: 'inherit' });

const parts = await import(`${pathToFileURL(`${dist}tokens/index.js`)}?${Date.now()}`);
write('tokens.css', tokensCss(parts));
write('spacex.css', mainCss(parts));
write('tailwind.css', tailwindCss(parts));
// TypeScript 6 and later refuse to import a file without types, and a stylesheet has none of its own.
write('css.d.ts', 'export {};\n');
write('tokens.json', tokensJson(parts));
for (const font of FONTS) cpSync(require.resolve(font.from), `${dist}fonts/${font.file}.woff2`);
for (const family of ['lato', 'barlow']) cpSync(require.resolve(`@fontsource/${family}/LICENSE`), `${dist}fonts/${family}-license.txt`);
for (const file of ['earth.webp', 'earth-fine.webp']) cpSync(`${root}assets/${file}`, `${dist}${file}`);
cpSync(`${root}assets/models`, `${dist}models`, { recursive: true });

/** `models.js` is a file of its own, with what it shares with `spacex.js` in it, so a page that shows no vehicle never loads one. */
const bundle = (entry, outfile) =>
  build({ entryPoints: [`${dist}${entry}`], outfile: `${dist}${outfile}`, bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'none', plugins: [tight], logLevel: 'warning' });
await Promise.all([bundle('index.js', 'spacex.js'), bundle('components/models.js', 'models.js')]);

if (!quick) await (await import('./meta.mjs')).writeMeta({ root, dist, parts });
if (existsSync(`${dist}cli/index.js`)) execFileSync('chmod', ['+x', `${dist}cli/index.js`]);
console.log('dist/ is ready');
