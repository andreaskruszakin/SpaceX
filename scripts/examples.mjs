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

/** A command on a screen needs the two keys that answer it. */
export const ANSWER = '<div class="answer"><spx-keys label="Answer" columns="2" lip="red"><spx-key label="Cancel" icon="cancel" action="cancel"></spx-key><spx-key label="Execute" icon="execute" action="execute"></spx-key></spx-keys></div>';
/** What somebody who starts from a screen finds in it. */
const START = '<!-- The readings stand still until you write your own into the attributes. Listen for the events of each element. -->';

/**
 * One screen alone on a page, at the size a photograph is compared with. `models` is where the vehicles are, for a screen that has one.
 * With `start` it is a page to go on from, and has the keys that its commands wait for.
 */
export const page = ({ title, html, wide, whole }, { css, js, models, start } = { css: '/dist/spacex.css', js: '/dist/spacex.js', models: '/dist/models.js' }) => {
  const keys = start && /kind="(command|halt)"/.test(html) && !html.includes('action="execute"');
  return `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>${title}</title>
<link rel="stylesheet" href="${css}">
<script type="module" src="${js}"></script>${models && /<spx-(model|seat|docking-camera|cockpit)\b/.test(html) ? `\n<script type="module" src="${models}"></script>` : ''}
<style>html{background:#000}body{margin:0}${whole ? 'main{height:100svh}' : ''}${wide || whole ? '' : `main>spx-display{width:100%;max-width:calc(${keys ? '(100vh - 13rem)' : '100vh'}*16/9);margin:auto}`}${keys ? '.answer{--spx-u:.75px;display:grid;place-items:center;height:13rem}' : ''}main>h1{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%)}</style>
<main>
${start ? `${START}\n` : ''}<h1>${title}</h1>
${html}${keys ? `\n${ANSWER}` : ''}
</main>
</html>
`;
};
