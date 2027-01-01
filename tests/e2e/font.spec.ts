import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { Page } from '@playwright/test';
import { expect, open, test } from './helpers.ts';

const PAGE = '/evidence/font/';
const SAMPLE = 'Coast to Trunk Jettison 01:24:51';
const field = (page: Page) => page.getByRole('textbox', { name: 'Your words' });
const lines = (page: Page) => page.locator('[data-words] dd');
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);
const size = (page: Page) => lines(page).evaluateAll((both) => both.map((line) => getComputedStyle(line).fontSize));

test('both fonts draw what is written, and a phase of a flight when nothing is', async ({ page }) => {
  await open(page, PAGE);
  await expect(lines(page)).toHaveText([SAMPLE, SAMPLE]);
  expect(await page.evaluate(() => ['D-DIN', 'Lato'].map((name) => document.fonts.check(`1em '${name}'`)))).toEqual([true, true]);
  const before = await size(page);
  await field(page).fill('Go');
  await expect(lines(page)).toHaveText(['Go', 'Go']);
  const after = await size(page);
  expect(after[0], 'both lines are one size').toBe(after[1]);
  expect(parseFloat(after[0]!)).toBeGreaterThan(parseFloat(before[0]!));
  await field(page).fill('   ');
  await expect(lines(page)).toHaveText([SAMPLE, SAMPLE]);
  await field(page).fill('');
  await expect(lines(page)).toHaveText([SAMPLE, SAMPLE]);
  expect(await size(page)).toEqual(before);
});

for (const width of [390, 1440]) {
  test(`one word of 200 letters stays inside the page at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, PAGE);
    const word = 'Wm'.repeat(100);
    await field(page).fill(word);
    await expect(lines(page)).toHaveText([word, word]);
    expect(await wide(page)).toBeLessThanOrEqual(width);
    expect(await lines(page).evaluateAll((both) => both.every((line) => line.scrollWidth <= line.clientWidth))).toBe(true);
  });

  test(`the sample stands on as few lines at ${width} px as its size allows`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await open(page, PAGE);
    for (const words of ['Go', 'Dragon', ...(width === 1440 ? [SAMPLE] : [])]) {
      await field(page).fill(words);
      const rows = await lines(page).evaluateAll((both) =>
        both.map((line) => {
          const range = document.createRange();
          range.selectNodeContents(line);
          return range.getBoundingClientRect().height / parseFloat(getComputedStyle(line).lineHeight);
        }));
      expect(Math.max(...rows), words).toBeLessThan(1.5);
    }
  });
}

test('text twice as large stays inside the page', async ({ page }) => {
  await open(page, PAGE);
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  for (const width of [390, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect.poll(() => wide(page), `${width} px wide`).toBeLessThanOrEqual(width);
  }
});

test('a letter that a font lacks is shown, and named', async ({ page }) => {
  await open(page, PAGE);
  await field(page).fill('Żaneta 👩‍🚀');
  const other = page.locator('[data-words] small');
  await expect(other).toHaveText(['In another font: Ż 👩‍🚀', 'In another font: 👩‍🚀']);
  await field(page).fill('Zaneta');
  await expect(other).toHaveText(['', '']);
});

test('the keyboard reaches the field and the weights', async ({ page, browserName }) => {
  await open(page, PAGE);
  await field(page).focus();
  await page.keyboard.type('Dragon');
  await expect(lines(page)).toHaveText(['Dragon', 'Dragon']);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/evidence\/font\//);
  await expect(field(page)).toHaveValue('Dragon');
  // Safari's Tab goes past buttons unless its settings say otherwise.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.keyboard.press(tab);
  await page.keyboard.press(tab);
  const bold = page.getByRole('button', { name: 'Bold' });
  await expect(bold).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  await expect(lines(page).first()).toHaveCSS('font-weight', '700');
});

test('a link keeps the words, and markup in it is only text', async ({ page }) => {
  await open(page, PAGE);
  await field(page).fill('Falcon & Dragon');
  await expect(page).toHaveURL(/\?words=Falcon\+%26\+Dragon$/);
  await page.reload();
  await expect(lines(page)).toHaveText(['Falcon & Dragon', 'Falcon & Dragon']);
  const markup = '<img src=x onerror=alert(1)>';
  await open(page, `${PAGE}?words=${encodeURIComponent(markup)}`);
  await expect(lines(page)).toHaveText([markup, markup]);
  await expect(page.locator('[data-words] img')).toHaveCount(0);
});

test('only this page loads D-DIN, and its words are up before it', async ({ page, browserName }) => {
  const asked: string[] = [];
  page.on('request', (request) => request.url().includes('d-din') && asked.push(request.url()));
  await open(page, '/evidence/closeness/');
  await open(page, '/designing/type/');
  expect(asked).toEqual([]);
  let arrive = () => {};
  const held = new Promise<void>((done) => (arrive = done));
  await page.route('**/d-din-1.0/*', async (route) => {
    await held;
    await route.continue();
  });
  await page.goto(PAGE, { waitUntil: 'commit' });
  await expect(page.locator('.lead')).toBeVisible();
  if (browserName === 'chromium') await expect.poll(() => page.evaluate(() => performance.getEntriesByName('first-contentful-paint').length)).toBe(1);
  arrive();
  await expect.poll(() => asked.length).toBe(1);
});

test('the files of D-DIN are the ones its makers published', () => {
  const hash = (file: string) => createHash('sha256').update(readFileSync(new URL(`../../site/out/assets/d-din-1.0/${file}`, import.meta.url))).digest('hex').slice(0, 16);
  expect(['D-DIN.woff2', 'D-DIN-Bold.woff2'].map(hash)).toEqual(['41b210fad6e9eaa1', '9007288706aafe96']);
  expect(readFileSync(new URL('../../site/out/assets/d-din-1.0/COPYING.txt', import.meta.url), 'utf8')).toContain('Reserved Font Names "D-DIN"');
});
