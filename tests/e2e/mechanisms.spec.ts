import type { Page } from '@playwright/test';
import { expect, mount, open, problems, test } from './helpers.ts';

/** What holds the craft: a tile that says yes or no, the twelve hooks, and the trip they make on the website. */

test.describe('a state tile', () => {
  for (const [state, words] of [['no', 'no'], ['yes', 'yes'], ['moving', 'moving'], ['wrong', 'its switches disagree'], ['open', 'no']] as const) {
    test(`says ${words} for "${state}", with a shape of its own`, async ({ page }) => {
      await mount(page, `<spx-state-tile label="Ring retracted" state="${state}"></spx-state-tile>`);
      await expect(page.locator('#stage')).toMatchAriaSnapshot(`- main: "Ring retracted: ${words}"`);
      // One of the four signs shows, and the other three are gone.
      await expect
        .poll(() => page.locator('spx-state-tile .tile').evaluate((tile) => [...tile.children].filter((sign) => sign.localName !== 'rect' && getComputedStyle(sign).opacity === '1').map((sign) => sign.getAttribute('class'))))
        .toEqual([state === 'open' ? 'no' : state]);
    });
  }

  test('wraps long words beside the tile, and keeps the tile whole at the edge', async ({ page }) => {
    await mount(page, '<div style="width:300px"><spx-state-tile label="Andreas Kruszakin-Liboska held the parachute compartment closed" state="yes"></spx-state-tile><spx-state-tile label="Donaudampfschifffahrtsgesellschaftskapitän"></spx-state-tile><spx-state-tile></spx-state-tile></div>');
    for (const tile of await page.locator('spx-state-tile').all()) {
      const [host, sign] = await tile.evaluate((node) => [node, node.shadowRoot!.querySelector('svg')!].map((one) => one.getBoundingClientRect().toJSON()));
      expect(Math.round(sign.width)).toBe(44);
      expect(Math.abs(sign.right - host.right)).toBeLessThan(1);
      expect(host.width).toBeLessThanOrEqual(300);
    }
    const colons = await page.locator('spx-state-tile .label').evaluateAll((labels) => labels.map((label) => getComputedStyle(label, '::after').content));
    expect(colons, 'a colon after a label, and none where there is no label').toEqual(['" :"', '" :"', 'none']);
  });
});

test.describe('the docking hooks', () => {
  for (const [html, words] of [
    ['', 'Docking hooks. Engaged: 0 of 12 hooks, 0 of 3 latches, 0 of 2 umbilicals'],
    ['engaged="all"', 'Docking hooks. Engaged: 12 of 12 hooks, 3 of 3 latches, 2 of 2 umbilicals'],
    ['engaged="h2 h3 latches u1"', 'Docking hooks. Engaged: 2 of 12 hooks, 3 of 3 latches, 1 of 2 umbilicals'],
    ['engaged="all" moving="h1 u2"', 'Docking hooks. Engaged: 11 of 12 hooks, 3 of 3 latches, 1 of 2 umbilicals. Moving: hook 1, umbilical 2'],
    ['engaged="all" moving="h5" wrong="h5"', 'Docking hooks. Engaged: 11 of 12 hooks, 3 of 3 latches, 2 of 2 umbilicals. Switches disagree: hook 5'],
    ['engaged="12 h13 hook5  h4"', 'Docking hooks. Engaged: 1 of 12 hooks, 0 of 3 latches, 0 of 2 umbilicals'],
  ] as const) {
    test(`with ${html || 'nothing set'}`, async ({ page }) => {
      await mount(page, `<spx-docking-hooks ${html}></spx-docking-hooks>`);
      await expect(page.getByRole('img')).toHaveAttribute('aria-label', words);
    });
  }

  test('has hook 1 at the top and counts clockwise', async ({ page }) => {
    await mount(page, '<spx-docking-hooks></spx-docking-hooks>');
    const turns = await page.locator('spx-docking-hooks').evaluate(async (hooks) => {
      const middle = hooks.getBoundingClientRect();
      const [x, y] = [middle.x + middle.width / 2, middle.y + middle.height / 2];
      const found: number[] = [];
      for (let i = 1; i <= 12; i++) {
        Object.assign(hooks, { engaged: `h${i}` });
        await (hooks as unknown as { updateComplete: Promise<unknown> }).updateComplete;
        const box = hooks.shadowRoot!.querySelector('[data-is=yes] rect')!.getBoundingClientRect();
        found.push((Math.round((Math.atan2(box.x + box.width / 2 - x, y - box.y - box.height / 2) * 180) / Math.PI) + 360) % 360);
      }
      return found;
    });
    expect(turns).toEqual([0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330]);
  });
});

