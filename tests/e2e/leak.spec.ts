import type { Page } from '@playwright/test';
import { expect, needsCard, open, problems, test } from './helpers.ts';

/** Scrolls until a part of the story is at the middle of the stage: 1.5 is halfway from the second to the third. */
const go = async (page: Page, at: number) => {
  await page.evaluate((where) => {
    const root = document.querySelector('.leak')!;
    const scene = root.querySelector('.scene')!;
    const { height, width } = scene.getBoundingClientRect();
    const top = Number.parseFloat(getComputedStyle(scene).top);
    const middle = width >= root.clientWidth ? (top + height + innerHeight) / 2 : top + height / 2;
    const middles = [...root.querySelectorAll(':scope > ol > li')].map((part) => part.getBoundingClientRect()).map((box) => box.top + box.height / 2 + scrollY);
    const from = Math.min(Math.floor(where), middles.length - 2);
    scrollTo({ top: middles[from]! + (middles[from + 1]! - middles[from]!) * (where - from) - middle, behavior: 'instant' });
  }, at);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
};
const start = async (page: Page) => {
  await open(page, '/');
  await page.locator('.leak').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.leak .world') && !document.querySelector('.leak :not(:defined)'));
};
const gauge = '.leak spx-gauge[label="Cabin pressure"]';
/** How bad it is, in each of the three places that say so. */
const said = (page: Page) =>
  page.evaluate((name) => {
    const status = (selector: string) => (document.querySelector(selector) as unknown as { status: string }).status;
    const alert = document.querySelector<HTMLElement>('.leak spx-alert')!;
    return [status(name), status('.leak spx-dock-item[value="air"]'), alert.hidden ? 'neutral' : status('.leak spx-alert')].map((one) => (one === 'rate' ? 'neutral' : one));
  }, gauge);

test('the air leaves while the page goes down, and comes back on the way up', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  for (const [at, level] of [[0, 'neutral'], [1, 'caution'], [2, 'warning'], [3, 'warning'], [4, 'neutral'], [2, 'warning'], [1, 'caution'], [0, 'neutral']] as const) {
    await go(page, at);
    await expect.poll(() => said(page), `at part ${at + 1}`).toEqual([level, level, level]);
  }
  await expect(page.locator(gauge).locator('.number')).toHaveText('14.70');
});

test('what the words are about is in the picture beside them, on every size of window', async ({ page }) => {
  test.slow();
  const parts = [[0, gauge], [1, gauge], [2, '.leak spx-alert'], [2, '.leak spx-dock-item[value="air"]'], [3, '.leak spx-key[label="Depress response"]'], [4, gauge]] as const;
  for (const [width, height] of [[390, 844], [320, 568], [844, 390], [820, 1180], [1010, 700], [1440, 900], [2560, 1300]] as const) {
    await page.setViewportSize({ width, height });
    await start(page);
    for (const [at, selector] of parts) {
      await go(page, at);
      const out = await page.evaluate((name) => {
        const [box, inner] = [document.querySelector('.leak .scene')!, document.querySelector(name)!].map((node) => node.getBoundingClientRect());
        return Math.max(box!.left - inner!.left, inner!.right - box!.right, box!.top - inner!.top, inner!.bottom - box!.bottom);
      }, selector);
      expect(out, `${selector} in part ${at + 1} at ${width} by ${height}`).toBeLessThanOrEqual(1);
      // The picture lies over the words on a phone, so they have to be under it when they are read.
      const words = page.locator('.leak > ol > li').nth(at).locator('h3');
      const covered = await words.evaluate((node) => {
        const { left, top, height: high } = node.getBoundingClientRect();
        return !node.contains(document.elementFromPoint(left + 4, top + high / 2));
      });
      expect(covered, `the words of part ${at + 1} at ${width} by ${height}`).toBe(false);
    }
  }
});

