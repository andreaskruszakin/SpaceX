import type { Page } from '@playwright/test';
import { expect, heard, listen, mount, open, test } from './helpers.ts';

/** A phone's screen and a finger. The displays are touch screens first, so this is the main way in and not an extra. */

/** What a finger would miss: anything to press that is lower than 44 px and has nothing of its own around it. */
const tooSmall = (page: Page, within = 'body') =>
  page.evaluate((within) => {
    const found: string[] = [];
    // Links inside a sentence follow the line, the dots on a photograph sit where they were measured, and a stage holds the components.
    for (const target of document.querySelector(within)!.querySelectorAll('a, button, input, summary')) {
      if (target.closest('p, .text > ul:not([class]), .text > ol, td, .spots, .stage, .face, .show, .flight .window, .skip, [inert]')) continue;
      if (!target.checkVisibility({ visibilityProperty: true })) continue;
      target.scrollIntoView({ block: 'center', inline: 'center' });
      const { left, top, width, height } = target.getBoundingClientRect();
      if (width < 2) continue;
      const [x, y] = [left + width / 2, top + height / 2];
      const holds = (dx: number, dy: number) => {
        const hit = document.elementFromPoint(x + dx, y + dy);
        return hit && (target.contains(hit) || hit.contains(target));
      };
      if (height < 43.5 && !(holds(0, -21) && holds(0, 21) && target.contains(document.elementFromPoint(x, y - 21)))) found.push(`${target.className || target.tagName} "${target.textContent?.trim().slice(0, 24)}" ${Math.round(width)}x${Math.round(height)}`);
    }
    return [...new Set(found)];
  }, within);

test('two taps send a command: one on the glass, one on the key', async ({ page }) => {
  await mount(page, `<spx-button id="burn" kind="command">Burn</spx-button><spx-keys label="Commands"><spx-key action="execute" label="Execute"></spx-key></spx-keys>`);
  await listen(page, 'arm', 'execute');
  await page.locator('#burn').tap();
  expect(await heard(page)).toHaveLength(1);
  await page.locator('spx-key').tap();
  expect((await heard(page)).map((line) => line.split(' ')[0])).toEqual(['arm', 'execute']);
});

test('a tap leaves no hover behind', async ({ page }) => {
  await mount(page, `<spx-options label="Rate" value="a"><spx-option value="a">Slow</spx-option><spx-option value="b">Fast</spx-option></spx-options>`);
  const paint = () => page.evaluate(() => getComputedStyle(document.querySelector('spx-option')!).backgroundColor);
  const at = await paint();
  await page.locator('spx-option').first().tap();
  expect(await paint()).toBe(at);
});

test('a press target is at least 44 real px at the size a phone gets', async ({ page }) => {
  await mount(
    page,
    `<spx-stepper label="Trim" value="1"></spx-stepper><spx-button>Close</spx-button><spx-options label="Rate" value="a"><spx-option value="a">Slow</spx-option></spx-options>
     <spx-check>Valve shut</spx-check><spx-tray><spx-tab value="a" icon="orbit">Orbit</spx-tab></spx-tray>`,
  );
  const small = await page.evaluate(() => {
    const found: string[] = [];
    const walk = (node: ParentNode) => {
      for (const element of node.querySelectorAll('*')) {
        if (element.matches('button, input')) {
          const { width, height } = element.getBoundingClientRect();
          if (width && (width < 44 || height < 44)) found.push(`${(element.getRootNode() as ShadowRoot).host?.tagName} ${width}x${height}`);
        }
        if (element.shadowRoot) walk(element.shadowRoot);
      }
    };
    walk(document.querySelector('#stage')!);
    return found;
  });
  expect(small).toEqual([]);
});

test('a swipe across a model turns it, and a swipe up over it scrolls the page', async ({ page }) => {
  await mount(page, '<div style="height:360px"><spx-model name="dragon" turnable></spx-model></div><div style="height:2000px"></div>');
  await listen(page, 'update');
  const finger = await page.context().newCDPSession(page);
  const swipe = async (across: number, down: number) => {
    const box = (await page.locator('spx-model').boundingBox())!;
    const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
    await finger.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 8; i++) await finger.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + (across * i) / 8, y: y + (down * i) / 8 }] });
    await finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await swipe(120, 0);
  const turned = await heard(page);
  expect(turned.length).toBeGreaterThan(3);
  expect(JSON.parse(turned.at(-1)!.slice(7)).yaw).toBeGreaterThan(20);
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await swipe(0, -160);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(80);
});

