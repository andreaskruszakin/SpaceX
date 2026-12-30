// The scripts, the styles and the fonts of the site. Each file has its content in its name, so a browser keeps it for good, and a page
// asks only for the elements that are on it: about 16 KB for one component, where all of them together are 49.
import { readdirSync, readFileSync } from 'node:fs';
import { build } from 'esbuild';
import { HARDWARE } from '../../scripts/css.mjs';
import { tight } from '../../scripts/tight.mjs';
import { names } from './names.mjs';

/** The picture of the Earth gets a name of its own as well, where the package looks for it beside itself. */
const earth = {
  name: 'earth',
  setup: (pass) => pass.onLoad({ filter: /dist\/assets\.js$/ }, () => ({ contents: "import EARTH from './earth.webp'; export { EARTH };", loader: 'js' })),
};

export const bundle = async ({ root, out, base, elements }) => {
  const files = readdirSync(`${root}dist/components`).filter((file) => file.endsWith('.js'));
  /** Which file defines an element. */
  const home = new Map(files.flatMap((file) => [...readFileSync(`${root}dist/components/${file}`, 'utf8').matchAll(/\bdefine\('(spx-[\w-]+)'/g)].map(([, tag]) => [tag, `dist/components/${file}`])));
  const address = `${base}/assets`;
  const shared = { outdir: out, absWorkingDir: root, bundle: true, minify: true, metafile: true, target: ['es2022', 'safari17'], logLevel: 'warning', legalComments: 'none', publicPath: address, loader: { '.woff2': 'file', '.webp': 'file' }, entryNames: '[name]-[hash]', assetNames: '[name]-[hash]', chunkNames: 'part-[hash]' };
  const scripts = await build({ ...shared, entryPoints: [...files.map((file) => `dist/components/${file}`), ...['site', 'docs', 'home'].map((name) => `site/src/${name}.js`)], splitting: true, format: 'esm', define: { NAMES: JSON.stringify(names(elements)) }, plugins: [earth, tight] });

  /** The displays on a page are dark until somebody asks for white. One attribute on the page does it, with the values of the tokens the
   *  other way round, so nothing flashes and no element changes its class. */
  const [darkColors, whiteColors] = [/\n:root,\n[^{]+\{([^}]+)\}/, /\n\.spx-white \{([^}]+)\}/].map((block) => readFileSync(`${root}dist/tokens.css`, 'utf8').match(block)[1]);
  const white = `html[data-mode='white'] .spx-dark {${whiteColors}}\nhtml[data-mode='white'] .spx-dark :is(${HARDWARE.join(', ')}) {${darkColors}}`;
  const styles = await build({ ...shared, stdin: { contents: `@import './dist/spacex.css';\n@import './site/src/site.css';\n${white}`, resolveDir: root, loader: 'css', sourcefile: 'site.css' }, entryNames: 'site-[hash]' });

  const outputs = { ...scripts.metafile.outputs, ...styles.metafile.outputs };
  const at = (file) => `${address}/${file.split('/').pop()}`;
  const entry = new Map(Object.entries(outputs).filter(([file, { entryPoint }]) => entryPoint && file.endsWith('.js')).map(([file, { entryPoint }]) => [entryPoint, file]));
  const font = (name) => at(Object.keys(outputs).find((file) => file.includes(`/${name}-`) && file.endsWith('.woff2')));
  const ground = at(Object.keys(outputs).find((file) => /\/earth-\w+\.webp$/.test(file)));
  const css = at(Object.keys(outputs).find((file) => file.endsWith('.css')));
  const under = (file, found = new Set()) => {
    for (const { path, kind } of outputs[file].imports) if (kind === 'import-statement' && !found.has(path)) under(path, found.add(path));
    return found;
  };

  /** What one page needs: `body` is its HTML, `parts` are the scripts of ours that it names, and `tags` its elements, when it brings the rest itself. */
  return (body, parts, tags = [...new Set([...body.matchAll(/<(spx-[\w-]+)/g)].map(([, tag]) => tag))]) => {
    const wanted = [...new Set([...tags.map((tag) => home.get(tag)), ...['site', ...parts].map((name) => `site/src/${name}.js`)])].map((file) => entry.get(file));
    const preload = new Set(wanted.flatMap((file) => [...under(file)]));
    return { css, ground: tags.includes('spx-globe') ? ground : undefined, fonts: [font('lato-400'), font('lato-700')], modules: wanted.map(at), preload: [...preload].filter((file) => !wanted.includes(file)).map(at) };
  };
};
