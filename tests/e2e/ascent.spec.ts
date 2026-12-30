import type { Page } from '@playwright/test';
import { expect, mount, open, test } from './helpers.ts';

/** The way up: a tape, the engines, a target on a gauge, the view with a waist, and the launch on the website. */

const box = async (page: Page, selector: string) => (await page.locator(selector).first().boundingBox())!;
const middle = ({ x, y, width, height }: { x: number; y: number; width: number; height: number }) => [x + width / 2, y + height / 2] as const;

test.describe('a tape', () => {
  /** Every figure on the scale with how far under the number it stands, from the lowest value up. */
  const scale = (page: Page) =>
    page.locator('spx-tape').evaluate((tape) => {
      const from = tape.shadowRoot!.querySelector('.value')!.getBoundingClientRect();
      return [...tape.shadowRoot!.querySelectorAll('.scale span')].map((node) => {
        const at = node.getBoundingClientRect();
        return [node.textContent, Math.round(at.y + at.height / 2 - from.y - from.height / 2)];
      });
    });

  test('has the figures of the photograph around the number', async ({ page }) => {
    await mount(page, '<spx-tape label="Velocity" value="1256" unit="m/s" step="100"></spx-tape>');
    expect(await scale(page)).toEqual([['1100', 94], ['1200', 34], ['1300', -26], ['1400', -86]]);
    await page.locator('spx-tape').evaluate((tape) => Object.assign(tape, { label: 'Altitude', value: 48.37, unit: 'km', step: 1, digits: 2 }));
    await expect.poll(() => scale(page)).toEqual([['47', 82], ['48', 22], ['49', -38], ['50', -98]]);
    await expect(page.locator('spx-tape .value')).toHaveText('48.37');
  });

  test('ends where a value can’t go lower, and takes the decimals of its step', async ({ page }) => {
    await mount(page, '<spx-tape label="Altitude" value="0" unit="km" step="0.5" min="0"></spx-tape>');
    expect(await scale(page)).toEqual([['0.0', 0], ['0.5', -60]]);
    await expect(page.locator('spx-tape .value'), 'and so does the number').toHaveText('0.0');
  });

  test('is read as a name, a number and a unit, without its scale', async ({ page }) => {
    await mount(page, '<spx-tape label="Velocity" value="1256" unit="m/s"></spx-tape>');
    await expect(page.locator('#stage')).toMatchAriaSnapshot('- main: Velocity 1256 m/s');
  });

  test('keeps a long number and a long name on one line each, in the middle', async ({ page }) => {
    await mount(page, '<spx-tape label="Velocity over the ground" value="-12345.67" digits="2" unit="m/s"></spx-tape>');
    // Both in one reading, because WebKit can put the bold letters in between two.
    const read = () =>
      page.locator('spx-tape').evaluate((tape) => {
        const [name, number] = ['.label', '.value'].map((part) => tape.shadowRoot!.querySelector(part)!.getBoundingClientRect()) as [DOMRect, DOMRect];
        return { name: name.height < 20, number: number.height < 30, apart: Math.round(name.x + name.width / 2 - number.x - number.width / 2) };
      });
    await expect.poll(read).toEqual({ name: true, number: true, apart: 0 });
  });

  test('a step of nothing draws a scale and doesn’t hang', async ({ page }) => {
    await mount(page, '<spx-tape label="Velocity" value="3" step="0"></spx-tape>');
    expect((await scale(page)).length).toBeGreaterThan(1);
  });
});

test.describe('the engines', () => {
  for (const [html, name, on, out] of [
    ['<spx-engines firing="all"></spx-engines>', '9 of 9 engines running', 9, 0],
    ['<spx-engines></spx-engines>', '0 of 9 engines running', 0, 0],
    ['<spx-engines firing="all" out="3"></spx-engines>', '8 of 9 engines running. Stopped: 3', 8, 1],
    ['<spx-engines stage="falcon-9-upper" firing="1"></spx-engines>', '1 of 1 engine running', 1, 0],
    ['<spx-engines stage="super-heavy" firing="all"></spx-engines>', '33 of 33 engines running', 33, 0],
    ['<spx-engines stage="starship" firing="4 5 6"></spx-engines>', '3 of 6 engines running', 3, 0],
    // What the stage doesn't have is left out.
    ['<spx-engines firing="9 10 0 -1 1.5 left" out="12"></spx-engines>', '1 of 9 engines running', 1, 0],
  ] as const) {
    test(`${html.slice(12, html.indexOf('>'))}: ${name}`, async ({ page }) => {
      await mount(page, html);
      await expect(page.getByRole('img', { name, exact: true })).toBeVisible();
      await expect(page.locator('spx-engines .on')).toHaveCount(on);
      await expect(page.locator('spx-engines .out path'), 'a lost one has a cross as well as a color').toHaveCount(out);
    });
  }

  test('no two of them touch, on any stage', async ({ page }) => {
    await mount(page, ['falcon-9', 'falcon-9-upper', 'super-heavy', 'starship'].map((stage) => `<spx-engines stage="${stage}"></spx-engines>`).join(''));
    const closest = await page.locator('spx-engines').evaluateAll((all) =>
      all.map((element) => {
        const at = [...element.shadowRoot!.querySelectorAll('.engine')].map((node) => node.getBoundingClientRect()).map(({ x, y, width }) => [x + width / 2, y + width / 2, width] as const);
        return Math.min(Infinity, ...at.flatMap(([x, y, wide], i) => at.slice(i + 1).map(([a, b]) => Math.hypot(a - x, b - y) - wide)));
      }),
    );
    for (const gap of closest) expect(gap).toBeGreaterThan(0);
  });
});

