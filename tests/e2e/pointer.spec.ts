import type { Locator, Page } from '@playwright/test';
import { expect, heard, listen, mount, test } from './helpers.ts';

const middle = async (target: Locator) => {
  const box = (await target.boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, ...{ width: box.width, height: box.height } };
};
const pause = (page: Page, ms: number) => page.evaluate((time) => new Promise((done) => setTimeout(done, time)), ms);

test('stepper: one press is one step, a hold repeats and stops when the finger leaves', async ({ page }) => {
  // The clock stands still for the first press. On a crowded machine the press itself can take longer than a hold.
  await page.clock.install();
  await mount(page, '<spx-stepper label="Main" value="50"></spx-stepper>');
  const plus = page.getByRole('button', { name: 'Raise Main' });
  const value = () => page.locator('spx-stepper').evaluate((element) => (element as HTMLElement & { value: number }).value);
  await page.clock.pauseAt(Date.now() + 60_000);
  await plus.click();
  expect(await value()).toBe(51);
  await page.clock.resume();
  const at = await middle(plus);
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await expect.poll(value).toBeGreaterThan(54);
  await page.mouse.move(at.x, at.y + 200);
  const left = await value();
  await pause(page, 400);
  expect(await value()).toBe(left);
  await page.mouse.up();
});

test('stepper: a hold stops at the end and the button switches off', async ({ page }) => {
  await mount(page, '<spx-stepper label="Main" value="97"></spx-stepper>');
  const plus = page.getByRole('button', { name: 'Raise Main' });
  const at = await middle(plus);
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await expect(plus).toBeDisabled();
  await page.mouse.up();
  await expect(page.getByRole('spinbutton')).toHaveAttribute('aria-valuenow', '100');
});

test('handle: pulled down, then twisted right, and let go half way it springs back', async ({ page }) => {
  await mount(page, '<div style="width:740px"><spx-handle label="Eject"></spx-handle></div>');
  await listen(page, 'pull', 'release');
  const grip = page.getByRole('slider');
  const at = await middle(grip);

  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x, at.y + 30, { steps: 5 });
  await expect(grip).not.toHaveAttribute('aria-valuetext', 'Pulled 0%');
  await page.mouse.up();
  await expect(grip).toHaveAttribute('aria-valuetext', 'Pulled 0%');

  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x, at.y + 260, { steps: 8 });
  await page.mouse.up();
  await expect(grip).toHaveAttribute('aria-valuetext', /^Pulled, twisted 0/);

  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x + 100, at.y, { steps: 5 });
  await page.mouse.up();
  await expect(grip).toHaveAttribute('aria-valuetext', /^Pulled, twisted 0/);
  expect(await heard(page)).toEqual(['pull null']);

  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x + 240, at.y, { steps: 8 });
  await page.mouse.up();
  await expect(grip).toHaveAttribute('aria-valuetext', 'Released');
  expect(await heard(page)).toEqual(['pull null', 'release null']);
});

/** The most red in the middle of what a globe has drawn: land is over 100, an empty canvas 0. */
const brightest = (globe: Locator) =>
  globe.evaluate((element) => {
    const canvas = element.shadowRoot!.querySelector('canvas')!;
    const { data } = canvas.getContext('2d')!.getImageData(canvas.width / 4, canvas.height / 4, canvas.width / 2, canvas.height / 2);
    return data.reduce((most, value, i) => (i % 4 ? most : Math.max(most, value)), 0);
  });

/** Firefox has no WebGL on a machine without a graphics card. The globe then draws lines, and the test below covers that. */
const drawn = (page: Page) => page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl')));

test('globe: without a graphics card it draws the edge of the Earth and its grid', async ({ page }) => {
  await page.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null));
  await mount(page, '<div style="width:600px;height:600px"><spx-globe inclination="51.6" along="40"></spx-globe></div>');
  const [edge, box] = await Promise.all([page.locator('spx-globe .edge').boundingBox(), page.locator('spx-globe').boundingBox()]);
  expect(edge!.width).toBeGreaterThan(box!.width * 0.7);
  expect(edge!.width).toBeLessThan(box!.width);
  await expect(page.locator('spx-globe .grid')).toHaveCount(1);
});

