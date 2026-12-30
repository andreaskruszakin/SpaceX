import type { Page } from '@playwright/test';
import { expect, listen, mount, open, problems, test } from './helpers.ts';

/** Pipes, valves and tanks: what a part says, how somebody gets around in the drawing, and the propulsion screen of the website. */

const DRAWING = `<spx-schematic value="supply" label="Helium to tank 1" width="560" height="260">
  <spx-pipe points="10,80 68,80; 112,80 269,80; 311,80 440,80 440,200"></spx-pipe>
  <spx-fitting value="regulator" kind="regulator" x="90" y="80" label="Regulator"></spx-fitting>
  <spx-fitting value="supply" x="290" y="80" state="open" label="Supply valve"></spx-fitting>
  <spx-fitting kind="joint" x="440" y="80"></spx-fitting>
  <spx-tank value="near" x="330" y="160" label="Tank 1" level="94"></spx-tank>
  <spx-tank value="far" x="500" y="80" label="Tank 2" level="12" status="caution"></spx-tank>
</spx-schematic>`;

test.describe('a part', () => {
  for (const [html, words] of [
    ['<spx-fitting label="Supply valve" state="open"></spx-fitting>', 'Supply valve, open'],
    ['<spx-fitting label="Supply valve"></spx-fitting>', 'Supply valve, closed'],
    ['<spx-fitting label="Supply valve" state="moving"></spx-fitting>', 'Supply valve, moving'],
    ['<spx-fitting label="Supply valve" state="wrong"></spx-fitting>', 'Supply valve, not where it was sent'],
    ['<spx-fitting label="Crossfeed" locked></spx-fitting>', 'Crossfeed, closed and locked'],
    ['<spx-fitting label="Check valve" kind="check" state="wrong"></spx-fitting>', 'Check valve, stuck'],
    ['<spx-fitting label="Regulator" kind="regulator"></spx-fitting>', 'Regulator, holding'],
    ['<spx-fitting label="Filter" kind="filter"></spx-fitting>', 'Filter'],
    ['<spx-fitting label="Coolant pump" kind="pump" state="open"></spx-fitting>', 'Coolant pump, running'],
    ['<spx-fitting label="Coolant pump" kind="pump"></spx-fitting>', 'Coolant pump, stopped'],
    ['<spx-tank label="Tank 1" level="93.6"></spx-tank>', 'Tank 1, 94% full'],
    ['<spx-tank label="Tank 1" level="120"></spx-tank>', 'Tank 1, 100% full'],
    ['<spx-tank label="Tank 1" level="12" status="caution"></spx-tank>', 'Tank 1, 12% full, caution'],
  ] as const) {
    test(`says "${words}"`, async ({ page }) => {
      await mount(page, `<spx-schematic width="200" height="120">${html.replace(' ', ' x="90" y="60" ')}</spx-schematic>`);
      await expect(page.getByRole('img', { name: words, exact: true })).toBeAttached();
      // The same words once it can be pressed.
      await mount(page, `<spx-schematic width="200" height="120">${html.replace(' ', ' value="one" x="90" y="60" ')}</spx-schematic>`);
      await expect(page.getByRole('button', { name: words, exact: true })).toBeVisible();
    });
  }

  test('cuts a long name short, and keeps how full a tank is', async ({ page }) => {
    const name = 'Treibstofftankentlüftungsanlagensteuerung';
    await mount(page, `<spx-schematic width="560" height="200"><spx-fitting x="100" y="50" label="Valve" caption="${name}" side="below"></spx-fitting><spx-tank x="350" y="50" label="Tank" caption="${name}" level="52"></spx-tank></spx-schematic>`);
    const drawn = await page.locator('spx-fitting, spx-tank').evaluateAll((parts) =>
      parts.map((part) => {
        const [caption, name] = ['.caption', '.name'].map((one) => part.shadowRoot!.querySelector<HTMLElement>(one)!);
        const last = caption.lastElementChild!.getBoundingClientRect();
        return { wide: caption.getBoundingClientRect().width, cut: name.scrollWidth > name.clientWidth, over: last.right - caption.getBoundingClientRect().right };
      }),
    );
    for (const { wide, cut, over } of drawn) {
      expect(wide).toBeLessThanOrEqual(160.5);
      expect(cut).toBe(true);
      expect(over).toBeLessThan(1);
    }
  });

  test('stands with its middle at x and y, whatever it is', async ({ page }) => {
    await mount(page, DRAWING);
    const off = await page.locator('spx-schematic').evaluate((drawing) => {
      const from = drawing.getBoundingClientRect();
      return [...drawing.querySelectorAll('spx-fitting, spx-tank')].map((part) => {
        const box = part.shadowRoot!.querySelector('.part')!.getBoundingClientRect();
        return Math.hypot(box.x + box.width / 2 - from.x - Number(part.getAttribute('x')), box.y + box.height / 2 - from.y - Number(part.getAttribute('y')));
      });
    });
    expect(Math.max(...off)).toBeLessThan(0.6);
  });

  test('has its name beside it, clear of a finger and off the pipe', async ({ page }) => {
    const at = (kind: string, side: string, i: number) => `<spx-fitting value="${kind}${side}" kind="${kind}" side="${side}" x="${120 + 200 * i}" y="80" caption="Radiator" label="${kind} ${side}"></spx-fitting>`;
    await mount(page, `<spx-schematic width="900" height="160">${['above', 'below', 'left', 'right'].map((side, i) => at('valve', side, i)).join('')}</spx-schematic><spx-schematic width="300" height="160">${at('regulator', 'above', 0)}</spx-schematic>`);
    const gaps = await page.locator('spx-fitting').evaluateAll((all) =>
      all.map((one) => {
        const [part, name] = ['.part', '.caption'].map((which) => one.shadowRoot!.querySelector(which)!.getBoundingClientRect()) as [DOMRect, DOMRect];
        return { above: part.top - name.bottom, below: name.top - part.bottom, left: part.left - name.right, right: name.left - part.right }[one.getAttribute('side') as 'above'];
      }),
    );
    // Close enough to belong to it, and never under the finger that presses it.
    for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(3.5);
    for (const gap of gaps) expect(gap).toBeLessThanOrEqual(10.5);
  });

  test('points the way the stream goes, whichever way the pipe does', async ({ page }) => {
    await mount(page, `<spx-schematic width="500" height="100">${['', 'reversed', 'vertical', 'vertical reversed'].map((how, i) => `<spx-fitting kind="pump" x="${50 + 110 * i}" y="50" ${how}></spx-fitting>`).join('')}</spx-schematic>`);
    const ways = await page.locator('spx-fitting').evaluateAll((all) =>
      all.map((one) => {
        const path = one.shadowRoot!.querySelector<SVGPathElement>('.body ~ path')!;
        const { a, b } = path.getScreenCTM()!;
        return Math.abs(a) > Math.abs(b) ? (a > 0 ? 'right' : 'left') : b > 0 ? 'down' : 'up';
      }),
    );
    expect(ways).toEqual(['right', 'left', 'down', 'up']);
  });

  test('is told apart without its color: along the pipe is open, across it is closed', async ({ page }) => {
    await mount(page, '<spx-schematic width="300" height="100"><spx-fitting x="50" y="50" state="open"></spx-fitting><spx-fitting x="150" y="50"></spx-fitting><spx-fitting x="250" y="50" state="open" vertical></spx-fitting></spx-schematic>');
    const lies = await page.locator('spx-fitting').evaluateAll((all) => all.map((one) => {
      const { width, height } = one.shadowRoot!.querySelector('.sign')!.getBoundingClientRect();
      return width > height ? 'along' : 'across';
    }));
    // The third one is open in a pipe that goes up, so its bar does too.
    expect(lies).toEqual(['along', 'across', 'across']);
    // The bar of a check valve is whole while it is shut, and has a gap in it while something passes.
    await mount(page, '<spx-schematic width="300" height="100"><spx-fitting kind="check" x="50" y="50"></spx-fitting><spx-fitting kind="check" x="150" y="50" state="open"></spx-fitting></spx-schematic>');
    expect(await page.locator('spx-fitting').evaluateAll((all) => all.map((one) => one.shadowRoot!.querySelector('.sign')!.getAttribute('d')!.split('M').length - 1))).toEqual([1, 2]);
    // A pump that stopped keeps its triangle and loses what fills it.
    await mount(page, '<spx-schematic width="300" height="100"><spx-fitting kind="pump" x="50" y="50" state="open"></spx-fitting><spx-fitting kind="pump" x="150" y="50"></spx-fitting><spx-fitting kind="pump" x="250" y="50" locked></spx-fitting></spx-schematic>');
    expect(await page.locator('spx-fitting').evaluateAll((all) => all.map((one) => getComputedStyle(one.shadowRoot!.querySelector('.body ~ path')!).fill === 'none'))).toEqual([false, true, true]);
  });
});

