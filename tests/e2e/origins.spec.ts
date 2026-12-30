import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { expect, meta, open, problems, test } from './helpers.ts';

/** The page of a screen: what it was read from, and the readings laid over it. */

const { rows } = JSON.parse(readFileSync(new URL('../../fidelity/results.json', import.meta.url), 'utf8')) as { rows: [screen: string, photo: string, part: string, off: number][] };
const parts = (name: string) => new Set(rows.filter(([screen]) => screen === name).map(([, , part]) => part)).size;
const measured = Object.keys(meta.screens).filter((name) => parts(name));

const live = '.show > spx-display';
const rings = '.show .spots button';
/** Where it is on the page, however far the page is scrolled. */
const place = (page: Page, selector: string) =>
  page.locator(selector).evaluate((node) => {
    const { x, y, width, height } = node.getBoundingClientRect();
    return [x + scrollX, y + scrollY, width, height];
  });
const show = (page: Page, name: 'Live' | 'Measured') => page.getByRole('group', { name: 'Show the screen' }).getByRole('button', { name }).click();

for (const name of Object.keys(meta.screens)) {
  test(`${name}: says which photographs it was read from and what in it is ours`, async ({ page }) => {
    await open(page, `/templates/${name}/`);
    const rows = page.locator('#where-it-comes-from + dl > div');
    const labels = await rows.locator('dt').allTextContents();
    expect(labels).toEqual(['Seen in', ...(parts(name) ? ['How close it is'] : []), 'Read from it', 'Ours']);
    for (const link of await rows.first().getByRole('link').all()) await expect(link).toHaveAttribute('href', /^https:\/\//);
    expect(await rows.first().getByRole('link').count()).toBeGreaterThan(0);
    await expect(page.getByRole('group', { name: 'Show the screen' })).toHaveCount(parts(name) ? 1 : 0);
  });
}

for (const name of measured) {
  test(`${name}: has a ring for every part that was measured, on the screen as it was photographed`, async ({ page }) => {
    await open(page, `/templates/${name}/`);
    const before = await place(page, live);
    await show(page, 'Measured');
    await expect(page.locator(rings)).toHaveCount(parts(name));
    await expect(page.locator(live)).toBeHidden();
    await expect(page.locator('.said')).toHaveText(/^\d+ readings, off by \d\.\d px on average\./);
    // The copy takes the place of the live screen to the pixel, or the page would jump and the rings would lie beside their parts.
    const after = await place(page, '.show > .plot > spx-display');
    after.forEach((side, i) => expect(Math.abs(side - before[i]!), String([before, after])).toBeLessThan(1));
    await show(page, 'Live');
    await expect(page.locator(live)).toBeVisible();
    await expect(page.locator(`${rings}, .said`)).toHaveCount(0);
  });
}

test('a ring lies on the tile it is about', async ({ page }) => {
  // Every one of them once lay 7 px to the left: the runner took the middle of the hidden stripes for that of the tile.
  await open(page, '/templates/mechanisms/');
  await show(page, 'Measured');
  const far = await page.locator('.show > .plot').evaluate((plot) => {
    const middle = (node: Element) => {
      const { left, right, top, bottom } = node.getBoundingClientRect();
      return [(left + right) / 2, (top + bottom) / 2] as const;
    };
    const unit = plot.getBoundingClientRect().width / 1920;
    const holders = [...plot.querySelectorAll('spx-state-tile, spx-docking-hooks')];
    const tiles = holders.flatMap((holder) => [...holder.shadowRoot!.querySelectorAll('.tile rect')].map(middle));
    return [...plot.querySelectorAll<HTMLElement>('.spots button')]
      .filter((ring) => /^(Hook|Latch|Umbilical) \d+,| tile,/.test(ring.ariaLabel!))
      .map((ring) => {
        const [x, y] = middle(ring);
        const off = Number(/off by ([\d.]+)/.exec(ring.ariaLabel!)![1]);
        return [ring.ariaLabel, Math.min(...tiles.map(([left, top]) => Math.hypot(left - x, top - y))) / unit - off] as const;
      });
  });
  expect(far.length).toBeGreaterThan(20);
  expect(far.some(([name]) => name!.startsWith('Hook 12,'))).toBe(true);
  expect(far.filter(([, by]) => by > 1)).toEqual([]);
});

test('a ring says how far off its part is, to a mouse and to the arrow keys', async ({ page }) => {
  await open(page, '/templates/propulsion/');
  await show(page, 'Measured');
  const said = page.locator('.said');
  const names = await page.locator(rings).evaluateAll((all) => all.map((ring) => ring.ariaLabel!.split(', off by')[0]!));
  // By hand: after a scroll on a slow machine, Bonker's hover() can keep `pointerenter` from the page (andreaskruszakin/Bonker#95).
  const ring = page.locator(rings).nth(3);
  await ring.scrollIntoViewIfNeeded();
  const box = (await ring.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(said).toContainText(`${names[3]}: `);
  await expect(said).toContainText(/px off in demo1_3\.$/);
  await page.locator(rings).first().focus();
  await expect(said).toContainText(`${names[0]}: `);
  await page.keyboard.press('ArrowRight');
  await expect(said).toContainText(`${names[1]}: `);
  await page.keyboard.press('End');
  await expect(said).toContainText(`${names.at(-1)}: `);
  await expect(page.locator(rings).last()).toBeFocused();
  // One stop, and none at the buttons of the copy, which do nothing.
  expect(await page.locator(`${rings}[tabindex="0"]`).count()).toBe(1);
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => !!document.activeElement?.closest('.show'))).toBe(false);
});

test('a moment, a key and the handle go back to the live screen', async ({ page }) => {
  await open(page, '/templates/propulsion/');
  await show(page, 'Measured');
  await page.getByRole('button', { name: 'Burn', exact: true }).click();
  await expect(page.locator(live)).toBeVisible();
  await show(page, 'Measured');
  await page.locator('.answer').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator(live)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Live' })).toHaveAttribute('aria-pressed', 'true');
});

for (const width of [1440, 390]) {
  test(`has nothing for axe to find with the rings on, at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, '/templates/vehicle/');
    await show(page, 'Measured');
    expect(await problems(page, 'main')).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