test('a gauge says what its value is to reach, and a small one without its arc keeps the needle', async ({ page }) => {
  await mount(page, '<spx-gauge look="well" label="Acceleration" value="3.25" unit="g" max="5" target="3.35" target-name="Stage 1 Peak"></spx-gauge><spx-gauge look="small" bare label="Loop 1" value="57.31" unit="psi" max="70"></spx-gauge>');
  const [well, small] = [page.locator('spx-gauge').first(), page.locator('spx-gauge').nth(1)];
  await expect(well.getByRole('meter', { name: 'Acceleration' })).toHaveAttribute('aria-valuetext', '3.25 g, target Stage 1 Peak 3.35 g');
  await expect(well.locator('.aim')).toHaveCount(1);
  await expect(small.locator('.needle')).toHaveCount(1);
  await expect(small.locator('.track, .value-arc, .aim')).toHaveCount(0);
  // Zero is a target like any other, and none is none.
  await well.evaluate((gauge) => Object.assign(gauge, { target: 0, targetName: '' }));
  await expect(well.getByRole('meter')).toHaveAttribute('aria-valuetext', '3.25 g, target 0.00 g');
  await well.evaluate((gauge) => ((gauge as unknown as { target?: number }).target = undefined));
  await expect(well.locator('.aim')).toHaveCount(0);
});

test('the thrusters say that the rocket steers and the escape engines wait', async ({ page }) => {
  await mount(page, '<spx-thrusters off="all" escape="ready"></spx-thrusters>');
  await expect(page.getByRole('img', { name: 'Thrusters quiet. All switched off. Escape engines ready' })).toBeVisible();
  await expect(page.locator('spx-thrusters .off')).toHaveCount(16);
  await page.locator('spx-thrusters').evaluate((element) => ((element as unknown as { escape: string }).escape = 'firing'));
  await expect(page.getByRole('img', { name: /Escape engines firing/ })).toBeVisible();
});

test('with a waist the view has room for a tape on both sides, and its ring stays where it was', async ({ page }) => {
  const tapes = '<spx-tape slot="left" label="Velocity" value="1256"></spx-tape><spx-tape slot="right" label="Altitude" value="48.37" digits="2" step="1"></spx-tape>';
  await mount(page, `<spx-forward-view waist style="--spx-u: 0.6px">${tapes}</spx-forward-view>`);
  const [view, left, right] = await Promise.all([box(page, 'spx-forward-view'), box(page, '[slot=left]'), box(page, '[slot=right]')]);
  const [x, y] = middle(view);
  expect(Math.abs(middle(left)[1] - y)).toBeLessThan(6);
  expect(Math.abs(middle(right)[1] - y)).toBeLessThan(6);
  expect(Math.abs(x - middle(left)[0] - (middle(right)[0] - x)), 'as far to one side as to the other').toBeLessThan(6);
  const ring = async () => {
    const at = middle(await box(page, 'spx-forward-view'));
    const roll = middle(await box(page, 'spx-forward-view .still g'));
    return at.map((value, i) => Math.round(value - roll[i]!));
  };
  const before = await ring();
  await page.locator('spx-forward-view').evaluate((element) => element.removeAttribute('waist'));
  await expect(page.locator('spx-forward-view .lozenge')).toHaveCount(0);
  for (const [i, value] of (await ring()).entries()) expect(Math.abs(value - before[i]!)).toBeLessThan(2);
});

