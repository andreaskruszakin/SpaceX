import type { Page } from '@playwright/test';
import { expect, open, test } from './helpers.ts';

/** What stands round every page of the documentation: the bar of places, the menu, the stars, the search and the list of what is on the page.
 *  Then the example at the top of a component page, with its controls. Each is played with a pointer and with keys. */

const menu = '#menu';
const bar = '.c-bar';
/** The controls of the example at the top, and the example. */
const panel = '.config .panel';
/** Somebody who has touched the element has it to themselves, so it doesn't play its states in the middle of a test. */
const take = (page: Page) => page.locator('.config .stage').click({ position: { x: 4, y: 4 } });

test.describe('on a desk', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('the places stand on the lower edge of the window, and there is no menu button and no settings', async ({ page }) => {
    await open(page, '/components/gauge/');
    const box = (await page.locator(bar).boundingBox())!;
    expect(box.y + box.height, 'no gap under it').toBe(900);
    expect(Math.abs(box.x + box.width / 2 - 720), 'in the middle').toBeLessThan(1);
    await expect(page.locator(bar).getByRole('link')).toHaveText(['Overview', 'Guides', 'Components', 'Patterns', 'Templates', 'Vehicles', 'Tokens', 'Evidence']);
    await expect(page.locator(bar).locator('[aria-current]')).toHaveText('Components');
    await expect(page.getByRole('button', { name: /menu|settings/i })).toHaveCount(0);
    for (const [name, title] of [['Tokens', 'Tokens'], ['Evidence', 'How close it is'], ['Components', 'Components']] as const) {
      await page.locator(bar).getByRole('link', { name }).click();
      await expect(page.locator(bar).locator('[aria-current]')).toHaveText(name);
      await expect(page.locator('h1').first()).toHaveText(title);
    }
  });

  test('the slanted ends of the bar open the place beside them, and what is cut away belongs to the page', async ({ page }) => {
    await open(page, '/components/gauge/');
    const presses = () =>
      page.locator(bar).evaluate((node) => {
        const { left, right, top, bottom } = node.getBoundingClientRect();
        const at = (x: number, y: number) => {
          const hit = document.elementFromPoint(x, y);
          return node.contains(hit) ? hit!.closest('a, button')?.textContent : 'the page';
        };
        const [first, , third] = [...node.querySelectorAll('li')].map((item) => item.getBoundingClientRect());
        // The first place reaches into the slant, and the corner of its box that lies outside the tray isn't part of it.
        return [at(left + 12, bottom - 4), at(right - 12, bottom - 4), at(left + 4, top + 4), at(first!.left + 4, top + 4), at(right - 4, top + 4), at(third!.left + 20, innerHeight - 1)];
      });
    expect(await presses()).toEqual(['Overview', 'Evidence', 'the page', 'the page', 'the page', 'Components']);
    await page.setViewportSize({ width: 820, height: 900 });
    // The menu beside the page goes first.
    await expect.poll(presses).toEqual(['Overview', 'Menu', 'the page', 'the page', 'the page', 'Components']);
  });

  test('the sides of the bar and the corners of the menu have the slope of the dock on the displays', async ({ page }) => {
    await open(page, '/components/dock/');
    /** The first length in a cut shape says how far its upper corner is in, the last one how far down its side ends. */
    const lengths = (node: Element, part: string | null) => {
      const all = getComputedStyle(node, part).clipPath.match(/[\d.]+px/g)!.map(parseFloat);
      return [all[0]!, all.at(-1)!] as const;
    };
    const dock = await page.locator('spx-dock nav').first().evaluate((node) => {
      const [across, strip] = getComputedStyle(node, '::before').clipPath.match(/[\d.]+px/g)!.filter((_, i, all) => !i || i === all.length - 1).map(parseFloat);
      return ((node as HTMLElement).offsetHeight - strip!) / across!;
    });
    expect(dock).toBeCloseTo(3 / 4, 2);
    const [across, down] = await page.locator(bar).evaluate(lengths, '::before');
    expect(down / across).toBeCloseTo(dock, 2);
    await page.setViewportSize({ width: 390, height: 844 });
    for (const [selector, part] of [[bar, '::before'], ['.c-menu', null]] as const) {
      const [across, down] = await page.locator(selector).evaluate(lengths, part);
      expect(down / across, selector).toBeCloseTo(dock, 2);
    }
  });

  test('the bar fits every window, slants included', async ({ page }) => {
    await open(page, '/evidence/closeness/');
    for (const width of [320, 390, 699, 700, 999, 1000, 1099, 1100, 1920]) {
      await page.setViewportSize({ width, height: 700 });
      const box = (await page.locator(bar).boundingBox())!;
      // A window with a scrollbar has 15 px less for its page.
      const spare = width >= 1000 ? 14 : 0;
      expect(box.width, `${width} px wide`).toBeLessThanOrEqual(width - spare);
      expect(box.x, `${width} px wide`).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height, `${width} px wide`).toBe(700);
      const places = await page.locator(`${bar} li`).evaluateAll((all) => all.map((item) => item.getBoundingClientRect()).filter((item) => item.width).map(({ left, right }) => [left, right]));
      for (const [i, [left]] of places.entries()) if (i) expect(left, `${width} px wide, place ${i + 1}`).toBeGreaterThanOrEqual(places[i - 1]![1]! - 0.5);
    }
  });

  test('the end of a page and the end of the menu can be read above the bar', async ({ page }) => {
    await open(page, '/components/gauge/');
    await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' }));
    await page.locator(menu).evaluate((node) => (node.scrollTop = 1e6));
    const top = (await page.locator(bar).boundingBox())!.y;
    for (const last of ['.c-foot .who small', '.c-foot .ways', `${menu} .pages li:last-child a >> nth=-1`]) {
      const box = (await page.locator(last).boundingBox())!;
      expect(box.y + box.height, last).toBeLessThanOrEqual(top);
    }
  });

  test('the menu shows where you are and keeps its place from one page to the next', async ({ page }) => {
    await open(page, '/components/thrusters/');
    const here = page.locator(`${menu} [aria-current=page]`);
    await expect(here).toHaveText('Thrusters');
    await expect(here, 'far down the list').toBeInViewport({ ratio: 1 });
    await open(page, '/components/gauge/');
    await page.locator(menu).evaluate((node) => (node.scrollTop = 160));
    // A click with the pointer may scroll the menu first to reach the link, and then the place to keep is another one.
    await page.locator(menu).getByRole('link', { name: 'Level' }).evaluate((link: HTMLElement) => link.click());
    await expect(here).toHaveText('Level');
    // About once in 25 pages WebKit puts it at 161.
    expect(Math.abs((await page.locator(menu).evaluate((node) => node.scrollTop)) - 160)).toBeLessThanOrEqual(1);
  });

  test('the stars are the number GitHub gives, asked for once an hour', async ({ page }) => {
    let asked = 0;
    let stars = 0;
    await page.route('https://api.github.com/**', (route) => {
      asked++;
      return route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { stargazers_count: stars } });
    });
    const link = page.locator('[data-stars]');
    const again = async (count: number) => {
      stars = count;
      await page.evaluate(() => localStorage.removeItem('stars'));
      await open(page, '/components/gauge/');
    };
    await open(page, '/components/gauge/');
    await expect.poll(() => asked).toBe(1);
    // The page keeps the answer, and it must not do that after `again` has emptied its memory.
    await page.waitForLoadState('networkidle');
    await expect(link.locator('b'), 'none yet, so no number').toBeHidden();
    await expect(link).toHaveAttribute('href', 'https://github.com/andreaskruszakin/SpaceX');
    for (const [count, words] of [[999, '999'], [1000, '1k'], [204000, '204k']] as const) {
      await again(count);
      await expect(link.locator('b')).toHaveText(words);
    }
    const before = asked;
    await open(page, '/components/level/');
    await expect(link.locator('b'), 'known from the page before').toHaveText('204k');
    await page.waitForLoadState('networkidle');
    expect(asked).toBe(before);
  });

  test('a page says nothing about it when GitHub gives no answer', async ({ page }) => {
    // Answered inside the page, because a request the browser refuses is an error in the console.
    await page.addInitScript(() => {
      const real = window.fetch;
      window.fetch = (...all) => (String(all[0]).includes('api.github.com') ? Promise.resolve(new Response('', { status: 403 })) : real(...all));
    });
    await open(page, '/components/gauge/');
    const before = await page.locator('[data-stars]').textContent();
    await page.waitForLoadState('networkidle');
    expect(await page.locator('[data-stars]').textContent()).toBe(before);
  });

  test('the logo stands clear of what is beside it', async ({ page }) => {
    await open(page, '/components/gauge/');
    await expect(page.locator('[data-stars] b')).toHaveText('12.3k');
    for (const width of [1000, 1100, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const room = await page.evaluate(() => document.querySelector('.find')!.getBoundingClientRect().left - document.querySelector('.c-name')!.getBoundingClientRect().right);
      expect(room, `${width} px`).toBeGreaterThanOrEqual(24);
    }
  });

  test('the list of what is on the page follows the reader, and takes them there', async ({ page }) => {
    await open(page, '/tokens/color/');
    const at = page.locator('.toc [aria-current]');
    const mark = () => page.locator('.toc .mark').evaluate((node) => Math.round(node.getBoundingClientRect().top - node.parentElement!.getBoundingClientRect().top));
    await expect(at).toHaveText('Ground');
    expect(await mark()).toBe(0);
    await page.locator('.toc').getByRole('link', { name: 'State' }).click();
    await expect(at).toHaveText('State');
    await expect(page).toHaveURL(/#state$/);
    const head = (await page.locator('#state').boundingBox())!;
    expect(head.y, 'under the strip on top').toBeGreaterThanOrEqual(64);
    expect(head.y).toBeLessThan(300);
    // The mark glides, and stops beside the words.
    await expect.poll(async () => Math.abs((await mark()) - (await at.evaluate((node) => (node as HTMLElement).offsetTop)))).toBeLessThan(2);
    await expect(page.locator('.toc'), 'it stays in the window').toBeInViewport({ ratio: 1 });
    await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' }));
    await expect(at).toHaveText((await page.locator('.toc a').last().textContent())!);
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(at).toHaveText('Ground');
  });

  test('a page leads on to the next one and back', async ({ page }) => {
    await open(page, '/components/gauge/');
    await page.locator('.pager .next').click();
    await expect(page.locator('h1')).toHaveText('Level');
    // In Firefox a click, or the end of the test, while a page still loads fails it: https://github.com/andreaskruszakin/Bonker/issues/98
    await page.waitForSelector('html[data-drawn]');
    await page.locator('.pager .previous').click();
    await expect(page.locator('h1')).toHaveText('Gauge');
    await page.waitForSelector('html[data-drawn]');
  });

  test('a page at rest runs nothing: no frame is asked for while no display and no Earth is in the window', async ({ page }) => {
    await page.addInitScript(() => {
      const real = window.requestAnimationFrame.bind(window);
      Object.assign(window, { frames: 0 });
      window.requestAnimationFrame = (act) => {
        (window as unknown as { frames: number }).frames++;
        return real(act);
      };
    });
    const frames = async () => {
      const count = () => page.evaluate(() => (window as unknown as { frames: number }).frames);
      const before = await count();
      await page.waitForTimeout(500);
      return (await count()) - before;
    };
    await open(page, '/developing/introduction/');
    await expect.poll(frames).toBe(0);
    await open(page, '/');
    await expect.poll(frames, 'the Earth on the home page').toBeGreaterThan(0);
    await page.evaluate(() => document.querySelector('.line-up')!.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect.poll(frames, 'the vehicles on the home page, which stand still').toBe(0);
    await open(page, '/templates/orbit/');
    await expect.poll(frames, 'a screen in the window').toBeGreaterThan(0);
    await page.evaluate(() => scrollTo({ top: 1e6, behavior: 'instant' }));
    await expect.poll(frames, 'the same screen out of it').toBe(0);
  });

  test('a control changes the element and the code under it, and Reset takes it all back', async ({ page }) => {
    await open(page, '/components/gauge/');
    await take(page);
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

  test('dragging the name of a number turns it', async ({ page }) => {
    await open(page, '/components/gauge/');
    await take(page);
    const name = (await page.locator(`${panel} .row[data-name="caution-high"] .label`).boundingBox())!;
    const [x, y] = [name.x + 20, name.y + name.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 13, y, { steps: 4 });
    await expect(page.locator('.config spx-gauge')).toHaveAttribute('caution-high', '5');
    await page.mouse.move(x - 12, y, { steps: 4 });
    await page.mouse.up();
    await expect(page.locator('.config spx-gauge')).toHaveAttribute('caution-high', '1');
    await page.mouse.move(x + 60, y, { steps: 4 });
    await expect(page.locator('.config spx-gauge'), 'let go').toHaveAttribute('caution-high', '1');
  });

  test('one element is set up at a time, and the first of several says so', async ({ page }) => {
    for (const slug of ['button', 'readout', 'gauge', 'level', 'chip', 'icon']) {
      await open(page, `/components/${slug}/`);
      await expect(page.locator('.config [data-stage] > *'), slug).toHaveCount(1);
    }
    await open(page, '/components/bar/');
    await page.locator(panel).getByRole('button', { name: 'spx-tab' }).click();
    await expect(page.locator('.config spx-tab[data-set]')).toHaveCount(1);
    await expect(page.locator('.config spx-tab').first()).toHaveAttribute('data-set');
    // The focus is on the button that was pressed, and while it is, somebody is at the controls.
    await page.evaluate(() => (document.activeElement as HTMLElement).blur());
    await page.locator('h1').hover();
    await expect(page.locator('.config spx-tab[data-set]')).toHaveCount(0);
  });

  test('every control has room for what is typed, and every table for its sentences', async ({ page }) => {
    for (const path of ['/components/gauge/', '/components/button/', '/components/stepper/']) {
      await open(page, path);
      expect(await page.locator(`${panel} .row.string .entry`).evaluateAll((all) => all.filter((field) => field.getBoundingClientRect().width < 120).map((field) => field.ariaLabel)), path).toEqual([]);
      expect(await page.locator('.props td:last-child').evaluateAll((all) => all.filter((cell) => cell.getBoundingClientRect().width < 260).map((cell) => cell.textContent)), path).toEqual([]);
    }
  });

  test('words far too long for an example keep their start in view', async ({ page }) => {
    const words = 'Donaudampfschifffahrtsgesellschaftskapitän and Żaneta Brzęczyszczykiewicz-Wąż';
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const slug of ['button', 'readout', 'clock', 'alert']) {
        await open(page, `/components/${slug}/`);
        for (const field of await page.locator(`${panel} .row.string input`).all()) await field.fill(words);
        const at = await page.locator('.config .stage').evaluate((stage) => Math.round(stage.querySelector('*')!.getBoundingClientRect().left - stage.getBoundingClientRect().left));
        expect(at, `${slug} at ${width} px`).toBeGreaterThanOrEqual(16);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${slug} at ${width} px`).toBeLessThanOrEqual(width);
      }
    }
  });

  test('a switch, a list and a row of words set what they say', async ({ page }) => {
    await open(page, '/components/button/');
    await take(page);
    const button = page.locator('.config .stage spx-button').first();
    await page.getByRole('switch', { name: 'disabled' }).click();
    await expect(button).toHaveAttribute('disabled');
    await expect(page.locator('.config .code')).toContainText('disabled');
    await page.getByRole('combobox', { name: 'kind' }).click();
    await page.getByRole('option', { name: 'halt' }).click();
    await expect(button).toHaveAttribute('kind', 'halt');
    await page.getByRole('textbox', { name: 'Words' }).fill('Zażółć gęślą jaźń');
    await expect(button).toHaveText('Zażółć gęślą jaźń');
    await open(page, '/components/gauge/');
    await take(page);
    await page.getByRole('group', { name: 'look' }).getByRole('button', { name: 'well' }).click();
    await expect(page.locator('.config spx-gauge')).toHaveAttribute('look', 'well');
    await page.getByRole('group', { name: 'look' }).getByRole('button', { name: 'ring' }).click();
    await expect(page.locator('.config spx-gauge')).toHaveAttribute('look', 'ring');
    await expect(page.locator('.config .code'), 'what it is anyway is not written down').not.toContainText('look');
  });

  test('a list has the keys of a native one', async ({ page }) => {
    await open(page, '/components/button/');
    const kind = page.getByRole('combobox', { name: 'kind' });
    const at = () => page.locator('[data-at]').textContent();
    await kind.focus();
    await page.keyboard.press('ArrowDown');
    await expect(kind).toHaveAttribute('aria-expanded', 'true');
    expect(await at()).toBe('outline');
    await page.keyboard.press('End');
    expect(await at()).toBe('pill');
    await page.keyboard.press('Home');
    await page.keyboard.press('h');
    expect(await at(), 'the first letters').toBe('halt');
    await page.keyboard.press('Escape');
    await expect(kind).toHaveAttribute('aria-expanded', 'false');
    await expect(kind).toHaveText('outline');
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

  test('a row says what it does under the controls, and to a screen reader', async ({ page }) => {
    await open(page, '/components/gauge/');
    const hint = page.locator(`${panel} .hint`);
    await page.locator(`${panel} .row[data-name="unit"]`).hover();
    const says = (await hint.textContent())!;
    expect(says.length).toBeGreaterThan(10);
    await page.getByRole('textbox', { name: 'digits', exact: true }).focus();
    await expect(hint).not.toHaveText(says);
    await expect(hint, 'with the name of the row in front').toHaveAttribute('data-name', 'digits');
    await expect(page.locator(`${panel} [data-now]`), 'and that row is marked').toHaveAttribute('data-name', 'digits');
    expect(await page.getByRole('textbox', { name: 'unit', exact: true }).getAttribute('aria-description')).toBe(says);
  });

  test('a number field says when what is in it is no number', async ({ page }) => {
    await open(page, '/components/gauge/');
    await take(page);
    const value = page.getByRole('textbox', { name: 'value', exact: true });
    const row = page.locator('.row[data-name="value"]');
    await value.fill('-');
    await expect(value, 'it may still become one').toHaveAttribute('aria-invalid', 'false');
    await value.fill('abc');
    await expect(value).toHaveAttribute('aria-invalid', 'true');
    await expect(row).toContainText('Not a number, so nothing changed.');
    await page.getByRole('button', { name: 'More value' }).click();
    await expect(value).toHaveAttribute('aria-invalid', 'false');
    await expect(row).not.toContainText('Not a number');
  });

  test('the element plays its states once, its controls and its code say the same, and all of it ends as it began', async ({ page }) => {
    await open(page, '/components/gauge/');
    const code = page.locator('.config .code pre');
    const value = page.getByRole('textbox', { name: 'value', exact: true });
    const seen = await page.evaluate(async () => {
      const all: string[][] = [];
      const [gauge, field, code] = ['.config spx-gauge', '.row[data-name="value"] input', '.config .code'].map((part) => document.querySelector(part)!);
      const began = performance.now();
      const first = code!.textContent;
      while (performance.now() - began < 9000) {
        const now = gauge!.getAttribute('value')!;
        const written = document.querySelector('.config .code')!.textContent!.match(/value="([^"]*)"/)![1]!;
        if (all.at(-1)?.[0] !== now) all.push([now, (field as HTMLInputElement).value, written]);
        if (all.length > 2 && document.querySelector('.config .code')!.textContent === first) break;
        await new Promise((resolve) => setTimeout(resolve, 40));
      }
      return all;
    });
    expect(seen.length, 'it plays').toBeGreaterThan(3);
    for (const all of seen) expect(new Set(all).size, all.join(', ')).toBe(1);
    // A busy browser may see the first value after the play has begun, so it comes from the page as it was sent.
    const sent = (await (await page.request.get('/components/gauge/')).text()).match(/<spx-gauge[^>]* value="([^"]*)"/)![1];
    expect(seen.at(-1)![0], 'and ends where it began').toBe(sent);
    // Whoever takes hold of a control has the element to themselves.
    await open(page, '/components/gauge/');
    await expect.poll(() => value.inputValue()).toBe('2.4');
    await value.focus();
    await expect(value).toHaveValue('0.07');
    await page.waitForTimeout(1500);
    await expect(value).toHaveValue('0.07');
    await expect(code).toContainText('value="0.07"');
  });

  test('a card on the index plays while the pointer is on it', async ({ page }) => {
    await open(page, '/components/introduction/');
    const card = page.locator('.faces > li', { has: page.getByRole('link', { name: 'Gauge' }) });
    const value = () => card.locator('spx-gauge').first().getAttribute('value');
    await card.scrollIntoViewIfNeeded();
    const before = await value();
    await card.hover();
    await expect.poll(value).not.toBe(before);
    await page.locator('.head > h1').hover();
    await expect.poll(value).toBe(before);
  });

  test('what is under an example stands in one block, and nothing in it moves when the language changes', async ({ page }) => {
    await open(page, '/components/keys/');
    const box = async (part: string) => (await page.locator(part).first().boundingBox())!;
    const middle = ({ y, height }: { y: number; height: number }) => y + height / 2;
    const [names, copy, code, rows, ground, whole] = await Promise.all(['.config .play-bar .names', '.config .play-bar .copy', '.config .code', `${panel} .rows`, `${panel} .ground-row`, '.config'].map(box));
    expect(Math.abs(middle(names!) - middle(copy!)), 'the languages and Copy are on one line').toBeLessThan(1);
    expect(copy!.x + copy!.width, 'Copy ends where the code does').toBeCloseTo(code!.x + code!.width, 0);
    expect(code!.y + code!.height, 'the code and the last row end on one line').toBeCloseTo(ground!.y + ground!.height, 0);
    expect(whole!.y + whole!.height - code!.y - code!.height, 'with the room under them that is beside them').toBeCloseTo(code!.x - whole!.x, 0);
    const hint = await box(`${panel} .hint`);
    expect(hint.y - rows!.y - rows!.height, 'what a row does is said right under the rows').toBeLessThanOrEqual(12);
    const places = () => page.locator('.config :is(.play-bar button, .code, .panel)').evaluateAll((all) => all.map((item) => Object.values(item.getBoundingClientRect().toJSON() as Record<string, number>).map(Math.round)));
    const before = await places();
    await page.locator('.config').getByRole('button', { name: 'React' }).click();
    await expect(page.locator('.config .code')).toContainText('export const Example');
    expect(await places()).toEqual(before);
  });

  test('the code is in one language on every page', async ({ page }) => {
    await open(page, '/components/gauge/');
    await page.locator('.play').nth(1).getByRole('button', { name: 'React' }).click();
    for (const code of await page.locator('.play .code').all()) await expect(code).toContainText("import 'spacex-unofficial-design-system/components/gauge.js'");
    await open(page, '/components/level/');
    await expect(page.locator('.config .code')).toContainText('export const Example');
    await page.locator('.config').getByRole('button', { name: 'Vue' }).click();
    await expect(page.locator('.config .code')).toContainText('<template>');
    await expect(page.locator('.play').nth(1).getByRole('button', { name: 'Vue' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('search opens with a key, finds a page, and goes there', async ({ page }) => {
    await open(page, '/');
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
    await page.waitForFunction(() => 'drawn' in document.documentElement.dataset);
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
    await open(page, '/');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.getByRole('searchbox').fill('caution');
    const parts = page.getByRole('group', { name: 'Show only' });
    await parts.getByRole('button', { name: 'Tokens' }).click();
    await expect(page.locator('.found h3')).toHaveText(['Tokens']);
    await expect(parts.getByRole('button', { name: 'Tokens' })).toBeFocused();
  });

  test('the list that search reads is fetched once, and what was picked keeps the focus', async ({ page }) => {
    // The pointer on the button, opening it and the letters each want the list. Three answers used to come one after the other, and the last one drew the row of parts again under the finger.
    let asked = 0;
    await page.route('**/search.json', async (route) => {
      await new Promise((done) => setTimeout(done, 300 * ++asked));
      await route.continue();
    });
    await open(page, '/');
    await page.getByRole('button', { name: 'Search' }).click();
    await page.getByRole('searchbox').fill('caution');
    const tokens = page.getByRole('group', { name: 'Show only' }).getByRole('button', { name: 'Tokens' });
    await tokens.click();
    await expect(tokens).toBeFocused();
    await page.waitForTimeout(900);
    await expect(tokens).toBeFocused();
    expect(asked).toBe(1);
  });

  test('nothing on a page moves while it loads and plays', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'only Chromium counts layout shifts');
    await page.addInitScript(() => {
      Object.assign(window, { moved: 0 });
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) (window as unknown as { moved: number }).moved += entry.value;
      }).observe({ type: 'layout-shift', buffered: true });
    });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['/', '/components/gauge/', '/components/introduction/', '/patterns/space/']) {
        await open(page, path);
        await page.waitForTimeout(1200);
        expect(await page.evaluate(() => (window as unknown as { moved: number }).moved), `${path} at ${width} px`).toBeLessThan(0.02);
      }
    }
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the menu lies over the page, holds the focus, and gives it back', async ({ page }) => {
    await open(page, '/components/gauge/');
    await expect(page.locator(menu)).toBeHidden();
    const button = page.locator(bar).getByRole('button', { name: 'Menu' });
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await button.click();
    await expect(page.locator(menu)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Close the menu' })).toBeFocused();
    await expect(page.locator(menu).getByRole('navigation', { name: 'All places' }).getByRole('link')).toHaveCount(8);
    expect(await page.locator('.c-main').evaluate((node) => (node as HTMLElement).inert)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(page.locator(menu)).toBeHidden();
    await expect(button).toBeFocused();
    await button.click();
    await expect(page.locator(menu)).toBeVisible();
    await page.mouse.click(200, 40);
    await expect(page.locator(menu), 'a press beside it').toBeHidden();
    expect(await page.locator('.c-main').evaluate((node) => (node as HTMLElement).inert)).toBe(false);
    await button.click();
    await page.setViewportSize({ width: 1440, height: 900 });
    expect(await page.locator('.c-main').evaluate((node) => (node as HTMLElement).inert), 'turned to a wide window').toBe(false);
  });

  test('a place that is only in the menu is marked on the button that opens it', async ({ page }) => {
    for (const [path, name] of [['/tokens/color/', 'Menu'], ['/patterns/command/', 'Patterns'], ['/', 'Overview']] as const) {
      await open(page, path);
      await expect(page.locator(`${bar} li:has(i)`).filter({ visible: true }), path).toHaveText(name);
    }
  });

  test('the element stays in view while its attributes scroll past', async ({ page }) => {
    await open(page, '/components/gauge/');
    await page.locator(`${panel} .row`).nth(5).evaluate((node) => scrollBy({ top: node.getBoundingClientRect().top - 420, behavior: 'instant' }));
    const stage = (await page.locator('.config .stage').boundingBox())!;
    expect(stage.y).toBeGreaterThanOrEqual(56);
    expect(stage.y).toBeLessThan(80);
  });

  test('a table of attributes reads down, with nothing cut off at the side', async ({ page }) => {
    await open(page, '/components/button/');
    const table = page.locator('.table.props').first();
    expect(await table.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(0);
    expect(await table.locator('td:last-child').evaluateAll((all) => all.filter((cell) => cell.getBoundingClientRect().width < 260).length)).toBe(0);
    await expect(table.getByRole('row').nth(1).getByRole('cell').first()).toBeVisible();
  });
});

test('an example with a script of its own works: reading to the end switches the button on', async ({ page }) => {
  await open(page, '/components/scroll/');
  const button = page.locator('#finish');
  await expect(button).toHaveJSProperty('disabled', true);
  await page.locator('#after-check').getByRole('region').focus();
  await page.keyboard.press('End');
  await expect(button).toHaveJSProperty('disabled', false);
});

test('search says when its list did not load, and tries again', async ({ page }) => {
  await open(page, '/');
  // Refused inside the page, because a request the browser refuses is an error in the console.
  await page.evaluate(() => {
    const real = window.fetch;
    window.fetch = (...all) => (String(all[0]).includes('search.json') ? Promise.resolve(new Response('', { status: 503 })) : real(...all));
    Object.assign(window, { mend: () => (window.fetch = real) });
  });
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('.found')).toContainText("didn't load");
  await page.evaluate(() => (window as unknown as { mend: () => void }).mend());
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.found a')).toHaveCount(5);
});

test('nothing moves by itself when a person asked for less motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/');
  const earth = () => page.evaluate(() => (({ along, longitude }) => ({ along, longitude }))(document.querySelector('[data-earth] spx-globe') as unknown as { along: number; longitude: number }));
  const first = await earth();
  await page.waitForTimeout(1300);
  expect(await earth()).toEqual(first);
  await open(page, '/components/gauge/');
  const value = () => page.locator('.config spx-gauge').getAttribute('value');
  const before = await value();
  await page.waitForTimeout(1300);
  expect(await value(), 'and no component plays').toBe(before);
});