test('the home page on a phone: pick a display, read it, go back', async ({ page }) => {
  await open(page, '/');
  const width = await page.evaluate(() => innerWidth);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  await page.getByRole('button', { name: /^Right/ }).tap();
  await expect.poll(() => page.evaluate(() => (document.querySelector('[data-cabin]') as HTMLElement).dataset.look)).toBe('right');
  await page.getByRole('button', { name: /console/i }).tap();
  await expect.poll(() => page.evaluate(() => (document.querySelector('[data-cabin]') as HTMLElement).dataset.look)).not.toBe('right');
  // A key there is 5 px wide, so the console is a picture and says so.
  await expect(page.getByRole('img', { name: /^Three flight displays/ })).toBeVisible();
  // A tap on a display goes to it, as its button does. While the camera moves, that is the one under the finger at that moment.
  await expect.poll(() => page.evaluate(() => (document.querySelector('.flight .dash') as HTMLElement).style.transition), 'the camera has arrived').toBe('none');
  const glass = (await page.locator('.flight div.window').boundingBox())!;
  await page.touchscreen.tap(glass.x + glass.width / 2, glass.y + glass.height * 0.4);
  await expect.poll(() => page.evaluate(() => (document.querySelector('[data-cabin]') as HTMLElement).dataset.look)).toBe('center');
  expect(await page.locator('div.dash').evaluate((node) => (node as HTMLElement).inert)).toBe(true);
});

test('a tap among the readings takes the ring nearest to the finger', async ({ page }) => {
  await open(page, '/evidence/closeness/');
  const ring = page.locator('.spots button').nth(40);
  await ring.scrollIntoViewIfNeeded();
  const [name, x, y] = await ring.evaluate((node) => {
    const { left, top, width, height } = node.getBoundingClientRect();
    return [node.ariaLabel!.split(', off by')[0]!, left + width / 2, top + height / 2] as const;
  });
  await page.touchscreen.tap(x, y);
  await expect(page.locator('.said')).toContainText(`${name}: `);
  await expect(page.locator('.spots [data-on]')).toHaveCount(1);
});

for (const path of ['/', '/developing/introduction/', '/components/introduction/', '/components/gauge/', '/components/button/', '/tokens/color/', '/templates/orbit/', '/patterns/command/', '/evidence/closeness/', '/agents/markdown/']) {
  test(`${path}: a finger gets 44 px of everything it presses`, async ({ page }) => {
    await open(page, path);
    expect(await tooSmall(page)).toEqual([]);
  });
}

// Asked again until it holds, because a sheet is still on its way in when it first shows.
test('the menu and the search on a phone give a finger 44 px too', async ({ page }) => {
  await open(page, '/components/gauge/');
  await page.locator('.c-bar').getByRole('button', { name: 'Menu' }).tap();
  await expect(page.locator('#menu a[aria-current="page"]')).toBeVisible();
  await expect.poll(() => tooSmall(page, '#menu')).toEqual([]);
  await page.getByRole('button', { name: 'Close the menu' }).tap();
  await page.getByRole('button', { name: 'Search' }).tap();
  await page.locator('dialog.search input').fill('gauge');
  await expect(page.locator('.found a').first()).toBeVisible();
  await expect.poll(() => tooSmall(page, 'dialog.search')).toEqual([]);
});

test('the logo, the word beside it and every button of the header fit, on the narrowest phone too', async ({ page }) => {
  await open(page, '/components/button/');
  for (const width of [320, 360, 390, 600, 1000]) {
    await page.setViewportSize({ width, height: 700 });
    await expect(page.locator('.c-name')).toContainText('Unofficial');
    const room = await page.evaluate(() => {
      const [logo, search, stars] = ['.c-name', '.find', '.stars'].map((part) => document.querySelector(part)!.getBoundingClientRect());
      return [logo!.left, search!.left - logo!.right, stars!.left - search!.right, innerWidth - stars!.right].map(Math.round);
    });
    expect(Math.min(...room), `${width} px wide: ${room}`).toBeGreaterThanOrEqual(4);
  }
});

test('a display picked before the console has loaded is the one it opens on', async ({ page }) => {
  let arrive = () => {};
  const late = new Promise<void>((done) => (arrive = done));
  await page.route('**/assets/*.js', async (route) => {
    await late;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  await page.getByRole('button', { name: /^Right/ }).tap();
  await expect(page.getByRole('button', { name: /^Right/ })).toHaveAttribute('aria-pressed', 'true');
  arrive();
  await expect.poll(() => page.evaluate(() => (document.querySelector('[data-cabin]') as HTMLElement).dataset.look)).toBe('right');
});
