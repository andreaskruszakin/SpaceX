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
    ['a tag that does not exist', '<spx-card></spx-card>', /<spx-card> doesn't exist/],
    ['a tag that is nearly right', '<spx-guage></spx-guage>', /Did you mean spx-gauge\?/],
    ['a value that does not exist', '<spx-button kind="danger">Go</spx-button>', /It takes outline, command, halt, pill/],
    ['an attribute that does not exist', '<spx-gauge size="large"></spx-gauge>', /<spx-gauge> has no attribute size/],
    ['an attribute the component writes', '<spx-gauge label="A" value="1" status="caution"></spx-gauge>', /written by the component/],
    ['a number that is not one', '<spx-gauge label="A" value="high"></spx-gauge>', /takes a number/],
    ['a glyph with no name', '<spx-button icon="menu"></spx-button>', /needs label/],
    ['a part outside its parent', '<div><spx-panel><spx-tab value="a"></spx-tab></spx-panel></div>', /only works inside <spx-bar>/],
    ['too many places in a bar', `<spx-bar>${'<spx-tab value="a" icon="orbit" label="A"></spx-tab>'.repeat(6)}</spx-bar>`, /holds 5 <spx-tab> at most, and this one has 6/],
    ['a slot that does not exist', '<spx-display label="A"><spx-strip slot="header"></spx-strip></spx-display>', /has no slot "header"/],
    ['a variable that does not exist', '<p style="color: var(--spx-color-success)">', /There is no --spx-color-success/],
    ['a copied color', '<spx-panel style="background: #1c2858"></spx-panel>', /Use a color token/],
    ['a unit inside the value', '<spx-readout label="Altitude" value="393.3km"></spx-readout>', /The unit goes in unit/],
    ['a unit with a space, a raised number and a slash', '<spx-readout label="Flow" value="38 m³/h"></spx-readout>', /value="38"/],
    ['a unit inside the value of a check', '<spx-check label="Closing speed" value="0.07 m/s"></spx-check>', /value="0.07"/],
    ['two parts with one name', '<spx-schematic><spx-fitting value="inlet"></spx-fitting><spx-tank value="inlet"></spx-tank></spx-schematic>', /Another part of this <spx-schematic> is called "inlet" too/],
    ['two phases with one name', '<spx-timeline><spx-phase-group><spx-phase value="a" label="A"></spx-phase></spx-phase-group><spx-phase-group><spx-phase value="a" label="B"></spx-phase></spx-phase-group></spx-timeline>', /<spx-timeline> is called "a" too/],
    ['a valve outside a drawing', '<spx-panel><spx-fitting x="1"></spx-fitting></spx-panel>', /only works inside <spx-schematic>/],
    ['a pipe with no corners', '<spx-schematic><spx-pipe points="nonsense"></spx-pipe></spx-schematic>', /corners of a run as x,y/],
    ['a pipe with one corner', '<spx-schematic><spx-pipe points="0,40 90,40; 90,40"></spx-pipe></spx-schematic>', /corners of a run as x,y/],
    ['a color in the CSS of a page that is ours', '<body class="spx"><style>p { color: #fff }</style>', /#fff in a style/],
    ['a color in the style of any tag there', '<body class="spx spx-white"><p style="color: #1c2858">', /#1c2858 in a style/],
    ['a length that doesn\'t scale', '<body class="spx"><style>@media (min-width: 900px) { main { padding: 0 24px } }</style>', /24px doesn't scale with the display\. Write calc\(24 \* var\(--spx-u\)\)/],
    ['a command that nothing can send', '<!doctype html><body class="spx"><spx-button kind="command">Burn</spx-button>', /can send a command\. Add <spx-key action="execute">/],
    ['an event in the wrong case for React', '<spx-stepper label="Trim" onUpdate={go} />', /onupdate, in lower case/],
    ['a handler that a browser never calls', '<spx-scroll label="A" onend="done()"></spx-scroll>', /never runs.*addEventListener\('end'/],
    ['a switch that is written off and stays on', '<spx-dialog heading="A" open="false"></spx-dialog>', /open="false" switches it on.*Leave open off/],
    ['the same in JSX', '<spx-button disabled={"false"}>Go</spx-button>', /switches it on/],
    ['a value after three levels of braces', '<spx-button onexecute={() => { if (a) { send({ to: { id: 1 } }); } }} kind="danger">Go</spx-button>', /It takes outline/],
    ['a value after a spread', "<spx-button {...(busy ? { disabled: true } : {})} kind='danger'>Go</spx-button>", /It takes outline/],
    ['a value after a tag in braces', '<spx-panel heading={ok ? "A > B" : `${a}}`} size="large"></spx-panel>', /<spx-panel> has no attribute size/],
    ['a value after a note between the attributes', '<spx-button // "the main one\n  kind="danger">Go</spx-button>', /It takes outline/],
    ['a list that is not JSON', "<spx-globe windows='[[0,30]'></spx-globe>", /windows takes JSON/],
    ['what stands behind a glob', "export const files = ['src/*.ts'];\nexport const A = () => <spx-card />;\nexport const more = ['*/notes.md'];", /<spx-card> doesn't exist/],
    ['what stands behind an address in a page', '<p>GET /api/* answers</p><spx-card></spx-card><p>*/</p>', /<spx-card> doesn't exist/],
  ])('%s', (_, markup, message) => expect(said(markup)).toMatch(message));

  it('a tag that closes itself in a page, where the browser reads on', () => {
    const icon = '<spx-row label="A"><spx-icon name="met" /></spx-row>';
    expect(said(icon, 'a.html')).toMatch(/HTML has no <spx-icon \/>/);
    expect(said(`<!doctype html>${icon}`)).toMatch(/HTML has no <spx-icon \/>/);
    expect(said(icon, 'a.tsx')).toBe('');
    expect(said(icon, 'a.vue')).toBe('');
    expect(said(`<!doctype html>${icon}`, 'layout.astro')).toBe('');
  });
  it('says each thing once, at the value it is about', () => {
    expect(check('<body class="spx">\n<spx-panel style="color: #1c2858; width: 30px"></spx-panel>', meta, 'a.html')).toMatchObject([{ line: 2, column: 26 }, { line: 2, column: 42 }]);
    expect(check('<body class="spx"><style>\n  p { gap: 24px }\n</style>', meta, 'a.html')).toMatchObject([{ line: 2, column: 12 }]);
  });
  it('names the line and the column', () => {
    expect(check('<main>\n  <spx-card></spx-card>\n</main>', meta)[0]).toMatchObject({ line: 2, column: 3 });
  });
});

describe('what it leaves alone', () => {
  it.each([
    ['a value from JSX', '<spx-gauge label="A" value={pressure} max={20} />'],
    ['a value from Vue', '<spx-stepper label="Trim" :value="trim" @update="trim = $event.detail.value"></spx-stepper>'],
    ['a value from Lit', '<spx-gauge label="A" value=${this.pressure}></spx-gauge>'],
    ['a list that is filled in by a loop', '<spx-bar>{tabs.map((tab) => <spx-tab key={tab} value={tab} icon="orbit" label={tab} />)}</spx-bar>'],
    ['a size of its own, a hairline, a screen width and a fallback', '<body class="spx"><style>:root { --spx-u: 0.75px } @media (max-width: 700px) { p { border: 1px solid; margin: 0px; gap: calc(4 * var(--spx-u, 2px)) } }</style>'],
    ['CSS on a page that only borrows a gauge', '<!doctype html><style>p { color: #fff; padding: 24px }</style><body><spx-gauge label="A" value="1"></spx-gauge>'],
    ['a part of a page, whose keys stand elsewhere', '<spx-button kind="command">Burn</spx-button>'],
    ['a page that writes its keys from a script', '<!doctype html><spx-button kind="command">Burn</spx-button><script>add(`<spx-key action="execute"></spx-key>`)</script>'],
    ['the same reading twice in a bar', '<spx-bar><spx-tab value="a" icon="orbit" label="A"></spx-tab><spx-readout slot="mode" label="B" value="a"></spx-readout></spx-bar>'],
    ['words that start with a number', '<spx-readout label="Holds" value="242 to 248" unit="psia"></spx-readout><spx-readout label="Tank" value="1 of 2"></spx-readout>'],
    ['global attributes', '<spx-panel id="a" class="b" data-x="1" aria-label="c" hidden></spx-panel>'],
    ['a comment', '<!-- <spx-card> would be wrong here -->\n<spx-panel heading="A"></spx-panel>'],
    ['a comment in JSX', 'export const A = () => <main>{/* <spx-card /> was here */}<spx-panel heading="A" /></main>;'],
    ['a comment in a style sheet', '<style>/* <spx-card> */ p { color: red }</style><spx-panel heading="A"></spx-panel>'],
    ['a part inside a tag that is hard to read', '<spx-bar // don\'t `\n onupdate={() => /["`]/g.test(x)}><spx-tab value="a" icon="orbit" label="A" /></spx-bar>'],
    ['a pattern with a quote in a handler', '<spx-bar onupdate={(e) => go(e.replace(/"/g, ""))}><spx-tab value="a" icon="orbit" label="A" /></spx-bar>'],
    ['a note with a quote in a handler', '<spx-bar onupdate={() => {\n  // the "old way, `once\n  go();\n}}><spx-tab value="a" icon="orbit" label="A" /></spx-bar>'],
    ['a part inside a tag nobody can read', '<spx-bar label="A" <spx-tab value="a" icon="orbit" label="A"></spx-tab></spx-bar>'],
    ['an address in braces', '<spx-panel heading={<a href={base}>https://example.org</a>} size-note={1}></spx-panel>'.replace(' size-note={1}', '')],
    ['the long forms of Vue', '<spx-globe v-bind:latitude="a" :windows.prop="x" @update.once="go"></spx-globe><spx-button icon="menu" v-bind:label="name"></spx-button>'],
    ['Angular', '<spx-button icon="menu" [label]="name" [attr.kind]="kind" (arm)="go()"></spx-button>'],
    ['a name that may come from a spread', '<spx-button icon="menu" {...rest} />'],
    ['a name in the short form of Svelte', '<spx-button icon="menu" {label} />'],
    ['a switch that is on', '<spx-dialog heading="A" open></spx-dialog><spx-dialog heading="A" open="" ></spx-dialog><spx-dialog heading="A" open={false} />'],
    ['a handler in JSX', '<spx-scroll label="A" onend={() => done()} />'],
    ['a switch from Vue', '<spx-dialog heading="A" :open="false"></spx-dialog>'],
    ['a tag that is only named in a string', "export const tag = '<spx-' + name;\nexport const other = \"<spx-button\";"],
    ['an apostrophe in braces', '<spx-panel heading={ok ? "It\'s {fine" : "A"} />'],
    ['an arrow function with a tag in it', '<spx-button onexecute={() => { if (a > b) go(); }}>Go</spx-button>'],
  ])('%s', (_, markup) => expect(said(markup)).toBe(''));

  it('code inside quotes and directives, in Svelte', () => {
    const markup = '<spx-button kind="{kind}" class:busy={x} use:tip bind:this={el} on:arm={go}>Go</spx-button><spx-gauge label="A" value="{v ? "1" : "2"}"></spx-gauge>';
    expect(said(markup, 'a.svelte')).toBe('');
    expect(said('<spx-button kind="{kind}">Go</spx-button>', 'a.html')).toMatch(/doesn't exist/);
  });
  it('directives in Astro', () => expect(said('<spx-panel heading="A" class:list={["a"]} client:load />', 'a.astro')).toBe(''));
  it('is quick with a long file that never closes a tag', () => {
    const start = performance.now();
    said('<spx-button onclick={() => { '.repeat(300));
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
