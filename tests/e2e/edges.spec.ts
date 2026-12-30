import type { Page } from '@playwright/test';
import { expect, meta, mount, sheets, test } from './helpers.ts';

const LONG = 'Żaneta Brzęczyszczykiewicz-Wąż and the second crew interrupt conditions';
const WORD = 'Donaudampfschifffahrtsgesellschaftskapitän';

/** Text drawn outside the element that owns it, where it would lie on top of its neighbor. */
const spills = (page: Page) =>
  page.evaluate(() => {
    const found: string[] = [];
    const walk = (node: ParentNode) => {
      for (const host of node.querySelectorAll<HTMLElement>('*')) {
        const root = host.shadowRoot;
        if (!root) continue;
        walk(root);
        const box = host.getBoundingClientRect();
        if (!box.width) continue;
        const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        while (texts.nextNode()) {
          const text = texts.currentNode as Text;
          const parent = text.parentElement!;
          if (!text.data.trim() || parent.closest('style, .sr, svg, title')) continue;
          const range = document.createRange();
          range.selectNodeContents(text);
          const drawn = range.getBoundingClientRect();
          if (!drawn.width) continue;
          // Only what is painted counts, and a box on the way up can cut it. The box itself has to end somewhere too.
          let [left, right] = [drawn.left, drawn.right];
          for (let up: HTMLElement | null = parent; up; up = up.parentElement) {
            if (getComputedStyle(up).overflowX === 'visible') continue;
            const edge = up.getBoundingClientRect();
            [left, right] = [Math.max(left, edge.left), Math.min(right, edge.right)];
          }
          if (right > left && (left < box.left - 2 || right > box.right + 2)) found.push(`${host.localName} .${parent.className} ${Math.round(left - box.left)} to ${Math.round(right - box.right)}: ${text.data.trim().slice(0, 24)}`);
        }
      }
    };
    walk(document.querySelector('#stage')!);
    return [...new Set(found)];
  });

const stories = sheets.flatMap((page) => page.examples.filter((example) => example.kind === 'example').map((example, i) => ({ name: `${page.slug} ${i + 1}`, html: example.html })));
const named = stories.filter(({ html }) => /(heading|label|caption|eyebrow|state)="[^"]+"/.test(html) && !/<spx-(forward-view|globe)\b/.test(html));

