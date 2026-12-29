import { readdirSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { expect, problems, test } from './helpers.ts';

const out = new URL('../../site/out/', import.meta.url);
const all = (readdirSync(out, { recursive: true }) as string[]).filter((file) => file.endsWith('.html')).sort();
const screens = all.filter((file) => file.startsWith('examples/'));
const pages = all.filter((file) => !file.startsWith('examples/'));

const settled = async (page: Page) => {
  await page.evaluate(() => customElements.whenDefined('qd-timeline'));
  await page.evaluate(() => document.fonts.ready);
};

for (const file of pages) {
  test(`${file}: loads, fits a phone and a desk, and passes axe`, async ({ page }) => {
    // axe reads all eight screens on this one, 12 seconds of work on a busy machine.
    if (file === 'screens.html') test.slow();
    // Nothing is caught halfway through a fade.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${file}`);
      await settled(page);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), `${width} px wide`).toBeLessThanOrEqual(width);
    }
    expect(await page.evaluate(() => document.body.innerText), 'a value that was never filled in').not.toMatch(/\b(undefined|NaN|\[object Object\])/);
    // The examples marked wrong are wrong on purpose. A page of examples repeats names and starts headings anywhere.
    await page.evaluate(() => document.querySelectorAll('.wrong .stage').forEach((stage) => stage.remove()));
    expect(await problems(page, 'html', ['landmark-unique', 'heading-order'])).toEqual([]);
  });

  test(`${file}: every link goes somewhere`, async ({ page, request, browserName }) => {
    test.skip(browserName !== 'chromium', 'the links are the same in every browser');
    await page.goto(`/${file}`);
    const links = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href]')].map((a) => (a as HTMLAnchorElement).href))].filter((href) => href.startsWith(location.origin)));
    const dead: string[] = [];
    for (const href of links) {
      const [path = '', hash] = href.split('#');
      const response = await request.get(path);
      if (!response.ok()) dead.push(href);
      else if (hash && !(await response.text()).includes(`id="${decodeURIComponent(hash)}"`)) dead.push(href);
    }
    expect(dead).toEqual([]);
  });
}

for (const file of screens) {
  test(`${file}: a whole screen draws, fits its window and passes axe`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/${file}`);
    await settled(page);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([1280, 720]);
    expect(await problems(page, 'html')).toEqual([]);
  });
}

test('the page thumbnails are the real components', async ({ page }) => {
  await page.goto('/components/');
  await settled(page);
  const empty = await page.evaluate(() => [...document.querySelectorAll('.faces > li')].filter((li) => !li.querySelector(':scope [class] *') || li.getBoundingClientRect().height < 80).map((li) => li.textContent));
  expect(empty).toEqual([]);
});

test('the copy button puts the install line on the clipboard', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'the clipboard can only be read back here');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/start.html');
  await page.locator('[data-copy]').first().click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('npm install');
});

/** The home page's console, played the way a person would. The screens are drawn small there, so the buttons are pressed where they are shown. */
test('the console on the home page flies a slew from the glass and the keys', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await settled(page);
  const pointing = () => page.evaluate(() => (document.querySelector('.dash qd-bar [slot=state]') as unknown as { value: string }).value);
  const armed = () => page.evaluate(() => document.querySelectorAll('.dash qd-button[armed]').length);
  await expect.poll(pointing).toBe('Deorbit Burn Slew');
  await page.getByRole('button', { name: 'Left display' }).click();
  await page.locator('.dash qd-button[kind=command]').first().click();
  await expect.poll(armed).toBe(1);
  expect(await pointing(), 'nothing is sent by arming').toBe('Deorbit Burn Slew');
  await page.locator('.dash qd-key[action=execute]').first().click();
  await expect.poll(armed).toBe(0);
  await expect.poll(pointing).toBe('Far Field Pointing');
});

test('a key under the glass puts one display to sleep and wakes it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await settled(page);
  const asleep = () => page.evaluate(() => document.querySelectorAll('.screens > qd-display[asleep]').length);
  await page.locator('.dash qd-key[label="Display 3"]').click();
  await expect.poll(asleep).toBe(1);
  await page.locator('.dash qd-key[label="Display 3"]').click();
  await expect.poll(asleep).toBe(0);
});

test('picking one moves none of the others', async ({ page }) => {
  const places = (selector: string) => page.locator(selector).evaluateAll((all) => all.map((one) => Math.round(one.getBoundingClientRect().left * 10) / 10));
  await page.goto('/');
  await settled(page);
  const tabs = '.flight .pick button';
  const before = await places(tabs);
  await page.locator(tabs).nth(2).click();
  await expect(page.locator(tabs).nth(2)).toHaveAttribute('aria-pressed', 'true');
  expect(await places(tabs)).toEqual(before);

  const nav = '.s-top nav a';
  await page.goto('/components/');
  const there = await places(nav);
  await page.goto('/tokens');
  expect(await places(nav)).toEqual(there);
});

test('the settings beside an element never lie over each other', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const slug of ['readout', 'panel', 'button', 'gauge']) {
    await page.goto(`/components/${slug}`);
    await page.locator('.config .row').first().waitFor();
    // The glyphs scroll in a box of their own, so it is the box that counts and not what is in it.
    const over = await page.locator('.config .row').evaluateAll((rows) =>
      rows.filter((row, i) => i && row.getBoundingClientRect().left === rows[i - 1]!.getBoundingClientRect().left && row.getBoundingClientRect().top < rows[i - 1]!.lastElementChild!.getBoundingClientRect().bottom - 1).map((row) => row.textContent),
    );
    expect(over, slug).toEqual([]);
  }
});

test('a screen among others on a page looks as it does alone', async ({ page }) => {
  test.slow();
  const layout = (within: string) =>
    page.locator(`${within} qd-display`).evaluate((display) => {
      const screen = display.getBoundingClientRect();
      return [...display.querySelectorAll('*')].map((node) => {
        const { left, top, width, height } = node.getBoundingClientRect();
        // Nothing drawn, such as a gradient or a closed dialog, has no place either.
        return width && height ? [left - screen.left, top - screen.top, width, height] : [];
      });
    });
  for (const name of ['orbit', 'map', 'forward-view', 'procedure', 'cabin', 'audio', 'vehicle']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/evidence.html');
    await settled(page);
    await page.locator(`.pick [data-screen="${name}"]`).click();
    const { width } = (await page.locator(`[data-for="${name}"] qd-display`).boundingBox())!;
    const among = await layout(`[data-for="${name}"]`);
    // Alone at the same width, because a browser rounds small letters.
    await page.setViewportSize({ width: Math.round(width), height: 900 });
    await page.goto(`/examples/${name}.html`);
    await settled(page);
    const alone = await layout('main >');
    expect(among.filter((box, i) => box.some((px, side) => Math.abs(px - (alone[i]![side] ?? 0)) > 1)), name).toEqual([]);
  }
});
