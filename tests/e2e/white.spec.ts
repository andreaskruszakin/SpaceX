import type { Page } from '@playwright/test';
import { expect, mount, test } from './helpers.ts';

/** The white mode: a class on a box, and on the website a setting. Contrast in it is measured in stories.spec.ts, on every example. */

const color = (page: Page, selector: string, property = 'color') => page.locator(selector).first().evaluate((node, name) => getComputedStyle(node).getPropertyValue(name), property);
const variable = (page: Page, selector: string, name: string) => color(page, selector, `--spx-color-${name}`);

test('a box is white, a box in it is dark again, and the flight colors are what they were', async ({ page }) => {
  await mount(page, '<div id="flight"></div><div id="white" class="spx-white"><div id="dark" class="spx-dark"><div id="again" class="spx-white"></div></div></div>');
  const names = ['canvas', 'text', 'rate', 'caution', 'warning'];
  const read = (id: string) => Promise.all(names.map((name) => variable(page, id, name)));
  expect(await read('#flight')).toEqual(['#0a1029', '#ffffff', '#8cd4ff', '#ffcb3d', '#ff4a55']);
  expect(await read('#dark')).toEqual(await read('#flight'));
  expect(await read('#white')).toEqual(['#ffffff', '#0a1029', '#0a5fb8', '#7a5800', '#c81e2c']);
  expect(await read('#again')).toEqual(await read('#white'));
});

test('a box that follows the system is white by day and has the flight colors by night, and its keys stay as they are', async ({ page }) => {
  await mount(page, '<div id="follows" class="spx-system"><spx-key label="Cancel"></spx-key><div id="set" class="spx-dark"></div></div><div id="white" class="spx-white"></div><div id="flight"></div>');
  const names = ['canvas', 'text', 'rate', 'caution', 'warning', 'line'];
  const read = (selector: string) => Promise.all(names.map((name) => variable(page, selector, name)));
  for (const [scheme, like] of [['light', '#white'], ['dark', '#flight'], ['light', '#white']] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    expect(await read('#follows'), scheme).toEqual(await read(like));
    expect(await color(page, '#follows', 'color-scheme'), scheme).toBe(scheme);
    expect(await read('#follows spx-key'), `the key, ${scheme}`).toEqual(await read('#flight'));
    expect(await read('#set'), `a dark box in it, ${scheme}`).toEqual(await read('#flight'));
  }
});

test('the keys and the handle are hardware, and are painted the same on a white page', async ({ page }) => {
  // On black in both, so that only what they paint themselves can differ.
  await mount(page, '<div id="dash" style="display:grid;gap:20px;padding:20px;background:#000"><spx-keys label="Answer" columns="2" lip="red"><spx-key label="Cancel" icon="cancel"></spx-key><spx-key label="Execute" icon="execute"></spx-key></spx-keys><spx-handle></spx-handle></div>');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const dash = page.locator('#dash');
  const before = await dash.screenshot();
  await page.evaluate(() => document.body.classList.add('spx-white'));
  expect(await variable(page, '#dash', 'canvas')).toBe('#ffffff');
  expect(before.equals(await dash.screenshot())).toBe(true);
});