test.describe('the current part', () => {
  for (const html of ['state="open"', '', 'state="moving"', 'state="wrong"', 'locked', 'kind="check" state="open"', 'kind="check"', 'kind="regulator"', 'kind="filter"', 'kind="pump" state="open"', 'kind="pump"', 'kind="pump" locked']) {
    test(`is white with a dark sign on it: ${html || 'closed'}`, async ({ page }) => {
      await mount(page, `<spx-schematic width="200" height="120" value="one"><spx-fitting value="one" x="90" y="60" ${html}></spx-fitting></spx-schematic>`);
      const paint = () => page.locator('spx-fitting').evaluate((one) => {
        const [body, sign, solid] = ['.body', '.sign', '.solid'].map((name) => one.shadowRoot!.querySelector(name));
        return { body: getComputedStyle(body!).fill, signs: [sign && getComputedStyle(sign).stroke, solid && getComputedStyle(solid).fill].filter(Boolean) };
      });
      const text = await page.locator('spx-schematic').evaluate((one) => getComputedStyle(one).color);
      await expect.poll(async () => (await paint()).body).toBe(text);
      for (const sign of (await paint()).signs) expect(sign).not.toBe(text);
    });
  }
});

test('a joint and an outlet show that they are the current part', async ({ page }) => {
  for (const kind of ['joint', 'outlet']) {
    await mount(page, `<spx-schematic width="200" height="120"><spx-fitting value="one" kind="${kind}" x="90" y="60"></spx-fitting></spx-schematic>`);
    const ring = page.locator('spx-fitting .ring');
    await expect(ring).toHaveCSS('stroke', 'none');
    await page.locator('spx-schematic').evaluate((drawing) => drawing.setAttribute('value', 'one'));
    await expect(ring).toHaveCSS('stroke', await page.locator('spx-schematic').evaluate((one) => getComputedStyle(one).color));
  }
});