for (const [kind, text] of [['a long name with accents and a hyphen', LONG], ['one word with nowhere to break', WORD]] as const) {
  for (const { name, html } of named) {
    test(`${name}: ${kind} stays inside`, async ({ page }) => {
      // The values that name a glyph or a state are attributes of their own, so only words people read are swapped.
      await mount(page, html.replace(/\b(heading|label|caption|eyebrow)="[^"]+"/g, `$1="${text}"`));
      expect(await spills(page)).toEqual([]);
    });
  }
}

test('nothing in it: a column, a bar, a panel and a timeline draw without content', async ({ page }) => {
  await mount(page, '<spx-column heading="Empty"></spx-column><spx-panel heading="Empty"></spx-panel><spx-bar></spx-bar><div style="height:300px"><spx-timeline></spx-timeline></div><spx-options label="Empty"></spx-options><spx-readout></spx-readout><spx-gauge></spx-gauge><spx-level></spx-level><spx-clock></spx-clock><spx-seats></spx-seats>');
  await expect(page.locator('spx-column')).toBeVisible();
});

test('a time as long as a sentence leaves an alert room for what is wrong', async ({ page }) => {
  await mount(page, `<div style="width:320px"><spx-alert time="${WORD} ${WORD}">Loop A flow low</spx-alert></div>`);
  expect(await page.locator('spx-alert').evaluate((alert) => alert.shadowRoot!.querySelector('.text')!.getBoundingClientRect().width)).toBeGreaterThan(80);
  expect(await spills(page)).toEqual([]);
});

test('a column of 200 rows scrolls and keeps its title', async ({ page }) => {
  const rows = Array.from({ length: 200 }, (_, i) => `<spx-row label="Valve ${i + 1}" value="${i % 2 ? 'Open' : 'Closed'}"></spx-row>`).join('');
  await mount(page, `<div style="height:500px;width:600px"><spx-column heading="Valves"><spx-panel heading="All of them">${rows}</spx-panel></spx-column></div>`);
  await page.getByRole('region', { name: 'Valves' }).focus();
  await page.keyboard.press('End');
  await expect(page.locator('spx-row').last()).toBeInViewport();
  await expect(page.getByRole('heading', { name: 'Valves', exact: true })).toBeInViewport();
});

test('a timeline of 60 phases brings the current one into view', async ({ page }) => {
  const phases = Array.from({ length: 60 }, (_, i) => `<spx-phase value="p${i}" label="Phase ${i + 1}"></spx-phase>`).join('');
  await mount(page, `<div style="height:500px"><spx-timeline value="p50"><spx-phase-group label="All">${phases}</spx-phase-group></spx-timeline></div>`);
  await expect(page.locator('spx-phase').nth(50)).toBeInViewport();
});

test('numbers out of range are drawn at the end of the scale, and the number itself is kept', async ({ page }) => {
  await mount(page, '<spx-gauge label="A" value="99999" max="20" unit="psia"></spx-gauge><spx-gauge label="B" value="-5" max="20"></spx-gauge><spx-level label="C" value="140"></spx-level>');
  await expect(page.getByRole('meter', { name: 'A' })).toContainText('99999');
  await expect(page.getByRole('meter', { name: 'B' })).toContainText('−5');
  const over = await page.locator('spx-level').evaluate((level) => {
    const [track, fill] = ['.track', '.fill'].map((part) => level.shadowRoot!.querySelector(part)?.getBoundingClientRect());
    return track && fill ? fill.right - track.right : 0;
  });
  expect(over).toBeLessThanOrEqual(1);
});

test('a number too long for a dial is set smaller, on the same line, and stays inside', async ({ page }) => {
  const gauge = (value: string) => ['ring', 'small', 'well'].map((look) => `<spx-gauge look="${look}" label="Loop" value="${value}" max="20" unit="psia"></spx-gauge>`).join('');
  await mount(page, gauge('14.7') + gauge('123456789012'));
  const boxes = await page.locator('spx-gauge').evaluateAll((all) =>
    all.map((dial) => {
      const [host, number] = [dial.getBoundingClientRect(), dial.shadowRoot!.querySelector('.number')!.getBoundingClientRect()];
      return { spare: Math.min(number.left - host.left, host.right - number.right), top: number.top - host.top };
    }),
  );
  expect(Math.min(...boxes.map(({ spare }) => spare))).toBeGreaterThan(4);
  for (const i of [0, 1, 2]) expect(Math.abs(boxes[i]!.top - boxes[i + 3]!.top)).toBeLessThan(1);
});

test('right to left: the text runs the other way and stays inside', async ({ page }) => {
  await mount(page, '<div dir="rtl"><spx-panel heading="مرحلة الالتحام"><spx-row label="الضغط" value="14.7"></spx-row></spx-panel><spx-stepper label="الصوت" value="50"></spx-stepper><spx-alert status="caution" time="14:22:40">ضغط منخفض</spx-alert></div>');
  expect(await spills(page)).toEqual([]);
});

test('reduced motion: nothing on a screen is animated', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/examples/vehicle');
  await mount(page, '<spx-alert status="warning">Cabin temperature high</spx-alert><spx-status state="running"></spx-status><spx-button kind="command" armed>Go</spx-button><div style="position:relative;height:300px"><spx-dialog open heading="Done"></spx-dialog></div>');
  const moving = await page.evaluate(() => document.getAnimations().filter((animation) => (animation.effect?.getComputedTiming().duration as number) > 1).length);
  expect(moving).toBe(0);
});

test('the glyph of a button stays in the button and off its words, for every kind and at any place on the page', async ({ page }) => {
  const kinds = meta.elements.find(({ tag }) => tag === 'spx-button')!.attributes.find(({ name }) => name === 'kind')!.values!;
  await mount(page, `<div style="padding: 90px 0 0 160px; display: grid; justify-items: start; gap: 20px">${kinds.map((kind) => `<spx-button kind="${kind}" icon="orbit">Center</spx-button>`).join('')}</div>`);
  const places = await page.locator('spx-button').evaluateAll((all) =>
    all.map((host) => {
      const icon = host.shadowRoot!.querySelector('spx-icon');
      if (!icon) return 'no glyph';
      const [button, glyph] = [host.shadowRoot!.querySelector('button')!, icon].map((node) => node.getBoundingClientRect()) as [DOMRect, DOMRect];
      const words = document.createRange();
      words.selectNodeContents(host);
      const text = words.getBoundingClientRect();
      const inside = glyph.left >= button.left && glyph.right <= button.right && glyph.top >= button.top && glyph.bottom <= button.bottom;
      return inside && (glyph.right <= text.left || glyph.left >= text.right) ? 'fine' : `${host.getAttribute('kind')}: glyph ${glyph.left} to ${glyph.right}, button ${button.left} to ${button.right}, words ${text.left} to ${text.right}`;
    }),
  );
  expect(places).toEqual(kinds.map(() => 'fine'));
});
