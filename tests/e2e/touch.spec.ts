import { expect, heard, listen, mount, test } from './helpers.ts';

/** A phone's screen and a finger. The displays are touch screens first, so this is the main way in and not an extra. */

test('two taps send a command: one on the glass, one on the key', async ({ page }) => {
  await mount(page, `<qd-button id="burn" kind="command">Burn</qd-button><qd-keys label="Commands"><qd-key action="execute" label="Execute"></qd-key></qd-keys>`);
  await listen(page, 'arm', 'execute');
  await page.locator('#burn').tap();
  expect(await heard(page)).toHaveLength(1);
  await page.locator('qd-key').tap();
  expect((await heard(page)).map((line) => line.split(' ')[0])).toEqual(['arm', 'execute']);
});

test('a tap leaves no hover behind', async ({ page }) => {
  await mount(page, `<qd-options label="Rate" value="a"><qd-option value="a">Slow</qd-option><qd-option value="b">Fast</qd-option></qd-options>`);
  const paint = () => page.evaluate(() => getComputedStyle(document.querySelector('qd-option')!).backgroundColor);
  const at = await paint();
  await page.locator('qd-option').first().tap();
  expect(await paint()).toBe(at);
});

test('a press target is at least 44 real px at the size a phone gets', async ({ page }) => {
  await mount(
    page,
    `<qd-stepper label="Trim" value="1"></qd-stepper><qd-button>Close</qd-button><qd-options label="Rate" value="a"><qd-option value="a">Slow</qd-option></qd-options>
     <qd-check>Valve shut</qd-check><qd-tray><qd-tab value="a" icon="orbit">Orbit</qd-tab></qd-tray>`,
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

test('the home page on a phone: pick a display, read it, go back', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => customElements.whenDefined('qd-timeline'));
  const width = await page.evaluate(() => innerWidth);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  await page.getByRole('button', { name: /^Right/ }).tap();
  await expect.poll(() => page.evaluate(() => (document.querySelector('[data-cabin]') as HTMLElement).dataset.look)).toBe('right');
  await page.getByRole('button', { name: 'Console' }).tap();
  await expect.poll(() => page.evaluate(() => (document.querySelector('[data-cabin]') as HTMLElement).dataset.look)).not.toBe('right');
});

for (const path of ['/', '/start', '/components/', '/components/gauge', '/components/button', '/tokens', '/screens', '/evidence']) {
  test(`${path}: a finger gets 44 px of everything it presses`, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => customElements.whenDefined('qd-timeline'));
    const small = await page.evaluate(() => {
      const found: string[] = [];
      // Links inside a sentence follow the line, the dots on a photograph sit where they were measured, and a stage holds the components.
      for (const target of document.querySelectorAll('a, button, input, summary')) {
        if (target.closest('p, .doc > ul:not([class]), .doc > ol, td, .spots, .stage, .face, .flight .window, .skip')) continue;
        if (!target.checkVisibility()) continue;
        target.scrollIntoView({ block: 'center', inline: 'center' });
        const { left, top, width, height } = target.getBoundingClientRect();
        const [x, y] = [left + width / 2, top + height / 2];
        const holds = (dx: number, dy: number) => {
          const hit = document.elementFromPoint(x + dx, y + dy);
          return hit && (target.contains(hit) || hit.contains(target));
        };
        if (height < 43.5 && !(holds(0, -21) && holds(0, 21) && target.contains(document.elementFromPoint(x, y - 21)))) found.push(`${target.className || target.tagName} "${target.textContent?.trim().slice(0, 24)}" ${Math.round(width)}x${Math.round(height)}`);
      }
      return [...new Set(found)];
    });
    expect(small).toEqual([]);
  });
}

test('the list of components is closed on a phone until it is asked for', async ({ page }) => {
  await page.goto('/components/gauge');
  const list = page.locator('.s-side details');
  await expect(list).not.toHaveAttribute('open');
  await page.getByText('All components').tap();
  await expect(page.locator('.s-side a[aria-current]')).toBeVisible();
});
