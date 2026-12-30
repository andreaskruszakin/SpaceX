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
          // Cut off by a box on the way up is a decision. Only what is painted counts.
          let cut = false;
          for (let up: HTMLElement | null = parent; up; up = up.parentElement) cut ||= getComputedStyle(up).overflowX !== 'visible';
          if (cut || !drawn.width) continue;
          if (drawn.left < box.left - 2 || drawn.right > box.right + 2) found.push(`${host.localName} .${parent.className} ${Math.round(drawn.left - box.left)} to ${Math.round(drawn.right - box.right)}: ${text.data.trim().slice(0, 24)}`);
        }
      }
    };
    walk(document.querySelector('#stage')!);
    return [...new Set(found)];
  });

const stories = sheets.flatMap((page) => page.examples.filter((example) => example.kind === 'example').map((example, i) => ({ name: `${page.slug} ${i + 1}`, html: example.html })));
const named = stories.filter(({ html }) => /(heading|label|caption|eyebrow|state)="[^"]+"/.test(html) && !/<qd-(forward-view|globe)\b/.test(html));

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
  await mount(page, '<qd-column heading="Empty"></qd-column><qd-panel heading="Empty"></qd-panel><qd-bar></qd-bar><div style="height:300px"><qd-timeline></qd-timeline></div><qd-options label="Empty"></qd-options><qd-readout></qd-readout><qd-gauge></qd-gauge><qd-level></qd-level><qd-clock></qd-clock><qd-seats></qd-seats>');
  await expect(page.locator('qd-column')).toBeVisible();
});

test('a time as long as a sentence leaves an alert room for what is wrong', async ({ page }) => {
  await mount(page, `<div style="width:320px"><qd-alert time="${WORD} ${WORD}">Loop A flow low</qd-alert></div>`);
  expect(await page.locator('qd-alert').evaluate((alert) => alert.shadowRoot!.querySelector('.text')!.getBoundingClientRect().width)).toBeGreaterThan(80);
  expect(await spills(page)).toEqual([]);
});

test('a column of 200 rows scrolls and keeps its title', async ({ page }) => {
  const rows = Array.from({ length: 200 }, (_, i) => `<qd-row label="Valve ${i + 1}" value="${i % 2 ? 'Open' : 'Closed'}"></qd-row>`).join('');
  await mount(page, `<div style="height:500px;width:600px"><qd-column heading="Valves"><qd-panel heading="All of them">${rows}</qd-panel></qd-column></div>`);
  await page.getByRole('region', { name: 'Valves' }).focus();
  await page.keyboard.press('End');
  await expect(page.locator('qd-row').last()).toBeInViewport();
  await expect(page.getByRole('heading', { name: 'Valves', exact: true })).toBeInViewport();
});

test('a timeline of 60 phases brings the current one into view', async ({ page }) => {
  const phases = Array.from({ length: 60 }, (_, i) => `<qd-phase value="p${i}" label="Phase ${i + 1}"></qd-phase>`).join('');
  await mount(page, `<div style="height:500px"><qd-timeline value="p50"><qd-phase-group label="All">${phases}</qd-phase-group></qd-timeline></div>`);
  await expect(page.locator('qd-phase').nth(50)).toBeInViewport();
});

test('numbers out of range are drawn at the end of the scale, and the number itself is kept', async ({ page }) => {
  await mount(page, '<qd-gauge label="A" value="99999" max="20" unit="psia"></qd-gauge><qd-gauge label="B" value="-5" max="20"></qd-gauge><qd-level label="C" value="140"></qd-level>');
  await expect(page.getByRole('meter', { name: 'A' })).toContainText('99999');
  await expect(page.getByRole('meter', { name: 'B' })).toContainText('−5');
  const over = await page.locator('qd-level').evaluate((level) => {
    const [track, fill] = ['.track', '.fill'].map((part) => level.shadowRoot!.querySelector(part)?.getBoundingClientRect());
    return track && fill ? fill.right - track.right : 0;
  });
  expect(over).toBeLessThanOrEqual(1);
});

test('right to left: the text runs the other way and stays inside', async ({ page }) => {
  await mount(page, '<div dir="rtl"><qd-panel heading="مرحلة الالتحام"><qd-row label="الضغط" value="14.7"></qd-row></qd-panel><qd-stepper label="الصوت" value="50"></qd-stepper><qd-alert status="caution" time="14:22:40">ضغط منخفض</qd-alert></div>');
  expect(await spills(page)).toEqual([]);
});

test('reduced motion: nothing on a screen is animated', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/examples/vehicle');
  await mount(page, '<qd-alert status="warning">Cabin temperature high</qd-alert><qd-status state="running"></qd-status><qd-button kind="command" armed>Go</qd-button><div style="position:relative;height:300px"><qd-dialog open heading="Done"></qd-dialog></div>');
  const moving = await page.evaluate(() => document.getAnimations().filter((animation) => (animation.effect?.getComputedTiming().duration as number) > 1).length);
  expect(moving).toBe(0);
});

test('the glyph of a button stays in the button and off its words, for every kind and at any place on the page', async ({ page }) => {
  const kinds = meta.elements.find(({ tag }) => tag === 'qd-button')!.attributes.find(({ name }) => name === 'kind')!.values!;
  await mount(page, `<div style="padding: 90px 0 0 160px; display: grid; justify-items: start; gap: 20px">${kinds.map((kind) => `<qd-button kind="${kind}" icon="orbit">Center</qd-button>`).join('')}</div>`);
  const places = await page.locator('qd-button').evaluateAll((all) =>
    all.map((host) => {
      const icon = host.shadowRoot!.querySelector('qd-icon');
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
