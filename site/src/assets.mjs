// The scripts, the styles and the fonts of the site. A page has three scripts at most: `core`, which every page shares, our own script for
// that kind of page, and one file with the elements that are on it. Few files matter on a bad line, where each round of asking costs seconds.
// Every file has its content in its name, so a browser keeps it for good. The styles stand in the page itself, so its words are up at once.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { HARDWARE } from '../../scripts/css.mjs';
import { tight } from '../../scripts/tight.mjs';
import { names } from './names.mjs';

/** What the elements share. None of them imports another, so everything else in a page's file is used there alone. */
const CORE = ['lit', 'lit/decorators.js', 'lit/directives/unsafe-svg.js', ...['base', 'glide', 'tokens/index', 'flight/command', 'flight/format', 'flight/geometry', 'flight/projection'].map((name) => `./dist/${name}.js`)];

/** The two pictures of the Earth get a name of their own as well, where the package looks for them beside itself. */
const earth = {
  name: 'earth',
  setup: (pass) => pass.onLoad({ filter: /dist\/assets\.js$/ }, () => ({ contents: "import EARTH from './earth.webp'; import EARTH_FINE from './earth-fine.webp'; export { EARTH, EARTH_FINE };", loader: 'js' })),
};

export const bundle = async ({ root, out, base, elements }) => {
  const files = readdirSync(`${root}dist/components`).filter((file) => file.endsWith('.js'));
  /** Which file defines an element. */
  const home = new Map(files.flatMap((file) => [...readFileSync(`${root}dist/components/${file}`, 'utf8').matchAll(/\bdefine\('(spx-[\w-]+)'/g)].map(([, tag]) => [tag, `./dist/components/${file}`])));
  const address = `${base}/assets`;
  const at = (file) => `${address}/${file.split('/').pop()}`;
  const shared = { outdir: out, absWorkingDir: root, bundle: true, minify: true, metafile: true, target: ['es2022', 'safari17'], logLevel: 'warning', legalComments: 'none', publicPath: address, loader: { '.woff2': 'file', '.webp': 'file' }, entryNames: '[name]-[hash]', assetNames: '[name]-[hash]', chunkNames: 'part-[hash]' };
  const built = async (options) => Object.entries((await build({ ...shared, ...options })).metafile.outputs);

  const [[core]] = await built({ stdin: { contents: CORE.map((name) => `export * from '${name}';`).join('\n'), resolveDir: root, sourcefile: 'core.js' }, entryNames: 'core-[hash]', format: 'esm', plugins: [tight] });
  /** Names the shared file wherever a script asks for something that is in it. */
  const apart = {
    name: 'core',
    setup: (pass) => {
      const inside = new Set(CORE.map((name) => (name.startsWith('.') ? resolve(root, name) : name)));
      pass.onResolve({ filter: /./ }, ({ path, resolveDir, kind }) => (kind !== 'entry-point' && inside.has(path.startsWith('.') ? resolve(resolveDir, path) : path) ? { path: at(core), external: true } : undefined));
    },
  };
  const made = new Map();
  /** The scripts of one kind of page: those of ours that it names, and its elements. What only comes later is a file of its own. */
  const scripts = (parts, wanted) => {
    const key = [...parts, ...wanted].join();
    if (!made.has(key)) made.set(key, built({ entryPoints: { ...(parts.length && { page: 'page' }), ...(wanted.length && { elements: 'elements' }) }, splitting: true, format: 'esm', plugins: [apart, earth, tight, {
      name: 'lists',
      setup: (pass) => {
        pass.onResolve({ filter: /^(page|elements)$/ }, ({ path }) => ({ path, namespace: 'list' }));
        pass.onResolve({ filter: /./, namespace: 'list' }, ({ path }) => ({ path: resolve(root, path), sideEffects: true }));
        // Written into the one file that reads it. As a `define` esbuild gives it a file of its own, and every page asks for one more.
        pass.onLoad({ filter: /src\/frameworks\.js$/ }, ({ path }) => ({ contents: `const NAMES = ${JSON.stringify(names(elements))};\n${readFileSync(path, 'utf8')}` }));
        pass.onLoad({ filter: /./, namespace: 'list' }, ({ path }) => ({ contents: (path === 'page' ? parts : wanted).map((file) => `import '${file}';`).join('\n'), resolveDir: root }));
      },
    }] }));
    return made.get(key);
  };

  /** The displays on a page are dark until somebody asks for white. One attribute on the page does it, with the values of the tokens the
   *  other way round, so nothing flashes and no element changes its class. */
  // The foot of the home page is the sky, and that stays black.
  const [darkColors, whiteColors] = [/\n:root,\n[^{]+\{([^}]+)\}/, /\n\.spx-white \{([^}]+)\}/].map((block) => readFileSync(`${root}dist/tokens.css`, 'utf8').match(block)[1]);
  const white = `html[data-mode='white'] .spx-dark:not(.c-foot) {${whiteColors}}\nhtml[data-mode='white'] .spx-dark :is(${HARDWARE.join(', ')}) {${darkColors}}`;
  mkdirSync(out, { recursive: true });
  const styles = await build({ ...shared, stdin: { contents: `@import './dist/spacex.css';\n@import './site/src/site.css';\n${white}`, resolveDir: root, loader: 'css', sourcefile: 'site.css' }, write: false });
  for (const { path, contents } of styles.outputFiles) if (!path.endsWith('.css')) writeFileSync(path, contents);
  const css = styles.outputFiles.find(({ path }) => path.endsWith('.css')).text.trim();
  const font = (name) => at(styles.outputFiles.find(({ path }) => path.includes(`/${name}-`)).path);

  /** What one page needs: `body` is its HTML, `parts` are the scripts of ours that it names, and `tags` its elements, when it brings the rest itself. */
  return async (body, parts, tags = [...new Set([...body.matchAll(/<(spx-[\w-]+)/g)].map(([, tag]) => tag))].filter((tag) => !['spx-model', 'spx-docking-camera', 'spx-cockpit'].includes(tag))) => {
    // Our own script and the elements are two files, so a reader who goes from one component to the next fetches only the elements.
    const wanted = [...new Set(tags.map((tag) => home.get(tag)))].sort();
    const ours = ['site', ...parts].map((name) => `./site/src/${name}.js`);
    // The home page asks for the rest of the elements later, so the ones it starts with are bundled beside those and none is there twice.
    const late = parts.includes('home');
    const outputs = late ? await scripts([...wanted, ...ours], []) : [...(await scripts(ours, [])), ...(wanted.length ? await scripts([], wanted) : [])];
    // The elements first: our own script reads what they hold.
    const entries = ['elements', 'page'].flatMap((name) => outputs.filter(([file, { entryPoint }]) => entryPoint && file.includes(`/${name}-`)));
    const first = entries.flatMap(([, { imports }]) => imports.filter(({ kind, external }) => kind === 'import-statement' && !external).map(({ path }) => path));
    const picture = outputs.find(([file]) => /\/earth-\w+\.webp$/.test(file));
    return { css, ground: tags.includes('spx-globe') ? at(picture[0]) : undefined, fonts: [font('lato-400'), font('lato-700')], modules: entries.map(([file]) => at(file)), preload: [core, ...new Set(first)].map(at) };
  };
};