test.describe('the drawing', () => {
  test('a press picks a part, says so once, and can be refused', async ({ page }) => {
    await mount(page, DRAWING);
    await listen(page, 'update');
    const drawing = page.locator('spx-schematic');
    await page.getByRole('button', { name: 'Regulator' }).click();
    await expect(drawing).toHaveAttribute('value', 'regulator');
    await expect(page.getByRole('button', { name: 'Regulator' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: 'Supply valve' })).toHaveAttribute('aria-pressed', 'false');
    await page.evaluate(() => document.addEventListener('update', (event) => event.preventDefault(), { once: true }));
    await page.getByRole('button', { name: 'Tank 2' }).click();
    await expect(drawing).toHaveAttribute('value', 'regulator');
    expect(await page.evaluate(() => (window as unknown as { log: string[] }).log)).toEqual(['update {"value":"regulator"}', 'update {"value":"far"}']);
  });

  test('is one stop for Tab, and the arrows go to what lies that way', async ({ page }) => {
    await mount(page, `<button>Before</button>${DRAWING}<button>After</button>`);
    const at = () => page.evaluate(() => (document.activeElement as HTMLElement & { value?: string }).value || document.activeElement!.textContent);
    await page.getByRole('button', { name: 'Before' }).focus();
    await page.keyboard.press('Tab');
    expect(await at()).toBe('supply');
    for (const [key, value] of [
      ['ArrowLeft', 'regulator'],
      ['ArrowLeft', 'regulator'],
      ['ArrowRight', 'supply'],
      // The one along the same pipe comes before the one that is nearer and beside it.
      ['ArrowRight', 'far'],
      ['ArrowDown', 'near'],
      ['Home', 'regulator'],
      ['End', 'far'],
    ] as const) {
      await page.keyboard.press(key);
      expect(await at(), key).toBe(value);
    }
    await expect(page.locator('spx-schematic'), 'the arrows go, and only a press picks').toHaveAttribute('value', 'supply');
    await page.keyboard.press('Enter');
    await expect(page.locator('spx-schematic')).toHaveAttribute('value', 'far');
    await page.keyboard.press('Tab');
    expect(await at()).toBe('After');
    await page.keyboard.press('Shift+Tab');
    expect(await at()).toBe('far');
  });

  test('a pipe says which of its runs flow and which are empty', async ({ page }) => {
    const runs = () => page.locator('spx-pipe').evaluate((pipe) => [...pipe.shadowRoot!.querySelectorAll('g')].map((one) => one.getAttribute('data-is')));
    await mount(page, '<spx-schematic width="300" height="100"><spx-pipe points="0,20 300,20; 0,50 300,50; 0,80 300,80" flow="2" empty="3"></spx-pipe></spx-schematic>');
    expect(await runs()).toEqual(['full', 'flow', 'empty']);
    await page.locator('spx-pipe').evaluate((pipe) => Object.assign(pipe, { flow: 'all' }));
    await expect.poll(runs).toEqual(['flow', 'flow', 'flow']);
    // Nobody can say that something flows in a pipe nobody can vouch for.
    await page.locator('spx-pipe').evaluate((pipe) => Object.assign(pipe, { unknown: '1 3' }));
    await expect.poll(runs).toEqual(['unknown', 'flow', 'unknown']);
    // One corner is no pipe, and neither is a word.
    await mount(page, '<spx-schematic width="300" height="100"><spx-pipe points="0,20; left,right 4,4; 0,50 300,50"></spx-pipe><spx-pipe></spx-pipe></spx-schematic>');
    expect(await page.locator('spx-pipe').evaluateAll((all) => all.map((pipe) => pipe.shadowRoot!.querySelectorAll('g').length))).toEqual([1, 0]);
  });

  test('the wall of a tank is lit as high as the tank is full', async ({ page }) => {
    await mount(page, '<spx-schematic width="600" height="100"><spx-tank x="80" y="50" level="100"></spx-tank><spx-tank x="240" y="50" level="50"></spx-tank><spx-tank x="400" y="50" level="0"></spx-tank><spx-tank x="540" y="50" level="none"></spx-tank></spx-schematic>');
    const lit = await page.locator('spx-tank').evaluateAll((all) => all.map((tank) => Number(tank.shadowRoot!.querySelector('clipPath rect')!.getAttribute('height'))));
    expect(lit).toEqual([57, 28.5, 0, 0]);
  });
});

