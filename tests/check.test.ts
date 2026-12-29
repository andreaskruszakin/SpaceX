import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { check } from '../src/cli/check.ts';
import type { Meta } from '../src/cli/meta.ts';

const root = new URL('../', import.meta.url);
const meta = JSON.parse(readFileSync(new URL('dist/meta.json', root), 'utf8')) as Meta;
const said = (text: string) => check(text, meta).map((problem) => problem.message).join('\n');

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
  ])('%s', (_, markup, message) => expect(said(markup)).toMatch(message));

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
    ['an arrow function with a tag in it', '<qd-button onexecute={() => { if (a > b) go(); }}>Go</qd-button>'],
  ])('%s', (_, markup) => expect(said(markup)).toBe(''));
});

describe('our own examples', () => {
  const files = (folder: string) => readdirSync(new URL(folder, root)).filter((file) => /\.(html|md)$/.test(file)).map((file) => `${folder}${file}`);
  it.each([...files('examples/'), ...files('dist/examples/')])('%s has no problems', (file) => expect(said(readFileSync(new URL(file, root), 'utf8'))).toBe(''));

  const right = meta.pages.flatMap((page) => page.examples.filter((example) => example.kind !== 'wrong').map((example, i) => ({ name: `${page.slug} ${i + 1}`, html: example.html })));
  it.each(right)('$name on its page has no problems', ({ html }) => expect(said(html)).toBe(''));
});