test('the key under the cover ends the leak, by hand and from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  const guard = page.locator('.leak spx-guard').first();
  const key = guard.getByRole('button', { name: 'Depress response' });
  await go(page, 2);
  await expect(guard, 'closed until the story gets there').not.toHaveAttribute('open', '');
  expect(await page.locator('.leak .keys').evaluate((node: HTMLElement) => node.inert), 'and no stop for Tab where nobody sees it').toBe(true);
  for (const press of [() => key.click(), async () => (await key.focus(), page.keyboard.press('Enter'))]) {
    await go(page, 3);
    await expect(guard).toHaveAttribute('open', '');
    await press();
    await expect.poll(() => said(page)).toEqual(['neutral', 'neutral', 'neutral']);
    await expect(page.locator('.leak > ol > li').last()).toBeInViewport();
  }
});

type Craft = HTMLElement & { yaw: number };
const yaw = (page: Page) => page.evaluate(() => document.querySelector<Craft>('.leak .craft')!.yaw);

test('the craft on the screen is the 3D one, and goes round once while the story is told', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  await needsCard(page);
  await expect(page.locator('.leak spx-model.craft[name="dragon"]')).toHaveAttribute('ready', '');
  await go(page, 0);
  await expect.poll(async () => Math.round(await yaw(page))).toBe(0);
  const first = await page.locator('.leak .craft canvas').evaluate((node: HTMLCanvasElement) => node.toDataURL().length);
  expect(first, 'it has drawn itself').toBeGreaterThan(5000);
  await go(page, 1);
  await expect.poll(async () => Math.round(await yaw(page))).toBe(90);
});

test('the craft stands still for someone who asks for less motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  await needsCard(page);
  await expect(page.locator('.leak spx-model.craft')).toHaveAttribute('ready', '');
  const first = await yaw(page);
  for (const at of [1, 2]) {
    await go(page, at);
    expect(await yaw(page)).toBe(first);
  }
});

test('passes axe in each part', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await start(page);
  for (const at of [0, 1, 2, 3, 4]) {
    await go(page, at);
    expect(await problems(page, '.leak'), `part ${at + 1}`).toEqual([]);
  }
});

test('with less motion the picture is one of the five and never on its way', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await start(page);
  const seen = new Set<string>();
  for (let at = 0; at <= 4; at += 0.125) {
    await go(page, at);
    seen.add(await page.locator('.leak .world').evaluate((node: HTMLElement) => node.style.transform));
  }
  expect(seen.size).toBe(5);
});

// A rule with `:has([value])` makes Chromium look at the whole page again when a `value` attribute changes, 10 ms each time. A property costs nothing.
test('the pressure moves without a change to the attributes of the page', async ({ page }) => {
  await start(page);
  await go(page, 0);
  await page.evaluate((name) => {
    const changes: string[] = [];
    Object.assign(window, { changes });
    new MutationObserver((list) => changes.push(...list.map((one) => one.attributeName!))).observe(document.querySelector(name)!, { attributes: true, attributeFilter: ['value'] });
  }, gauge);
  for (let at = 0; at <= 2; at += 0.1) await go(page, at);
  expect(await page.evaluate(() => (window as unknown as { changes: string[] }).changes)).toEqual([]);
});

test('without a script the story is there to read, with no empty box beside it', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto('/');
  await expect(page.locator('.leak > ol h3')).toHaveCount(5);
  await expect(page.locator('.leak .scene, .flight, [data-trial]').filter({ visible: true })).toHaveCount(0);
  await page.close();
});

test('the first screen pays for itself alone until somebody is there', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const asked: string[] = [];
  page.on('request', (request) => asked.push(new URL(request.url()).pathname));
  await open(page, '/');
  await page.waitForLoadState('networkidle');
  const screens = () => asked.filter((path) => path.startsWith('/assets/screens-')).length;
  expect(screens()).toBe(0);
  await page.mouse.move(300, 300);
  await expect.poll(screens).toBe(1);
});