const says = (page: Page, screen = '.show > spx-display') =>
  page.locator(screen).evaluate((display) => {
    const part = (value: string) => display.querySelector(`spx-schematic > [value="${value}"]`) as unknown as { state: string; level: number; status: string };
    return {
      state: (display.querySelector('[slot=state]') as unknown as { value: string }).value,
      list: [...display.querySelectorAll('.look li')].map((row) => row.textContent!.trim()),
      panel: [display.querySelector('.part h2')!.textContent, ...[...display.querySelectorAll('.part spx-readout:not([hidden])')].map((row) => { const { label, value, unit } = row as unknown as Record<string, string>; return `${label}: ${value}${unit ? ` ${unit}` : ''}`; })],
      valves: ['ox-1-out', 'ox-2-in', 'ox-check', 'ox-escape-check'].map((value) => part(value).state),
      tank: [part('ox-1').level, part('ox-2').status],
      flows: [...display.querySelectorAll('spx-pipe')].filter((pipe) => (pipe as unknown as { flow: string }).flow).map((pipe) => (pipe as HTMLElement).dataset.pipe),
      dock: [...display.querySelectorAll('spx-dock-item')].flatMap((item) => (item.getAttribute('status') ?? 'neutral') === 'neutral' ? [] : [`${item.getAttribute('value')} ${item.getAttribute('status')}`]),
      clock: [...display.querySelectorAll('[slot=clock]')].map((line) => line.textContent),
    };
  });
