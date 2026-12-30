import type { Page } from '@playwright/test';
import { expect, test } from './helpers.ts';

/** The frame of the documentation: menu, settings, search, and the code under an example. Each is played with a pointer and with keys. */

const ready = async (page: Page, path: string) => {
  await page.goto(path);
  await page.evaluate(() => customElements.whenDefined('spx-timeline'));
  await page.evaluate(() => document.fonts.ready);
};
const left = (page: Page, selector: string) => page.locator(selector).evaluate((node) => Math.round(node.getBoundingClientRect().left));
const menu = '#menu';
const settings = '#settings';

test.describe('on a desk', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the menu closes, stays closed on the next page, and comes back', async ({ page }) => {
    await ready(page, '/components/gauge/usage/');
    const button = page.locator('header').getByRole('button', { name: 'Menu' });
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator(menu).getByRole('link', { name: 'Gauge' }), 'where you are').toHaveAttribute('aria-current', 'page');
    await button.click();
    await expect(page.locator(menu)).toBeHidden();
    await expect.poll(() => left(page, '.c-main')).toBe(0);
    await ready(page, '/patterns/command/');
    await expect(page.locator(menu)).toBeHidden();
    await page.locator('header').getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator(menu)).toBeVisible();
    await expect.poll(() => left(page, '.c-main')).toBe(296);
  });

  test('the menu keeps what was opened and how far it was scrolled', async ({ page }) => {
    await ready(page, '/components/gauge/');
    await page.locator(menu).getByText('Templates', { exact: true }).click();
    await page.locator(menu).evaluate((node) => (node.scrollTop = 300));
    const top = await page.locator(menu).evaluate((node) => node.scrollTop);
    await page.locator('.tabs').getByRole('link', { name: 'Usage' }).click();
    await page.waitForURL('**/usage/');
    await expect(page.locator(`${menu} details[data-key=templates]`)).toHaveAttribute('open');
    expect(await page.locator(menu).evaluate((node) => node.scrollTop)).toBe(top);
  });

  test('settings stand open beside an element, and one that was closed stays closed', async ({ page }) => {
    await ready(page, '/components/gauge/');
    await expect(page.locator(settings)).toBeVisible();
    await page.getByRole('button', { name: 'Close the settings' }).click();
    await expect(page.locator(settings)).toBeHidden();
    await expect(page.locator('header').getByRole('button', { name: 'Settings' }), 'focus goes back to what opens it').toBeFocused();
    await ready(page, '/components/level/');
    await expect(page.locator(settings)).toBeHidden();
    await page.locator('.play').getByRole('button', { name: 'Settings' }).click();
    await expect(page.locator(settings)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator(settings)).toBeHidden();
  });

  test('a setting changes the element and the code under it, and Reset takes it all back', async ({ page }) => {
    await ready(page, '/components/gauge/');
    const gauge = page.locator('.config .stage spx-gauge').first();
    const code = page.locator('.config .code');
    const before = await code.textContent();
    await page.getByRole('textbox', { name: 'label', exact: true }).fill('Loop <B>');
    await expect(gauge).toHaveAttribute('label', 'Loop <B>');
    await expect(code).toContainText('Loop <B>');
    const value = page.getByRole('textbox', { name: 'value', exact: true });
    await value.fill('10');
    await value.press('ArrowUp');
    await value.press('Shift+ArrowUp');
    await expect(value).toHaveValue('21');
    await page.getByRole('button', { name: 'Less value' }).click();
    await expect(gauge).toHaveAttribute('value', '20');
    await value.fill('-');
    await expect(gauge, 'half a number is not a number').toHaveAttribute('value', '20');
    await page.getByRole('button', { name: 'Less value' }).click();
    await expect(value, 'a step counts from the last number there was').toHaveValue('19');
    await page.getByRole('button', { name: 'Reset' }).click();
    expect(await code.textContent()).toBe(before);
    await expect(gauge).not.toHaveAttribute('label', 'Loop <B>');
  });

  test('one element is set up at a time, and the first of several says so', async ({ page }) => {
    for (const slug of ['button', 'readout', 'gauge', 'level', 'chip', 'icon']) {
      await ready(page, `/components/${slug}/`);
      await expect(page.locator('.config [data-stage] > *'), slug).toHaveCount(1);
    }
    await ready(page, '/components/bar/');
    await page.locator('#settings summary', { hasText: 'spx-tab' }).hover();
    await expect(page.locator('.config spx-tab[data-set]')).toHaveCount(1);
    await expect(page.locator('.config spx-tab').first()).toHaveAttribute('data-set');
    await page.locator('h1').hover();
    await expect(page.locator('.config spx-tab[data-set]')).toHaveCount(0);
  });

  test('the logo stands clear of what is beside it, whichever panels are open', async ({ page }) => {
    await ready(page, '/components/gauge/');
    const room = () =>
      page.evaluate(() => {
        const [button, logo, tools] = ['header [data-toggle="start"]', '.c-name', '.c-tools'].map((part) => document.querySelector(part)!.getBoundingClientRect());
        return [logo!.left - button!.right, tools!.left - logo!.right].map(Math.round);
      });
    for (const width of [1000, 1100, 1280, 1366, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      for (const name of ['Menu', 'Menu', 'Settings', 'Settings']) {
        await page.locator('header').getByRole('button', { name }).click();
        await expect.poll(async () => Math.min(...(await room())), `${width} px, after ${name}`).toBeGreaterThanOrEqual(12);
      }
    }
  });

  test('the button that closes a panel stays in reach when the panel is scrolled', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 420 });
    await ready(page, '/components/gauge/');
    const close = page.getByRole('button', { name: 'Close the settings' });
    const at = (await close.boundingBox())!;
    await page.locator(settings).evaluate((node) => (node.scrollTop = 200));
    expect(await page.locator(settings).evaluate((node) => node.scrollTop), 'there is something to scroll').toBeGreaterThan(100);
    expect(Math.abs((await close.boundingBox())!.y - at.y)).toBeLessThan(2);
    await close.click();
    await expect(page.locator(settings)).toBeHidden();
  });

  test('every field has room for what is typed, and every table for its sentences', async ({ page }) => {
    for (const path of ['/components/gauge/', '/components/button/', '/components/stepper/']) {
      await ready(page, path);
      expect(await page.locator('#settings .entry').evaluateAll((all) => all.filter((field) => field.getBoundingClientRect().width < 120).map((field) => field.ariaLabel)), path).toEqual([]);
      await page.goto(`${path}api/`);
      expect(await page.locator('.props td:last-child').evaluateAll((all) => all.filter((cell) => cell.getBoundingClientRect().width < 260).map((cell) => cell.textContent)), `${path}api/`).toEqual([]);
    }
  });

  test('words far too long for an example keep their start in view', async ({ page }) => {
    const words = 'Donaudampfschifffahrtsgesellschaftskapitän and Żaneta Brzęczyszczykiewicz-Wąż';
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const slug of ['button', 'readout', 'clock', 'alert']) {
        await ready(page, `/components/${slug}/`);
        if (width === 390) await page.getByRole('button', { name: 'Settings' }).last().click();
        for (const field of await page.locator('#settings input[type=text]:not([inputmode])').all()) await field.fill(words);
        const at = await page.locator('.config .stage').evaluate((stage) => Math.round(stage.querySelector('*')!.getBoundingClientRect().left - stage.getBoundingClientRect().left));
        expect(at, `${slug} at ${width} px`).toBeGreaterThanOrEqual(16);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${slug} at ${width} px`).toBeLessThanOrEqual(width);
      }
    }
  });

  test('a switch and a list set what they say', async ({ page }) => {
    await ready(page, '/components/button/');
    const button = page.locator('.config .stage spx-button').first();
    await page.getByRole('switch', { name: 'disabled' }).click();
    await expect(button).toHaveAttribute('disabled');
    await expect(page.locator('.config .code')).toContainText('disabled');
    await page.getByRole('combobox', { name: 'kind' }).click();
    await page.getByRole('option', { name: 'halt' }).click();
    await expect(button).toHaveAttribute('kind', 'halt');
    await page.getByRole('textbox', { name: 'Words' }).fill('Zażółć gęślą jaźń');
    await expect(button).toHaveText('Zażółć gęślą jaźń');
  });

  test('a list has the keys of a native one', async ({ page }) => {
    await ready(page, '/components/button/');
    const kind = page.getByRole('combobox', { name: 'kind' });
    const at = () => page.locator('[data-at]').textContent();
    await kind.focus();
    await page.keyboard.press('ArrowDown');
    await expect(kind).toHaveAttribute('aria-expanded', 'true');
    expect(await at()).toBe('outline (default)');
    await page.keyboard.press('End');
    expect(await at()).toBe('pill');
    await page.keyboard.press('Home');
    await page.keyboard.press('h');
    expect(await at(), 'the first letters').toBe('halt');
    await page.keyboard.press('Escape');
    await expect(kind).toHaveAttribute('aria-expanded', 'false');
    await expect(kind).toHaveText('outline (default)');
    await expect(page.locator(settings), 'Escape closes the list and leaves the panel').toBeVisible();
    await page.keyboard.press('Enter');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(kind).toHaveText('command');
    await expect(kind).toBeFocused();
    // The same press that opened it closes it.
    await kind.click();
    await kind.click();
    await expect(kind).toHaveAttribute('aria-expanded', 'false');
  });

  test('the question mark beside a setting says what it does', async ({ page }) => {
    await ready(page, '/components/gauge/');
    await page.getByRole('button', { name: 'What label does' }).click();
    const tip = page.locator('.tip:popover-open');
    await expect(tip).toBeVisible();
    const box = (await tip.boundingBox())!;
    expect(box.x + box.width, 'inside the window').toBeLessThanOrEqual(1440);
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    await expect(page.locator(settings)).toBeVisible();
  });

  test('a tip goes when its button scrolls away', async ({ page }) => {
    await ready(page, '/components/gauge/');
    await page.getByRole('button', { name: 'What label does' }).click();
    await expect(page.locator('.tip:popover-open')).toBeVisible();
    await page.locator(settings).evaluate((node) => (node.scrollTop = 200));
    await expect(page.locator('.tip:popover-open')).toHaveCount(0);
  });

  test('a number field says when what is in it is no number', async ({ page }) => {
    await ready(page, '/components/gauge/');
    const value = page.getByRole('textbox', { name: 'value', exact: true });
    const row = page.locator('.set-row[data-name="value"]');
    await value.fill('-');
    await expect(value, 'it may still become one').toHaveAttribute('aria-invalid', 'false');
    await value.fill('abc');
    await expect(value).toHaveAttribute('aria-invalid', 'true');
    await expect(row).toContainText('Not a number, so nothing changed.');
    await page.getByRole('button', { name: 'More value' }).click();
    await expect(value).toHaveAttribute('aria-invalid', 'false');
    await expect(row).not.toContainText('Not a number');
  });

  test('the row of tabs and the title stay where they are from one tab to the next', async ({ page }) => {
    for (const width of [1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const places: string[] = [];
      for (const tab of ['', 'examples/', 'usage/', 'accessibility/', 'api/']) {
        await ready(page, `/components/button/${tab}`);
        places.push(
          await page.evaluate(() => {
            const [row, title] = ['.tabs a', '.tabs + h1'].map((part) => document.querySelector(part)!);
            const { left, top } = row!.getBoundingClientRect();
            return [Math.round(left), Math.round(top), Math.round(title!.getBoundingClientRect().left), getComputedStyle(title!).fontSize].join(' ');
          }),
        );
      }
      expect([...new Set(places)], `${width} px wide`).toHaveLength(1);
    }
  });

  test('the code is in one language on every page', async ({ page }) => {
    await ready(page, '/components/gauge/examples/');
    await page.locator('.play').nth(1).getByRole('button', { name: 'React' }).click();
    for (const code of await page.locator('.play .code').all()) await expect(code).toContainText("import 'spacex-unofficial-design-system/components/gauge.js'");
    await ready(page, '/components/level/');
    await expect(page.locator('.play .code')).toContainText('export const Example');
    await expect(page.getByRole('combobox', { name: 'Code language' })).toHaveText('React');
    await page.locator('.play').getByRole('button', { name: 'Vue' }).click();
    await expect(page.locator('.play .code')).toContainText('<template>');
    await expect(page.getByRole('combobox', { name: 'Code language' })).toHaveText('Vue');
  });

  test('search opens with a key, finds a page, and goes there', async ({ page }) => {
    await ready(page, '/');
    await page.keyboard.press('/');
    const field = page.getByRole('searchbox');
    await expect(field).toBeFocused();
    await expect(page.locator('.found a')).toHaveCount(5);
    await field.fill('gauge');
    await expect(page.locator('.found a[data-at]')).toHaveText(/^Gauge/);
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('Enter');
    await page.waitForURL('**/components/gauge/');
    await page.keyboard.press('Control+k');
    await page.getByRole('searchbox').fill('zzz <b>');
    await expect(page.locator('.found')).toContainText('Nothing here matches "zzz <b>".');
    await expect(page.getByRole('group', { name: 'Show only' }), 'nothing to choose between').toBeHidden();
    await page.getByRole('searchbox').fill('Brzęczyszczykiewicz'.repeat(12));
    await expect(page.locator('.found')).toContainText('Nothing here matches');
    expect(await page.locator('.found').evaluate((node) => node.scrollWidth - node.clientWidth), 'a word with nowhere to break').toBe(0);
    await page.keyboard.press('Escape');
    await expect(page.getByRole('searchbox')).toBeHidden();
  });

  test('search shows one part of the site when asked', async ({ page }) => {
    await ready(page, '/');
    await page.locator('header').getByRole('button', { name: 'Search' }).click();
    await page.getByRole('searchbox').fill('caution');
    const parts = page.getByRole('group', { name: 'Show only' });
    await parts.getByRole('button', { name: 'Tokens' }).click();
    await expect(page.locator('.found h3')).toHaveText(['Tokens']);
    await expect(parts.getByRole('button', { name: 'Tokens' })).toBeFocused();
  });

  test('the wide page moves no box when a panel slides, only transforms', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'only Chromium counts layout shifts');
    await ready(page, '/components/gauge/usage/');
    await page.evaluate(() => {
      Object.assign(window, { shifts: 0 });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) if (!(entry as unknown as { hadRecentInput: boolean }).hadRecentInput) (window as unknown as { shifts: number }).shifts++;
      }).observe({ type: 'layout-shift' });
    });
    await page.locator('header').getByRole('button', { name: 'Menu' }).click();
    const names = await page.evaluate(() => document.getAnimations().flatMap((animation) => (animation.effect instanceof KeyframeEffect ? animation.effect.getKeyframes().flatMap((frame) => Object.keys(frame).filter((name) => !['offset', 'easing', 'composite', 'computedOffset'].includes(name))) : [])));
    expect([...new Set(names)].filter((name) => !['transform', 'translate', 'visibility', 'backgroundColor', 'opacity'].includes(name))).toEqual([]);
  });
});

test('with less room, the settings take the place of the menu', async ({ page }) => {
  await page.setViewportSize({ width: 1100, height: 800 });
  await ready(page, '/components/gauge/');
  await expect(page.locator(settings)).toBeHidden();
  await page.locator('header').getByRole('button', { name: 'Settings' }).click();
  await expect(page.locator(settings)).toBeVisible();
  await expect(page.locator(menu)).toBeHidden();
  await page.locator('header').getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator(menu)).toBeVisible();
  await expect(page.locator(settings)).toBeHidden();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the menu lies over the page, holds the focus, and gives it back', async ({ page }) => {
    await ready(page, '/components/gauge/');
    await expect(page.locator(menu)).toBeHidden();
    const button = page.locator('header').getByRole('button', { name: 'Menu' });
    await button.click();
    await expect(page.locator(menu)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Close the menu' })).toBeFocused();
    expect(await page.locator('.c-main').evaluate((node) => (node as HTMLElement).inert)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator(menu)).toBeHidden();
    await expect(button).toBeFocused();
    await button.click();
    await page.mouse.click(380, 500);
    await expect(page.locator(menu), 'a press beside it').toBeHidden();
    expect(await page.locator('.c-main').evaluate((node) => (node as HTMLElement).inert)).toBe(false);
  });

  test('the settings come from below and leave the element in view', async ({ page }) => {
    await ready(page, '/components/gauge/');
    await page.locator('.play').getByRole('button', { name: 'Settings' }).click();
    await expect(page.locator(settings)).toBeVisible();
    await expect.poll(() => page.locator(settings).evaluate((node) => Math.round(node.getBoundingClientRect().top))).toBeGreaterThan(300);
    // The page is still on its way up when the sheet has arrived.
    const between = () =>
      page.evaluate(() => {
        const [stage, sheet] = ['.config .stage', '#settings'].map((part) => document.querySelector(part)!.getBoundingClientRect());
        return stage!.top >= 56 && stage!.top < 120 && sheet!.top - stage!.top > 200;
      });
    await expect.poll(between, 'under the header and above the sheet').toBe(true);
  });

  test('a table of attributes reads down, with nothing cut off at the side', async ({ page }) => {
    await ready(page, '/components/button/api/');
    const table = page.locator('.table.props').first();
    expect(await table.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(0);
    expect(await table.locator('td:last-child').evaluateAll((all) => all.filter((cell) => cell.getBoundingClientRect().width < 260).length)).toBe(0);
    await expect(table.getByRole('row').nth(1).getByRole('cell').first()).toBeVisible();
  });

  test('the page you are on is in view among the tabs', async ({ page }) => {
    await ready(page, '/components/gauge/api/');
    const box = (await page.locator('.tabs [aria-current]').boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  });
});

test('an example with a script of its own works: reading to the end switches the button on', async ({ page }) => {
  await ready(page, '/components/scroll/examples/');
  const button = page.locator('#finish');
  await expect(button).toHaveJSProperty('disabled', true);
  await page.locator('#after-check').getByRole('region').focus();
  await page.keyboard.press('End');
  await expect(button).toHaveJSProperty('disabled', false);
});

test('search says when its list did not load, and tries again', async ({ page }) => {
  await ready(page, '/');
  // Refused inside the page, because a request the browser refuses is an error in the console.
  await page.evaluate(() => {
    const real = window.fetch;
    let first = true;
    window.fetch = (...all) => (first ? ((first = false), Promise.resolve(new Response('', { status: 503 }))) : real(...all));
  });
  await page.locator('header').getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('.found')).toContainText("didn't load");
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.found a')).toHaveCount(5);
});

test('nothing moves by itself when a person asked for less motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ready(page, '/');
  const along = () => page.evaluate(() => (document.querySelector('[data-earth] spx-globe') as unknown as { along: number; longitude: number }).along);
  const first = await along();
  await page.waitForTimeout(1300);
  expect(await along()).toBe(first);
  await page.locator('header').getByRole('button', { name: 'Menu' }).click();
  expect(await page.locator('.c-main').evaluate((node) => node.getAnimations().length)).toBe(0);
});
