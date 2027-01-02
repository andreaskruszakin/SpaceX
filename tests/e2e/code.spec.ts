import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { compileScript, parse } from 'vue/compiler-sfc';
import { names } from '../../site/src/names.mjs';
import { expect, meta, sheets, test } from './helpers.ts';

/** The site writes the React and the Vue of every example. What it writes has to compile, and draw what the HTML draws. */

const root = fileURLToPath(new URL('../../', import.meta.url));
// Inside the repo, so that `spacex-unofficial-design-system` and the types of React are found the way a project finds them. Git ignores `out`.
const folder = `${root}tests/frameworks/out/`;
const defines = { 'process.env.NODE_ENV': '"production"', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' };

const examples = sheets.flatMap(({ slug, examples }) => examples.filter(({ kind }) => kind !== 'wrong').map(({ html }, i) => ({ name: `${slug}-${i}`, html })));

test('the React and the Vue of every example compile and draw what its HTML draws', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'one browser is enough to compile it in');
  test.slow();
  const writer = await build({ entryPoints: [`${root}site/src/frameworks.js`], bundle: true, write: false, format: 'iife', globalName: 'writer', define: { NAMES: JSON.stringify(names(meta.elements)) } });
  await page.goto('/tests/e2e/blank.html');
  await page.addScriptTag({ content: writer.outputFiles[0]!.text });
  const written = await page.evaluate((list) => {
    const { writer } = window as unknown as { writer: Record<'react' | 'vue', (html: string) => string> };
    return list.map(({ name, html }) => ({ name, react: writer.react(html), vue: writer.vue(html) }));
  }, examples);

  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}tsconfig.json`, JSON.stringify({ extends: '../tsconfig.json', compilerOptions: { rootDir: '../../..' }, include: ['*.tsx'] }));
  for (const { name, react, vue } of written) {
    writeFileSync(`${folder}${name}.tsx`, react);
    const { descriptor, errors } = parse(vue, { filename: `${name}.vue` });
    expect(errors, name).toEqual([]);
    writeFileSync(`${folder}${name}.js`, compileScript(descriptor, { id: name, inlineTemplate: true, templateOptions: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('spx-') } } }).content);
  }
  const types = (() => {
    try {
      return String(execFileSync(`${root}node_modules/.bin/tsc`, ['-p', folder]));
    } catch (error) {
      return String((error as { stdout: Buffer }).stdout);
    }
  })();
  expect(types).toBe('');

  const all = examples.map(({ name }, i) => `import { Example as R${i} } from './${name}.tsx';\nimport V${i} from './${name}.js';`).join('\n');
  const app = await build({
    stdin: {
      resolveDir: folder,
      loader: 'tsx',
      contents: `import { flushSync } from 'react-dom';\nimport { createRoot } from 'react-dom/client';\nimport { createApp } from 'vue';\n${all}
        const place = () => document.body.appendChild(document.createElement('div'));
        window.draw = [${examples.map((_, i) => `[(at) => flushSync(() => createRoot(at).render(<R${i} />)), (at) => createApp(V${i}).mount(at)]`).join(', ')}];`,
    },
    bundle: true,
    write: false,
    format: 'esm',
    jsx: 'automatic',
    define: defines,
    loader: { '.css': 'empty' },
    logLevel: 'silent',
  });
  await page.route('**/app.html', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><title>App</title><link rel="stylesheet" href="/dist/spacex.css"><body class="spx"><script type="module" src="/app.js"></script>' }));
  await page.route('**/app.js', (route) => route.fulfill({ contentType: 'text/javascript', body: app.outputFiles[0]!.text }));
  // A bundler puts the Earth beside the script it wrote.
  await page.route('**/earth*.webp', (route) => route.fulfill({ contentType: 'image/webp', body: readFileSync(`${root}dist/${route.request().url().split('/').pop()}`) }));
  await page.goto('/app.html');
  await page.waitForFunction(() => 'draw' in window);

  const properties = Object.fromEntries(meta.elements.map(({ tag, attributes }) => [tag, attributes.filter(({ managed }) => !managed).map(({ name, property }) => property ?? name)]));
  const different = await page.evaluate(
    async ([list, properties]) => {
      const { draw } = window as unknown as { draw: ((at: Element) => void)[][] };
      const read = async (fill: (at: Element) => void) => {
        const at = document.body.appendChild(document.createElement('div'));
        fill(at);
        const nodes = [...at.querySelectorAll('*')] as (HTMLElement & { updateComplete?: Promise<unknown> })[];
        for (const node of nodes) await node.updateComplete;
        const found = nodes.map((node) => {
          const own = [...node.childNodes].filter((child) => child.nodeType === Node.TEXT_NODE).map((child) => child.nodeValue!.replace(/\s+/g, ''));
          const values = (properties[node.localName] ?? []).map((name) => `${name}=${JSON.stringify((node as unknown as Record<string, unknown>)[name])}`);
          return [node.localName, node.slot, node.className, node.style.cssText, own.join(''), ...values].join(' ');
        });
        at.remove();
        return found;
      };
      const found: string[] = [];
      for (const [i, { name, html }] of list.entries()) {
        const plain = await read((at) => void (at.innerHTML = html));
        for (const [j, kind] of ['React', 'Vue'].entries()) {
          const other = await read(draw[i]![j]!);
          const at = plain.findIndex((line, k) => line !== other[k]);
          if (at >= 0 || plain.length !== other.length) found.push(`${name} in ${kind}:\n  ${plain[at]}\n  ${other[at]}`);
        }
      }
      return found;
    },
    [examples, properties] as const,
  );
  expect(different).toEqual([]);
  rmSync(folder, { recursive: true });
});