test('globe: one that stays keeps its picture while forty others come and go, and one that comes back is drawn again', async ({ page }) => {
  test.skip(!(await drawn(page)), 'no WebGL here');
  await mount(page, '<div style="width:300px;height:300px"><spx-globe id="stays"></spx-globe></div><div style="width:300px;height:300px"><spx-globe id="moves"></spx-globe></div><div id="visit" style="width:300px;height:300px"></div>');
  const [stays, moves] = [page.locator('#stays'), page.locator('#moves')];
  await expect(moves).toHaveAttribute('ready', '');
  await page.evaluate(async () => {
    const visit = document.querySelector('#visit')!;
    const [moves, home] = [document.querySelector('#moves')!, document.querySelector('#moves')!.parentElement!];
    visit.append(moves);
    home.append(moves);
    for (let i = 0; i < 40; i++) {
      const globe = document.createElement('spx-globe') as Element & { updateComplete: Promise<unknown> };
      visit.replaceChildren(globe);
      await globe.updateComplete;
      await new Promise((done) => setTimeout(done, 10));
    }
    visit.replaceChildren();
    moves.remove();
    await new Promise((done) => setTimeout(done, 100));
    home.append(moves);
  });
  await expect(moves).toHaveAttribute('ready', '');
  await expect(stays).toHaveAttribute('ready', '');
  expect(await brightest(stays)).toBeGreaterThan(100);
  expect(await brightest(moves)).toBeGreaterThan(100);
});

test('globe: what is under the pointer stays under it, and a drag leaves the craft', async ({ page }) => {
  test.skip(!(await drawn(page)), 'no WebGL here');
  await mount(page, '<div style="width:888px;height:888px"><spx-globe turnable follow inclination="51.6" along="40"></spx-globe></div>');
  const globe = page.locator('spx-globe');
  await expect(globe).toHaveAttribute('ready', '');
  const at = await middle(globe);
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x + 50, at.y, { steps: 5 });
  const first = await globe.evaluate((element) => (element as HTMLElement & { longitude: number }).longitude);
  await page.mouse.move(at.x + 100, at.y, { steps: 5 });
  await page.mouse.up();
  await expect(globe).not.toHaveAttribute('follow', '');
  const second = await globe.evaluate((element) => (element as HTMLElement & { longitude: number }).longitude);
  // 370 px of radius and a surface 2.14 radii away: 50 px in the middle is 5.6° of ground.
  expect(Math.abs(((first - second + 540) % 360) - 180)).toBeGreaterThan(4.5);
  expect(Math.abs(((first - second + 540) % 360) - 180)).toBeLessThan(6.5);
  await page.mouse.move(at.x + 300, at.y);
  expect(await globe.evaluate((element) => (element as HTMLElement & { longitude: number }).longitude)).toBe(second);
});

test('map: the pad moves it, goes closer to a limit and back to the craft', async ({ page }) => {
  await mount(page, '<div style="width:1200px;height:700px"><spx-globe view="map" pad turnable inclination="51.6" along="40"></spx-globe></div>');
  const globe = page.locator('spx-globe');
  const closer = page.getByRole('button', { name: 'Closer' });
  await expect(page.getByRole('button', { name: 'Farther' })).toBeDisabled();
  for (let i = 0; i < 6; i++) await closer.click();
  await expect(globe).toHaveJSProperty('zoom', 8);
  await expect(closer).toBeDisabled();
  await page.getByRole('button', { name: 'Back to the craft' }).click();
  await expect(globe).toHaveJSProperty('zoom', 1);
});

test('globe: when the browser takes its graphics away it draws lines, and the ground again afterwards', async ({ page }) => {
  // Every globe draws from one canvas that isn't on the page, so it is caught where it is made.
  await page.addInitScript(() => {
    const own = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      const context = (own as (...all: unknown[]) => unknown).call(this, kind, ...rest);
      if (kind === 'webgl' && context) Object.assign(window, { card: context });
      return context;
    } as typeof own;
  });
  await page.goto('/tests/e2e/blank.html');
  test.skip(!(await drawn(page)), 'no WebGL here');
  await mount(page, '<div style="width:600px;height:600px"><spx-globe></spx-globe></div>');
  const globe = page.locator('spx-globe');
  await expect(globe).toHaveAttribute('ready', '');
  await page.evaluate(() => {
    const tool = (window as unknown as { card: WebGLRenderingContext }).card.getExtension('WEBGL_lose_context')!;
    Object.assign(window, { tool });
    tool.loseContext();
  });
  await expect(page.locator('spx-globe .grid')).toHaveCount(1);
  await expect(globe).not.toHaveAttribute('ready', '');
  expect(await brightest(globe)).toBe(0);
  await page.evaluate(() => (window as unknown as { tool: WEBGL_lose_context }).tool.restoreContext());
  await expect(page.locator('spx-globe .grid')).toHaveCount(0);
  await expect(globe).toHaveAttribute('ready', '');
  expect(await brightest(globe)).toBeGreaterThan(100);
});

