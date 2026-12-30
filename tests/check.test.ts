import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readPatterns } from '../scripts/pages.mjs';
import { check } from '../src/cli/check.ts';
import type { Meta } from '../src/cli/meta.ts';

const root = new URL('../', import.meta.url);
const meta = JSON.parse(readFileSync(new URL('dist/meta.json', root), 'utf8')) as Meta;
const said = (text: string, file?: string) => check(text, meta, file).map((problem) => problem.message).join('\n');

describe('what it finds', () => {
  it.each([
    ['a tag that does not exist', '<qd-card></qd-card>', /<qd-card> doesn't exist/],
    ['a tag that is nearly right', '<qd-guage></qd-guage>', /Did you mean qd-gauge\?/],
    ['a value that does not exist', '<qd-button kind="danger">Go</qd-button>', /It takes outline, command, halt, pill/],
    ['an attribute that does not exist', '<qd-gauge size="large"></qd-gauge>', /<qd-gauge> has no attribute size/],
    ['an attribute the component writes', '<qd-gauge label="A" value="1" status="caution"></qd-gauge>', /written by the component/],
    ['a number that is not one', '<qd-gauge label="A" value="high"></qd-gauge>', /takes a number/],
    ['a glyph with no name', '<qd-button icon="menu"></qd-button>', /needs label/],
    ['a part outside its parent', '<div><qd-panel><qd-tab value="a"></qd-tab></qd-panel></div>', /only works inside <qd-bar>/],
    ['too many places in a bar', `<qd-bar>${'<qd-tab value="a" icon="orbit" label="A"></qd-tab>'.repeat(6)}</qd-bar>`, /holds 5 <qd-tab> at most, and this one has 6/],
    ['a slot that does not exist', '<qd-display label="A"><qd-strip slot="header"></qd-strip></qd-display>', /has no slot "header"/],
    ['a variable that does not exist', '<p style="color: var(--qd-color-success)">', /There is no --qd-color-success/],
    ['a copied color', '<qd-panel style="background: #1c2858"></qd-panel>', /Use a color token/],
    ['a unit inside the value', '<qd-readout label="Altitude" value="393.3km"></qd-readout>', /The unit goes in unit/],
    ['an event in the wrong case for React', '<qd-stepper label="Trim" onUpdate={go} />', /onupdate, in lower case/],
    ['a handler that a browser never calls', '<qd-scroll label="A" onend="done()"></qd-scroll>', /never runs.*addEventListener\('end'/],
    ['a switch that is written off and stays on', '<qd-dialog heading="A" open="false"></qd-dialog>', /open="false" switches it on.*Leave open off/],
    ['the same in JSX', '<qd-button disabled={"false"}>Go</qd-button>', /switches it on/],
    ['a value after three levels of braces', '<qd-button onexecute={() => { if (a) { send({ to: { id: 1 } }); } }} kind="danger">Go</qd-button>', /It takes outline/],
    ['a value after a spread', "<qd-button {...(busy ? { disabled: true } : {})} kind='danger'>Go</qd-button>", /It takes outline/],
    ['a value after a tag in braces', '<qd-panel heading={ok ? "A > B" : `${a}}`} size="large"></qd-panel>', /<qd-panel> has no attribute size/],
    ['a value after a note between the attributes', '<qd-button // "the main one\n  kind="danger">Go</qd-button>', /It takes outline/],
    ['a list that is not JSON', "<qd-globe windows='[[0,30]'></qd-globe>", /windows takes JSON/],
    ['what stands behind a glob', "export const files = ['src/*.ts'];\nexport const A = () => <qd-card />;\nexport const more = ['*/notes.md'];", /<qd-card> doesn't exist/],
    ['what stands behind an address in a page', '<p>GET /api/* answers</p><qd-card></qd-card><p>*/</p>', /<qd-card> doesn't exist/],
  ])('%s', (_, markup, message) => expect(said(markup)).toMatch(message));

  it('a tag that closes itself in a page, where the browser reads on', () => {
    const icon = '<qd-row label="A"><qd-icon name="met" /></qd-row>';
    expect(said(icon, 'a.html')).toMatch(/HTML has no <qd-icon \/>/);
    expect(said(`<!doctype html>${icon}`)).toMatch(/HTML has no <qd-icon \/>/);
    expect(said(icon, 'a.tsx')).toBe('');
    expect(said(icon, 'a.vue')).toBe('');
    expect(said(`<!doctype html>${icon}`, 'layout.astro')).toBe('');
  });
  it('names the line and the column', () => {
    expect(check('<main>\n  <qd-card></qd-card>\n</main>', meta)[0]).toMatchObject({ line: 2, column: 3 });
  });
});

describe('what it leaves alone', () => {
  it.each([
    ['a value from JSX', '<qd-gauge label="A" value={pressure} max={20} />'],
    ['a value from Vue', '<qd-stepper label="Trim" :value="trim" @update="trim = $event.detail.value"></qd-stepper>'],
    ['a value from Lit', '<qd-gauge label="A" value=${this.pressure}></qd-gauge>'],
    ['a list that is filled in by a loop', '<qd-bar>{tabs.map((tab) => <qd-tab key={tab} value={tab} icon="orbit" label={tab} />)}</qd-bar>'],
    ['global attributes', '<qd-panel id="a" class="b" data-x="1" aria-label="c" hidden></qd-panel>'],
    ['a comment', '<!-- <qd-card> would be wrong here -->\n<qd-panel heading="A"></qd-panel>'],
    ['a comment in JSX', 'export const A = () => <main>{/* <qd-card /> was here */}<qd-panel heading="A" /></main>;'],
    ['a comment in a style sheet', '<style>/* <qd-card> */ p { color: red }</style><qd-panel heading="A"></qd-panel>'],
    ['a part inside a tag that is hard to read', '<qd-bar // don\'t `\n onupdate={() => /["`]/g.test(x)}><qd-tab value="a" icon="orbit" label="A" /></qd-bar>'],
    ['a pattern with a quote in a handler', '<qd-bar onupdate={(e) => go(e.replace(/"/g, ""))}><qd-tab value="a" icon="orbit" label="A" /></qd-bar>'],
    ['a note with a quote in a handler', '<qd-bar onupdate={() => {\n  // the "old way, `once\n  go();\n}}><qd-tab value="a" icon="orbit" label="A" /></qd-bar>'],
    ['a part inside a tag nobody can read', '<qd-bar label="A" <qd-tab value="a" icon="orbit" label="A"></qd-tab></qd-bar>'],
    ['an address in braces', '<qd-panel heading={<a href={base}>https://example.org</a>} size-note={1}></qd-panel>'.replace(' size-note={1}', '')],
    ['the long forms of Vue', '<qd-globe v-bind:latitude="a" :windows.prop="x" @update.once="go"></qd-globe><qd-button icon="menu" v-bind:label="name"></qd-button>'],
    ['Angular', '<qd-button icon="menu" [label]="name" [attr.kind]="kind" (arm)="go()"></qd-button>'],
    ['a name that may come from a spread', '<qd-button icon="menu" {...rest} />'],
    ['a name in the short form of Svelte', '<qd-button icon="menu" {label} />'],
    ['a switch that is on', '<qd-dialog heading="A" open></qd-dialog><qd-dialog heading="A" open="" ></qd-dialog><qd-dialog heading="A" open={false} />'],
    ['a handler in JSX', '<qd-scroll label="A" onend={() => done()} />'],
    ['a switch from Vue', '<qd-dialog heading="A" :open="false"></qd-dialog>'],
    ['a tag that is only named in a string', "export const tag = '<qd-' + name;\nexport const other = \"<qd-button\";"],
    ['an apostrophe in braces', '<qd-panel heading={ok ? "It\'s {fine" : "A"} />'],
    ['an arrow function with a tag in it', '<qd-button onexecute={() => { if (a > b) go(); }}>Go</qd-button>'],
  ])('%s', (_, markup) => expect(said(markup)).toBe(''));

  it('code inside quotes and directives, in Svelte', () => {
    const markup = '<qd-button kind="{kind}" class:busy={x} use:tip bind:this={el} on:arm={go}>Go</qd-button><qd-gauge label="A" value="{v ? "1" : "2"}"></qd-gauge>';
    expect(said(markup, 'a.svelte')).toBe('');
    expect(said('<qd-button kind="{kind}">Go</qd-button>', 'a.html')).toMatch(/doesn't exist/);
  });
  it('directives in Astro', () => expect(said('<qd-panel heading="A" class:list={["a"]} client:load />', 'a.astro')).toBe(''));
  it('is quick with a long file that never closes a tag', () => {
    const start = performance.now();
    said('<qd-button onclick={() => { '.repeat(300));
    expect(performance.now() - start).toBeLessThan(1000);
  });
});

describe('our own examples', () => {
  const files = (folder: string) => readdirSync(new URL(folder, root)).filter((file) => /\.(html|md)$/.test(file)).map((file) => `${folder}${file}`);
  // Someone who puts two screens on one page, as our docs do, gets both sets of rules.
  it.each(files('examples/'))('%s styles nothing outside itself', (file) => {
    const name = file.match(/([\w-]+)\.html$/)![1]!;
    const css = readFileSync(new URL(file, root), 'utf8').match(/<style>([\s\S]*?)<\/style>/)?.[1]?.replace(/\/\*[\s\S]*?\*\//g, '') ?? '';
    const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)].flatMap((rule) => rule[1]!.split(/,(?![^(]*\))/).map((part) => part.trim()));
    expect(selectors.filter((part) => !new RegExp(`^\\.${name}(?![\\w-])`).test(part))).toEqual([]);
  });
  it.each([...files('examples/'), ...files('dist/examples/')])('%s has no problems', (file) => expect(said(readFileSync(new URL(file, root), 'utf8'), file)).toBe(''));

  const right = [...meta.pages, ...readPatterns()].flatMap((page) => page.examples.filter((example) => example.kind !== 'wrong').map((example, i) => ({ name: `${page.slug} ${i + 1}`, html: example.html })));
  it.each(right)('$name on its page has no problems', ({ html }) => expect(said(html, 'a.html')).toBe(''));
});
