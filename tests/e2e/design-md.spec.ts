import { readFileSync } from 'node:fs';
import { readDesign } from '../../site/src/design-md.mjs';
import { expect, mount, open, test } from './helpers';

const file = readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8');
const { css, html } = readDesign(file) as { css: string; html: Record<string, string> };

interface Word {
  text: string;
  left: number;
  right: number;
  top: number;
  color: string;
  size: number;
}

/** The plain parts in DESIGN.md, and the elements of the package they stand for, in the same order. */
const PAIRS: [part: string, width: string, elements: string][] = [
  ['Readout', '', '<spx-readout label="Altitude" value="393.3" unit="km"></spx-readout><spx-readout label="Cabin pressure" value="13.20" unit="psia" status="caution"></spx-readout><spx-readout size="heading" label="Active phase" value="Deorbit Coast"></spx-readout>'],
  ['Gauge and level', '', '<spx-gauge label="Pressure" unit="psia" value="14.70" max="20" caution-high="17"></spx-gauge><spx-level label="Battery 2 charge" value="27" style="width:100%"></spx-level>'],
  ['Panel', '668px', '<spx-panel kind="interrupt" heading="Crew Interrupt Conditions"><spx-row label="30° sustained attitude error" value="FAR FIELD POINTING"></spx-row><spx-row label="600°/m attitude rate" value="FAR FIELD POINTING"></spx-row></spx-panel>'],
  ['Button and command', '', '<spx-button>Reset</spx-button><spx-button kind="command">Initiate suit leak check</spx-button><spx-key label="Cancel" action="cancel"></spx-key><spx-key label="Execute" action="execute"></spx-key>'],
  ['Alert', '600px', '<spx-alert status="warning" time="14:31:09">Cabin temperature high</spx-alert><spx-alert status="caution" time="14:22:40" acknowledged>Loop A flow low</spx-alert>'],
];

for (const [part, width, elements] of PAIRS) {
  test(`${part}: the plain HTML draws what the elements draw`, async ({ page }) => {
    await mount(page, `<div class="spx" style="display:grid;gap:20px;justify-items:start;width:800px">${elements}</div><div></div>`);
    const [real, plain] = await page.evaluate(
      ([styles, markup, wide]) => {
        const [ours, beside] = document.querySelectorAll('#stage > div');
        const root = beside!.attachShadow({ mode: 'open' });
        root.innerHTML = `<style>${styles!.replace(':root', ':host')}</style><div class="spx" style="display:grid;gap:20px;justify-items:start;width:800px">${markup.replace('class="spx-level" style="', '$&width:100%;')}</div>`;
        /** Every word with its place in its part, its color and its size, and the size of each part. Words for a screen reader alone are a pixel big. */
        const read = (top: Element) =>
          [...top.children].map((piece) => {
            if (wide) (piece as HTMLElement).style.width = wide;
            const box = piece.getBoundingClientRect();
            const words: Word[] = [];
            const walk = (node: Node): void => {
              if (node instanceof HTMLElement && node.offsetWidth === 1) return;
              if (node instanceof Text && node.data.trim()) {
                const range = document.createRange();
                range.selectNodeContents(node);
                const { left, right, y } = range.getBoundingClientRect();
                // A word in a slot is drawn in the style of the slot.
                const style = getComputedStyle(node.assignedSlot ?? node.parentElement!);
                words.push({ text: node.data.trim(), left: left - box.left, right: right - box.right, top: y - box.top, color: style.color, size: parseFloat(style.fontSize) });
              }
              if (node instanceof HTMLSlotElement && node.assignedNodes().length) node.assignedNodes().forEach(walk);
              else if (node instanceof Element && node.shadowRoot) node.shadowRoot.childNodes.forEach(walk);
              else if (!(node instanceof HTMLStyleElement)) node.childNodes.forEach(walk);
            };
            walk(piece);
            return { size: [box.width, box.height], words };
          });
        return [read(ours!), read(root.querySelector('.spx')!)];
      },
      [css, html[part]!, width],
    );
    expect(plain!.length).toBe(real!.length);
    for (const [i, { size, words }] of plain!.entries()) {
      const element = real![i]!;
      expect(Math.abs(size[0]! - element.size[0]!), 'width').toBeLessThan(4);
      expect(Math.abs(size[1]! - element.size[1]!), 'height').toBeLessThan(3);
      // The element writes a number and its % apart, and the plain one together.
      const written = element.words.filter(({ text }) => text !== '%');
      expect(words.map(({ text }) => text.replace('%', ''))).toEqual(written.map(({ text }) => text));
      for (const [at, word] of words.entries()) {
        const other = written[at]!;
        expect(Math.abs(word.top - other.top), `${word.text}, from the top`).toBeLessThan(3);
        expect(Math.min(Math.abs(word.left - other.left), Math.abs(word.right - other.right)), `${word.text}, from the side`).toBeLessThan(3);
        expect(word.color, word.text).toBe(other.color);
        expect(Math.abs(word.size - other.size), `${word.text}, its size`).toBeLessThan(1);
      }
    }
  });
}

test('the page copies the whole file, and the download is the same one', async ({ page, browserName }) => {
  // Only Chromium lets a test read the clipboard back. In the others it writes down what the page puts there, and then lets it through.
  const reads = browserName === 'chromium';
  if (reads) await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  else
    await page.addInitScript(() => {
      const write = navigator.clipboard.write.bind(navigator.clipboard);
      const put = async (items: ClipboardItem[]) => {
        await write(items);
        Object.assign(window, { copied: await (await items[0]!.getType('text/plain')).text() });
      };
      Object.defineProperty(navigator.clipboard, 'write', { value: put });
    });
  await open(page, '/agents/design-md/');
  const copy = page.getByRole('button', { name: 'Copy the file' });
  await copy.click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate((real) => (real ? navigator.clipboard.readText() : (window as unknown as { copied: string }).copied), reads)).toBe(file);
  await expect(copy).toBeVisible();

  const link = page.getByRole('link', { name: 'Download' });
  const saved = page.waitForEvent('download');
  await link.click();
  const download = await saved;
  expect(download.suggestedFilename()).toBe('DESIGN.md');
  expect(readFileSync((await download.path())!, 'utf8')).toBe(file);
});