/** What an ascent screen says now. */
const says = (page: Page, root = 'body') =>
  page.locator(`${root} spx-display:has(spx-engines)`).evaluate((display) => {
    const read = (selector: string, name: string) => (display.querySelector(selector) as unknown as Record<string, unknown>)?.[name];
    return {
      state: read('[slot=state]', 'value'),
      speed: read('spx-tape[slot=left]', 'value') as number,
      height: read('spx-tape[slot=right]', 'value') as number,
      felt: read('[label=Acceleration]', 'value') as number,
      stage: read('spx-engines', 'stage'),
      escape: read('spx-thrusters', 'escape'),
      alert: (display.querySelector('spx-alert') as HTMLElement).hidden ? '' : display.querySelector('spx-alert')!.textContent,
    };
  });

test.describe('the launch on its page', () => {
  test('starts at the photograph, and each button goes to its moment', async ({ page }) => {
    await open(page, '/templates/ascent');
    const first = await says(page);
    expect(first).toMatchObject({ state: 'Stage 1B', stage: 'falcon-9', escape: 'ready', alert: '' });
    expect(first.speed).toBeGreaterThanOrEqual(1256);
    const moments = page.getByRole('group', { name: 'Go to a moment of the launch' });
    for (const [name, now] of [
      ['Liftoff', { state: 'Countdown', speed: 0, height: 0 }],
      ['Max Q', { state: 'Stage 1A', stage: 'falcon-9' }],
      ['Separation', { state: 'Stage 1B', stage: 'falcon-9' }],
      ['Orbit', { state: 'Stage 2C', stage: 'falcon-9-upper' }],
    ] as const) {
      await moments.getByRole('button', { name }).click();
      expect(await says(page), name).toMatchObject(now);
    }
  });

  test('the handle takes Dragon off its rocket, and a moment puts it back', async ({ page }) => {
    await open(page, '/templates/ascent');
    await page.locator('.show spx-handle').focus();
    for (const [key, times] of [['ArrowDown', 4], ['ArrowRight', 6]] as const) for (let i = 0; i < times; i++) await page.keyboard.press(key);
    await expect.poll(async () => (await says(page)).state).toBe('Launch Escape');
    expect(await says(page)).toMatchObject({ escape: 'firing', alert: 'Launch escape' });
    await expect.poll(async () => (await says(page)).felt).toBe(3.3);
    // It turns in the band under the screen, and covers neither the screen nor the page.
    const band = await box(page, '.show .answer:has(> spx-handle)');
    const bar = await page.locator('.show spx-handle').evaluate((handle) => {
      const all = [...handle.shadowRoot!.querySelectorAll('*')].map((node) => node.getBoundingClientRect()).filter(({ width, height }) => width && height);
      return [Math.min(...all.map(({ top }) => top)), Math.max(...all.map(({ bottom }) => bottom))] as const;
    });
    expect(bar[0]).toBeGreaterThanOrEqual(band.y - 1);
    expect(bar[1]).toBeLessThanOrEqual(band.y + band.height + 1);
    await page.getByRole('button', { name: 'Liftoff' }).click();
    expect(await says(page)).toMatchObject({ state: 'Countdown', escape: 'ready', alert: '' });
    expect(await page.locator('.show spx-handle').evaluate((handle) => (handle as unknown as { released: boolean }).released)).toBe(false);
  });

  for (const width of [1440, 390]) {
    test(`the buttons for the moments are as tall as the one beside them at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, '/templates/ascent');
      const heights = await page.locator('.acts:has([data-moments]) > *').evaluateAll((all) => all.map((node) => Math.round(node.getBoundingClientRect().height)));
      expect(new Set(heights).size, String(heights)).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'nothing sticks out').toBeLessThanOrEqual(0);
    });
  }
});

test('the launch phase puts one flight on all three displays, and starts before liftoff', async ({ page }) => {
  await open(page, '/');
  await page.locator('.flight').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.flight[data-ready]') && !document.querySelector('.flight :not(:defined)'));
  await page.locator('.flight .pick').getByRole('button', { name: 'Launch' }).click();
  await expect.poll(async () => (await says(page, 'spx-cockpit')).state).toBe('Countdown');
  const bars = () => page.locator('spx-cockpit > spx-display').evaluateAll((all) => all.map((display) => [(display.querySelector('[slot=state]') as unknown as { value: string }).value, display.querySelector('[slot=clock]')!.textContent!.slice(0, 9)].join(' ')));
  await expect.poll(async () => new Set(await bars()).size, 'one state and one time').toBe(1);
  await page.locator('.flight .pick').getByRole('button', { name: 'In orbit' }).click();
  await expect(page.locator('spx-cockpit spx-engines')).toHaveCount(0);
});