test('globe: two of different sizes each get their own picture', async ({ page }) => {
  test.skip(!(await drawn(page)), 'no WebGL here');
  await mount(page, '<div style="width:300px;height:300px"><spx-globe id="small"></spx-globe></div><div style="width:700px;height:500px"><spx-globe id="large" view="map"></spx-globe></div>');
  for (const id of ['#small', '#large']) await expect(page.locator(id)).toHaveAttribute('ready', '');
  // The ball leaves the corners empty and the map fills the middle from edge to edge.
  const at = (id: string, x: number, y: number) => page.locator(id).evaluate((element, [x, y]) => {
    const canvas = element.shadowRoot!.querySelector('canvas')!;
    return canvas.getContext('2d')!.getImageData(Math.floor(canvas.width * x!), Math.floor(canvas.height * y!), 1, 1).data[3];
  }, [x, y]);
  expect([await at('#small', 0.02, 0.02), await at('#small', 0.98, 0.98), await at('#small', 0.5, 0.5), await at('#small', 0.5, 0.1)]).toEqual([0, 0, 255, 255]);
  expect([await at('#large', 0.01, 0.5), await at('#large', 0.99, 0.5)]).toEqual([255, 255]);
});

test('guard: the keys under a closed cover don’t answer, and the cover closes again', async ({ page }) => {
  await mount(page, '<div style="padding:60px"><spx-guard label="Emergencies"><spx-key label="Breakout"></spx-key></spx-guard></div>');
  await listen(page, 'press');
  const at = await middle(page.locator('spx-key'));
  await page.mouse.click(at.x, at.y);
  expect(await heard(page)).toEqual([]);
  await expect(page.locator('spx-guard')).toHaveAttribute('open', '');
  await page.getByRole('button', { name: 'Breakout' }).click();
  expect(await heard(page)).toEqual(['press null']);
  await page.getByRole('button', { name: 'Close the cover' }).click();
  await expect(page.locator('spx-guard')).not.toHaveAttribute('open', '');
});

test('alert: a press says it was seen, once, and the next one still reaches the page', async ({ page }) => {
  await mount(page, '<spx-alert status="caution" time="14:22:40">Loop A flow low</spx-alert>');
  await listen(page, 'acknowledge', 'click');
  await page.getByRole('button', { name: /Loop A flow low.*press to acknowledge/ }).click();
  await expect(page.locator('spx-alert')).toHaveAttribute('acknowledged', '');
  await expect(page.getByRole('button', { name: /Loop A flow low.*seen/ })).toBeEnabled();
  await page.locator('spx-alert').click();
  expect((await heard(page)).map((line) => line.split(' ')[0]).sort()).toEqual(['acknowledge', 'click', 'click']);
});

test('display: asleep it is one button, and a touch wakes it', async ({ page }) => {
  await mount(page, '<spx-display label="Center" asleep><spx-button>Inside</spx-button></spx-display>');
  await expect(page.getByRole('button')).toHaveCount(1);
  await page.getByRole('button', { name: 'Wake Center' }).click();
  await expect(page.locator('spx-display')).not.toHaveAttribute('asleep', '');
  await expect(page.getByRole('button', { name: 'Inside' })).toBeVisible();
});

test('stepper: a tap on a page that hangs is still one step', async ({ page }) => {
  await mount(page, '<spx-stepper label="Main" value="50"></spx-stepper>');
  // The app redraws for 700 ms after the change, so the finger is up again long before the page can notice.
  await page.locator('spx-stepper').evaluate((element) => {
    const redraw = () => {
      const start = performance.now();
      while (performance.now() - start < 700);
    };
    element.addEventListener('update', () => setTimeout(redraw), { once: true });
  });
  const at = await middle(page.getByRole('button', { name: 'Raise Main' }));
  await page.mouse.move(at.x, at.y);
  const down = page.mouse.down();
  await new Promise((done) => setTimeout(done, 60));
  await page.mouse.up();
  await down;
  await pause(page, 300);
  await expect(page.getByRole('spinbutton')).toHaveAttribute('aria-valuenow', '51');
});