const says = (page: Page, screen = '.show > spx-display') =>
  page.locator(screen).evaluate((display) => {
    const value = (selector: string, name = 'value') => (display.querySelector(selector) as unknown as Record<string, string> | null)?.[name];
    return {
      state: value('[slot=state]'),
      hooks: display.querySelector('spx-docking-hooks')?.shadowRoot!.querySelector('svg')!.getAttribute('aria-label'),
      open: value('[data-part=open]', 'state'),
      list: [...display.querySelectorAll('.look li')].map((row) => row.textContent!.trim()),
      clock: [...display.querySelectorAll('[slot=clock]')].map((line) => line.textContent),
    };
  });

test.describe('the screen on the website', () => {
  test('opens on the photograph, and the nosecone opens by itself', async ({ page }) => {
    await open(page, '/templates/mechanisms');
    const first = await says(page);
    expect(first).toMatchObject({ state: 'Free Flight Coast', open: 'wrong', list: ['Nosecone open switchFault', 'Docking seal heaterOff'] });
    expect(first.hooks).toContain('6 of 12 hooks, 3 of 3 latches, 2 of 2 umbilicals');
    expect(first.clock[1]).toMatch(/^T\+12:28:1\d$/);
    await expect.poll(async () => (await says(page)).state, { timeout: 15_000 }).toBe('Nosecone Opening');
    await expect.poll(async () => (await says(page)).open, { timeout: 15_000 }).toBe('moving');
  });

  test('goes to every moment, and a second press starts it again', async ({ page }) => {
    await open(page, '/templates/mechanisms');
    const press = (name: string) => page.locator('[data-moments]').getByRole('button', { name }).click();
    for (const [name, state, since] of [['Seats', 'Seats to Launch Position', 'T−01:59'], ['Nosecone', 'Nosecone Opening', 'T+12:28'], ['Soft capture', 'Final Approach', 'T+18:53'], ['Hard capture', 'Hard Capture', 'T+19:04'], ['Failed switch', 'Hard Capture', 'T+19:04'], ['Splashdown', 'Drogue Parachutes', 'T+70:59']] as const) {
      await press(name);
      await expect.poll(async () => (await says(page)).state, { message: name, timeout: 10_000 }).toBe(state);
      expect((await says(page)).clock[1]!.replace('T−02:00', 'T−01:59'), name).toContain(since);
    }
    expect((await says(page)).clock[0], 'three nights later').toMatch(/^347\//);
    await press('Failed switch');
    await expect.poll(async () => (await says(page)).list, { timeout: 15_000 }).toEqual(['Hook 5 switchFault']);
    await press('Failed switch');
    await expect.poll(async () => (await says(page)).list).toEqual(['No cautions']);
  });

  test('lists every part, and only the cautions again', async ({ page }) => {
    await open(page, '/templates/mechanisms');
    await page.locator('.show spx-option[value=all]').click();
    await expect.poll(async () => (await says(page)).list.length).toBe(8);
    await page.locator('.show spx-option[value=cautions]').click();
    await expect.poll(async () => (await says(page)).list.length).toBeLessThan(3);
  });

  for (const white of [false, true]) {
    test(`has nothing for axe to find, ${white ? 'white' : 'dark'}, with a switch that failed`, async ({ page }) => {
      await open(page, '/templates/mechanisms');
      await page.locator('[data-moments]').getByRole('button', { name: 'Failed switch' }).click();
      if (white) await page.locator('.show').evaluate((show) => show.classList.replace('spx-dark', 'spx-white'));
      await expect.poll(async () => (await says(page)).list, { timeout: 15_000 }).toEqual(['Hook 5 switchFault']);
      expect(await problems(page, '.show')).toEqual([]);
    });
  }

  for (const width of [1440, 390]) {
    test(`the buttons for the moments are as tall as the one beside them at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, '/templates/mechanisms');
      const heights = await page.locator('.acts > *').evaluateAll((all) => all.map((node) => Math.round(node.getBoundingClientRect().height)));
      expect(new Set(heights).size, String(heights)).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'nothing sticks out').toBeLessThanOrEqual(0);
      const last = page.locator('[data-moments]').getByRole('button').last();
      await last.scrollIntoViewIfNeeded();
      await expect(last, 'the last one can be reached').toBeInViewport({ ratio: 1 });
    });
  }
});

test.describe('in the cockpit', () => {
  const enter = async (page: Page) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/');
    await page.locator('.flight').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('.flight[data-ready]') && !document.querySelector('.flight :not(:defined)'));
  };
  const phase = (page: Page, name: string) => page.locator('.flight .pick').getByRole('button', { name }).click();
  const clocks = (page: Page) => page.locator('spx-cockpit > spx-display').evaluateAll((all) => all.map((display) => [...display.querySelectorAll('[slot=clock]')].map((line) => line.textContent).join(' ')));
  const tab = (page: Page, slot: string, value: string) => page.locator(`spx-cockpit > spx-display[slot=${slot}] spx-bar spx-tab[value=${value}]`).evaluate((node) => (node as HTMLElement).click());

  test('every display has the time since liftoff while there is one to count from', async ({ page }) => {
    await enter(page);
    await phase(page, 'Launch');
    await expect.poll(async () => (await clocks(page)).every((line) => /^113\/[\d:]+Z T[−+]\d\d:\d\d:\d\d$/.test(line))).toBe(true);
    await phase(page, 'Docking');
    await expect.poll(async () => (await clocks(page)).every((line) => /^02\/[\d:]+Z$/.test(line))).toBe(true);
  });

  test('a display says the time of the craft before it is drawn for the first time', async ({ page }) => {
    await enter(page);
    for (const phase of ['docking', 'launch', 'coast']) {
      // Pressed and read in one go, so no frame comes between the two.
      const said = await page.locator('.flight').evaluate((flight, name) => {
        flight.querySelector<HTMLElement>(`[data-phase=${name}]`)!.click();
        return [...flight.querySelectorAll('spx-cockpit > spx-display')].map((display) => [...display.querySelectorAll('[slot=clock]')].map((line) => line.textContent).join(' '));
      }, phase);
      expect(new Set(said).size, `${phase}: ${said.join(', ')}`).toBe(1);
    }
  });

  test('the docking goes on while nobody looks, and comes back where it has got to', async ({ page }) => {
    await enter(page);
    await phase(page, 'Docking');
    const center = page.locator('spx-cockpit > spx-display[slot=center]');
    const range = () => center.locator('spx-forward-view').evaluate((view) => (view as unknown as { range: number }).range);
    const start = await range();
    await tab(page, 'center', 'orbit');
    await expect(center.locator('spx-globe')).toBeAttached();
    const gone = await clocks(page);
    await expect.poll(() => clocks(page), { message: 'the time goes on', timeout: 10_000 }).not.toEqual(gone);
    // Three seconds and more out of sight.
    const since = (line: string) => line.split(':').slice(1).map((part) => parseInt(part, 10)).reduce((all, part) => all * 60 + part, 0);
    await expect.poll(async () => since((await clocks(page))[0]!) - since(gone[0]!), { timeout: 15_000 }).toBeGreaterThan(2);
    await tab(page, 'center', 'attitude');
    await expect(center.locator('spx-docking-camera')).toBeAttached();
    expect(await range()).toBeLessThan(start);
    expect((await says(page, 'spx-cockpit > spx-display[slot=left]')).hooks).toContain('0 of 12 hooks');
  });
});