const moment = (page: Page, name: string) => page.locator('[data-moments]').getByRole('button', { name, exact: true }).click();
const press = (page: Page, name: string | RegExp) => page.locator('.show').getByRole('button', { name }).click();
/** Arms the command in the panel, and sends it with the key under the screen. */
const send = async (page: Page, words: string) => {
  await expect(page.locator('.show .part > spx-button')).toHaveText(words);
  await page.locator('.show .part > spx-button').click();
  await page.locator('.answer').getByRole('button', { name: 'Execute' }).click();
};

test.describe('the screen on the website', () => {
  test('opens on the photograph, and a burn follows by itself', async ({ page }) => {
    await open(page, '/templates/propulsion');
    expect(await says(page)).toMatchObject({ state: 'Free Flight Coast', list: ['Oxidizer line heater is off'], valves: ['closed', 'open', 'closed', 'closed'], flows: [], dock: [] });
    await expect.poll(async () => (await says(page)).state, { timeout: 15_000 }).toBe('Phasing Burn');
    await expect.poll(async () => (await says(page)).flows, { timeout: 15_000 }).toEqual(expect.arrayContaining(['ox-outlets', 'ox-inlets', 'ox-feed', 'fuel-outlets']));
    const { tank, valves } = await says(page);
    expect(valves.slice(0, 3)).toEqual(['open', 'open', 'open']);
    expect(tank[0]).toBeLessThanOrEqual(94);
  });

  test('goes to every moment, and a second press starts it again', async ({ page }) => {
    await open(page, '/templates/propulsion');
    for (const [name, state, list] of [
      ['Stuck check valve', 'Priming Propulsion', ['Oxidizer check valveStuck', 'Oxidizer feedLow, 118 psia']],
      ['Leaking tank', 'Free Flight Coast', ['Oxidizer tank 2Leaking']],
      ['Burn', 'Burn Preparation', ['Oxidizer line heater is off']],
      ['Stuck check valve', 'Priming Propulsion', ['Oxidizer check valveStuck', 'Oxidizer feedLow, 118 psia']],
    ] as const) {
      await moment(page, name);
      await expect.poll(async () => { const { state, list } = await says(page); return [state, list.slice(0, 2)]; }, { message: name }).toEqual([state, list]);
    }
    await moment(page, 'Escape');
    await expect.poll(async () => (await says(page)).state, { timeout: 15_000 }).toBe('Launch Escape');
    await expect.poll(async () => (await says(page)).valves[3]).toBe('open');
  });

  test('three pulses free the valve that is stuck, and a person can send them', async ({ page }) => {
    await open(page, '/templates/propulsion');
    await moment(page, 'Stuck check valve');
    await expect.poll(async () => (await says(page)).dock).toEqual(['prop caution']);
    for (let i = 0; i < 3; i++) {
      await send(page, 'Send a pulse');
      await expect.poll(async () => (await says(page)).panel[1], { timeout: 10_000 }).toBe('State: Letting a pulse by');
      await expect.poll(async () => (await says(page)).panel[1], { timeout: 10_000 }).not.toBe('State: Letting a pulse by');
    }
    await expect.poll(async () => (await says(page)).valves[2]).toBe('open');
    await expect.poll(async () => (await says(page)).list, { timeout: 20_000 }).toEqual(['Oxidizer line heater is off']);
    expect((await says(page)).dock).toEqual([]);
  });

  test('a part that is pressed is read out, and a valve closes only after Execute', async ({ page }) => {
    await open(page, '/templates/propulsion');
    expect((await says(page)).panel.slice(0, 3)).toEqual(['Oxidizer regulator', 'State: Holding', 'Before it: 3480 psia']);
    await press(page, /^Oxidizer tank 1, /);
    await expect.poll(async () => (await says(page)).panel[0]).toBe('Oxidizer tank 1');
    await expect(page.locator('.show .part > spx-button'), 'nothing can be sent to a tank').toBeHidden();
    await press(page, 'Oxidizer tank 2 inlet valve, open');
    await expect.poll(async () => (await says(page)).panel.slice(0, 2)).toEqual(['Oxidizer tank 2 inlet valve', 'State: Open']);
    await page.locator('.show .part > spx-button').click();
    expect((await says(page)).valves[1], 'armed, and nothing has moved').toBe('open');
    await page.locator('.answer').getByRole('button', { name: 'Execute' }).click();
    await expect.poll(async () => (await says(page)).valves[1]).toBe('moving');
    await expect.poll(async () => (await says(page)).valves[1]).toBe('closed');
    await expect.poll(async () => (await says(page)).panel[1]).toBe('State: Closed');
    await expect(page.locator('.show .part > spx-button')).toHaveText('Open valve');
  });

  test('puts the panel away, and a part that is pressed brings it back', async ({ page }) => {
    await open(page, '/templates/propulsion');
    await page.locator('.show spx-option[value=drawing]').click();
    await expect(page.locator('.show section.part')).toBeHidden();
    await press(page, /^Fuel tank 3, /);
    await expect(page.locator('.show section.part')).toBeVisible();
    await expect(page.locator('.show .part h2')).toHaveText('Fuel tank 3');
  });

  for (const white of [false, true]) {
    test(`has nothing for axe to find, ${white ? 'white' : 'dark'}, with a tank that leaks`, async ({ page }) => {
      await open(page, '/templates/propulsion');
      await moment(page, 'Leaking tank');
      if (white) await page.locator('.show').evaluate((show) => show.classList.replace('spx-dark', 'spx-white'));
      await expect.poll(async () => (await says(page)).list[0]).toContain('Oxidizer tank 2');
      expect(await problems(page, '.show')).toEqual([]);
    });
  }

  for (const width of [1440, 390]) {
    test(`the buttons for the moments are as tall as the one beside them at ${width} px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await open(page, '/templates/propulsion');
      const heights = await page.locator('.acts > *').evaluateAll((all) => all.map((node) => Math.round(node.getBoundingClientRect().height)));
      expect(new Set(heights).size, String(heights)).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 'nothing sticks out').toBeLessThanOrEqual(0);
    });
  }

  test('under reduced motion nothing glides, and what flows is still marked', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/templates/propulsion');
    await moment(page, 'Burn');
    await expect.poll(async () => (await says(page)).flows, { timeout: 20_000 }).toContain('ox-outlets');
    const pipe = page.locator('.show [data-pipe=ox-outlets]');
    await expect.poll(() => pipe.evaluate((one) => getComputedStyle(one.shadowRoot!.querySelector('[data-is=flow] .marks')!).opacity)).toBe('1');
    expect(await pipe.evaluate((one) => one.shadowRoot!.getAnimations().filter(({ playState }) => playState === 'running').length)).toBe(0);
  });
});

test('in the cockpit the pipes belong to the craft that flies', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '/');
  await page.locator('.flight').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.flight[data-ready]') && !document.querySelector('.flight :not(:defined)'));
  await page.locator('.flight .pick').getByRole('button', { name: 'Docking' }).click();
  const left = 'spx-cockpit > spx-display[slot=left]';
  await page.locator(`${left} spx-dock-item[value=prop]`).evaluate((item) => (item as HTMLElement).click());
  await expect(page.locator(`${left} spx-schematic`)).toBeAttached();
  const state = () => page.locator('spx-cockpit > spx-display').evaluateAll((all) => all.map((display) => (display.querySelector('[slot=state]') as unknown as { value: string }).value));
  await expect.poll(async () => new Set(await state()).size, { message: 'all three say the same' }).toBe(1);
  // In real time a thruster takes nothing a person could read off a tank.
  expect((await says(page, left)).tank[0]).toBeGreaterThan(93);
  await expect.poll(async () => (await says(page, left)).valves[0], { message: 'ready for the thrusters' }).toBe('open');
});