test('a globe is painted again when its page turns white, and again when it turns back', async ({ page }) => {
  await page.goto('/tests/e2e/blank.html');
  test.skip(!(await page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl')))), 'no WebGL here');
  await mount(page, '<div style="width:600px;height:600px"><spx-globe></spx-globe></div>');
  const globe = page.locator('spx-globe');
  await expect(globe).toHaveAttribute('ready', '');
  /** How light the middle of the picture is, 0 to 255. */
  const light = () =>
    globe.evaluate((element) => {
      const canvas = element.shadowRoot!.querySelector('canvas')!;
      const { data } = canvas.getContext('2d')!.getImageData(canvas.width / 4, canvas.height / 4, canvas.width / 2, canvas.height / 2);
      return Math.round(data.reduce((sum, value, i) => (i % 4 === 3 ? sum : sum + value), 0) / (data.length * 0.75));
    });
  const dark = await light();
  await page.evaluate(() => document.body.classList.add('spx-white'));
  await expect.poll(light).toBeGreaterThan(dark + 40);
  await page.evaluate(() => document.body.classList.remove('spx-white'));
  await expect.poll(light).toBe(dark);
});

test.describe('on the website', () => {
  const ready = async (page: Page, path: string) => {
    await page.goto(path);
    await page.evaluate(() => customElements.whenDefined('spx-timeline'));
    await page.evaluate(() => document.fonts.ready);
  };

  test('the page is white and its displays are dark, until a reader sets them white, on every page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await ready(page, '/components/gauge/');
    const ground = () => variable(page, '[data-stage]', 'canvas');
    expect(await variable(page, 'body', 'canvas')).toBe('#ffffff');
    expect(await ground()).toBe('#0a1029');
    await page.locator('#settings').getByRole('combobox', { name: 'Displays' }).click();
    await page.getByRole('option', { name: 'White' }).click();
    expect(await ground()).toBe('#ffffff');
    // The next page has it before anything of ours has loaded, so no dark display flashes by.
    await page.route('**/*.js', (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
    await page.goto('/components/readout/', { waitUntil: 'commit' });
    await expect.poll(ground).toBe('#ffffff');
    await page.unroute('**/*.js');
    await ready(page, '/');
    await expect(page.getByRole('group', { name: 'Colors of the displays' }).getByRole('button', { name: 'White' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('group', { name: 'Colors of the displays' }).getByRole('button', { name: 'Dark' }).click();
    expect(await variable(page, '.flight .window', 'canvas')).toBe('#0a1029');
    expect(await page.evaluate(() => localStorage.getItem('mode'))).toBeFalsy();
  });

  test('the page turns with the system while it is open, and its displays stay dark', async ({ page }) => {
    await ready(page, '/components/gauge/');
    for (const [scheme, ground, ink] of [['light', '#ffffff', '#0a1029'], ['dark', '#0a1029', '#ffffff'], ['light', '#ffffff', '#0a1029']] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      expect([await variable(page, 'body', 'canvas'), await variable(page, 'body', 'text')], scheme).toEqual([ground, ink]);
      expect(await variable(page, '[data-stage]', 'canvas'), `the display, ${scheme}`).toBe('#0a1029');
      expect(await page.evaluate(() => [...document.querySelectorAll<HTMLMetaElement>('meta[name=theme-color]')].filter((meta) => matchMedia(meta.media).matches).map((meta) => meta.content)), `the bar of the browser, ${scheme}`).toEqual([await variable(page, 'body', 'bar')]);
    }
  });

  test('the words on the photograph are white and stand out from the clouds, by day and by night', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [320, 390, 820, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await ready(page, '/');
      await page.locator('.flown').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector<HTMLImageElement>('.flown img')!.complete);
      const words = page.locator('.flown h2, .flown > div > p, .flown .credit a');
      expect(new Set(await words.evaluateAll((all) => all.map((one) => getComputedStyle(one).color)))).toEqual(new Set(['rgb(255, 255, 255)']));
      const boxes = await words.evaluateAll((all) =>
        all.map((one) => {
          const range = document.createRange();
          range.selectNodeContents(one);
          const { x, y, width: wide, height } = range.getBoundingClientRect();
          return { x: x + scrollX, y: y + scrollY, width: wide, height };
        }),
      );
      // The same page without the words, so that what is measured is what is behind them.
      await page.addStyleTag({ content: '.flown :is(h2, p, a) { color: transparent !important }' });
      const picture = (await page.screenshot({ fullPage: true })).toString('base64');
      const lowest = await page.evaluate(
        async ({ data, places }) => {
          const image = new Image();
          image.src = `data:image/png;base64,${data}`;
          await image.decode();
          const scale = image.width / document.documentElement.clientWidth;
          const line = (value: number) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4);
          return places.map(({ x, y, width: wide, height }) => {
            const context = new OffscreenCanvas(Math.ceil(wide), Math.ceil(height)).getContext('2d')!;
            context.drawImage(image, x * scale, y * scale, wide * scale, height * scale, 0, 0, wide, height);
            const { data: pixels } = context.getImageData(0, 0, Math.floor(wide), Math.floor(height));
            let light = 0;
            for (let i = 0; i < pixels.length; i += 4) light = Math.max(light, 0.2126 * line(pixels[i]!) + 0.7152 * line(pixels[i + 1]!) + 0.0722 * line(pixels[i + 2]!));
            return 1.05 / (light + 0.05);
          });
        },
        { data: picture, places: boxes },
      );
      expect(Math.min(...lowest), `the lightest pixel behind a word at ${width} px`).toBeGreaterThan(4.5);
    }
  });

  test('the drawing on the home page gives way to the live screen, part for part in the same place', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await ready(page, '/');
    const section = page.locator('[data-draft]');
    const go = (share: number) => section.evaluate((node, at) => scrollTo({ top: node.getBoundingClientRect().top + scrollY + at * (node.clientHeight - innerHeight), behavior: 'instant' }), share);
    const shown = () => page.locator('.real').evaluate((node) => Number(getComputedStyle(node).opacity));
    const lit = () => section.locator('[data-row][data-on]').count();
    await go(0);
    await expect.poll(shown).toBe(0);
    expect(await lit()).toBeLessThan(4);
    await go(1);
    await expect.poll(shown).toBe(1);
    expect(await lit()).toBe(7);
    const [sheet, screen] = [(await page.locator('.sheet > svg').boundingBox())!, (await page.locator('.real spx-display').boundingBox())!];
    // The drawing has room round it for its measures. The screen lies over the part that is the screen.
    const box = await page.locator('.sheet > svg').evaluate((svg) => (svg as SVGSVGElement).viewBox.baseVal.width);
    expect(Math.abs(screen.width - (1920 * sheet.width) / box)).toBeLessThan(2);
    await go(0);
    await expect.poll(shown, 'and back').toBe(0);
  });

  test('with less motion the screen and its measures stand there from the start, and no number counts', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await ready(page, '/');
    expect(await page.locator('[data-count]').allTextContents()).toEqual(await page.evaluate(async () => [...new DOMParser().parseFromString(await (await fetch('/')).text(), 'text/html').querySelectorAll('[data-count]')].map((node) => node.textContent)));
    await page.locator('[data-draft]').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-draft] [data-row][data-on]')).toHaveCount(7);
    await expect.poll(() => page.locator('.real').evaluate((node) => getComputedStyle(node).opacity)).toBe('1');
    expect(await page.locator('[data-draft]').evaluate((node) => node.clientHeight), 'nothing to scroll through').toBeLessThan(1000);
  });

  test('a number that counts says the real one to a screen reader, keeps its width and ends on it', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 700 });
    await ready(page, '/');
    const parts = page.locator('[data-count]').nth(1);
    await expect(parts.locator('span:not([aria-hidden])')).toHaveText('866');
    const width = (await parts.boundingBox())!.width;
    await parts.scrollIntoViewIfNeeded();
    await expect(parts.locator('[aria-hidden]')).toHaveText('866');
    expect(Math.abs((await parts.boundingBox())!.width - width)).toBeLessThan(0.5);
  });

  test('the clock on the bar tells the day of the year and the time in UTC', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-30T04:37:09Z') });
    await page.setViewportSize({ width: 1440, height: 900 });
    await ready(page, '/components/button/');
    await expect(page.locator('[data-clock]')).toHaveText(/^364\/04:37:\d\dZ$/);
  });
});
