// Reads examples/*.html, fills in the shared parts, and hands back whole screens.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../examples/', import.meta.url));
/** What several screens share. They are no screens themselves. */
const PARTS = ['bar', 'ledge'];
const HEAD = /^<!--\s*title:\s*([^,]+?)(?:,\s*bar:\s*(.*?))?\s*-->\n/;

export const readExample = (name) => {
  const text = readFileSync(`${folder}${name}.html`, 'utf8');
  const [head, title, settings] = text.match(HEAD) ?? ['', name, ''];
  const fill = { title, ...Object.fromEntries((settings ?? '').split(';').map((pair) => pair.split('=').map((part) => part.trim()))) };
  const bar = readFileSync(`${folder}bar.html`, 'utf8')
    .replace('{{next}}', fill.next ? ` next="${fill.next}"` : '')
    .replace('{{since}}', fill.since ? `\n  <span slot="clock">${fill.since}</span>` : '')
    .replace(/\{\{(\w+)\}\}/g, (_, key) => fill[key] ?? '')
    .trim();
  const html = text
    .slice(head.length)
    .replace(/^( *)\{\{bar\}\}/m, (_, pad) => bar.replace(/^/gm, pad))
    // Another screen, or the keys. What stands after the name goes on its first tag: {{screen orbit slot="right"}}
    .replace(/^( *)\{\{(?:screen )?([\w-]+)( [^}]+)?\}\}/gm, (_, pad, screen, given = '') => readExample(screen).html.trim().replace(/^<[\w-]+/, `$&${given}`).replace(/^(?=.)/gm, pad));
  return { name, title, html, wide: name === 'console', whole: name === 'cockpit' };
};

export const examples = () =>
  readdirSync(folder)
    .filter((file) => file.endsWith('.html'))
    .map((file) => file.replace('.html', ''))
    .filter((name) => !PARTS.includes(name))
    .map(readExample);

/** One screen alone on a page, at the size a photograph is compared with. `models` is where the vehicles are, for a screen that has one. */
export const page = ({ title, html, wide, whole }, { css, js, models } = { css: '/dist/spacex.css', js: '/dist/spacex.js', models: '/dist/models.js' }) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${title}</title>
<link rel="stylesheet" href="${css}">
<script type="module" src="${js}"></script>${models && /<spx-(model|seat|docking-camera|cockpit)\b/.test(html) ? `\n<script type="module" src="${models}"></script>` : ''}
<style>html{background:#000}body{margin:0}${whole ? 'main{height:100svh}' : ''}${wide || whole ? '' : 'main>spx-display{width:100%;max-width:calc(100vh*16/9);margin:auto}'}main>h1{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}</style>
<main>
<h1>${title}</h1>
${html}
</main>
</html>
`;
