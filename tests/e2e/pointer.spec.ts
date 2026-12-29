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
  await mount(page, '<qd-stepper label="Main" value="50"></qd-stepper>');
  const plus = page.getByRole('button', { name: 'Raise Main' });
  const value = () => page.locator('qd-stepper').evaluate((element) => (element as HTMLElement & { value: number }).value);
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
  await mount(page, '<qd-stepper label="Main" value="97"></qd-stepper>');
  const plus = page.getByRole('button', { name: 'Raise Main' });
  const at = await middle(plus);
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await expect(plus).toBeDisabled();
  await page.mouse.up();
  await expect(page.getByRole('spinbutton')).toHaveAttribute('aria-valuenow', '100');
});

test('handle: pulled down, then twisted right, and let go half way it springs back', async ({ page }) => {
  await mount(page, '<div style="width:740px"><qd-handle label="Eject"></qd-handle></div>');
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

/** Firefox has no WebGL on a machine without a graphics card. The globe then draws lines, and the test below covers that. */
const drawn = (page: Page) => page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl')));

test('globe: without a graphics card it draws the edge of the Earth and its grid', async ({ page }) => {
  await page.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null));
  await mount(page, '<div style="width:600px;height:600px"><qd-globe inclination="51.6" along="40"></qd-globe></div>');
  const [edge, box] = await Promise.all([page.locator('qd-globe .edge').boundingBox(), page.locator('qd-globe').boundingBox()]);
  expect(edge!.width).toBeGreaterThan(box!.width * 0.7);
  expect(edge!.width).toBeLessThan(box!.width);
  await expect(page.locator('qd-globe .grid')).toHaveCount(1);
});

test('globe: what is under the pointer stays under it, and a drag leaves the craft', async ({ page }) => {
  test.skip(!(await drawn(page)), 'no WebGL here');
  await mount(page, '<div style="width:888px;height:888px"><qd-globe turnable follow inclination="51.6" along="40"></qd-globe></div>');
  const globe = page.locator('qd-globe');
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
  await mount(page, '<div style="width:1200px;height:700px"><qd-globe view="map" pad turnable inclination="51.6" along="40"></qd-globe></div>');
  const globe = page.locator('qd-globe');
  const closer = page.getByRole('button', { name: 'Closer' });
  await expect(page.getByRole('button', { name: 'Farther' })).toBeDisabled();
  for (let i = 0; i < 6; i++) await closer.click();
  await expect(globe).toHaveJSProperty('zoom', 8);
  await expect(closer).toBeDisabled();
  await page.getByRole('button', { name: 'Back to the craft' }).click();
  await expect(globe).toHaveJSProperty('zoom', 1);
});

test('globe: it draws again after the browser took its picture away', async ({ page }) => {
  test.skip(!(await drawn(page)), 'no WebGL here');
  await mount(page, '<div style="width:600px;height:600px"><qd-globe></qd-globe></div>');
  const globe = page.locator('qd-globe');
  await expect(globe).toHaveAttribute('ready', '');
  const lit = () =>
    globe.evaluate(async (element) => {
      await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
      const canvas = element.shadowRoot!.querySelector('canvas')!;
      (element as unknown as { requestUpdate(): void }).requestUpdate();
      await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
      const gl = canvas.getContext('webgl')!;
      const dot = new Uint8Array(4);
      gl.readPixels(canvas.width / 2, canvas.height / 2, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, dot);
      return dot[3];
    });
  expect(await lit()).toBe(255);
  await globe.evaluate((element) => {
    const canvas = element.shadowRoot!.querySelector('canvas')!;
    const tool = canvas.getContext('webgl')!.getExtension('WEBGL_lose_context')!;
    tool.loseContext();
    setTimeout(() => tool.restoreContext(), 50);
  });
  await expect.poll(lit).toBe(255);
});

test('guard: the keys under a closed cover don’t answer, and the cover closes again', async ({ page }) => {
  await mount(page, '<div style="padding:60px"><qd-guard label="Emergencies"><qd-key label="Breakout"></qd-key></qd-guard></div>');
  await listen(page, 'press');
  const at = await middle(page.locator('qd-key'));
  await page.mouse.click(at.x, at.y);
  expect(await heard(page)).toEqual([]);
  await expect(page.locator('qd-guard')).toHaveAttribute('open', '');
  await page.getByRole('button', { name: 'Breakout' }).click();
  expect(await heard(page)).toEqual(['press null']);
  await page.getByRole('button', { name: 'Close the cover' }).click();
  await expect(page.locator('qd-guard')).not.toHaveAttribute('open', '');
});

test('alert: a press says it was seen, once', async ({ page }) => {
  await mount(page, '<qd-alert status="caution" time="14:22:40">Loop A flow low</qd-alert>');
  await listen(page, 'acknowledge');
  await page.getByRole('button', { name: /Loop A flow low/ }).click();
  await expect(page.locator('qd-alert')).toHaveAttribute('acknowledged', '');
  await expect(page.getByRole('button', { name: /Loop A flow low/ })).toBeDisabled();
  await page.locator('qd-alert').click();
  expect(await heard(page)).toHaveLength(1);
});

test('display: asleep it is one button, and a touch wakes it', async ({ page }) => {
  await mount(page, '<qd-display label="Center" asleep><qd-button>Inside</qd-button></qd-display>');
  await expect(page.getByRole('button')).toHaveCount(1);
  await page.getByRole('button', { name: 'Wake Center' }).click();
  await expect(page.locator('qd-display')).not.toHaveAttribute('asleep', '');
  await expect(page.getByRole('button', { name: 'Inside' })).toBeVisible();
});

test('stepper: a tap on a page that hangs is still one step', async ({ page }) => {
  await mount(page, '<qd-stepper label="Main" value="50"></qd-stepper>');
  // The app redraws for 700 ms after the change, so the finger is up again long before the page can notice.
  await page.locator('qd-stepper').evaluate((element) => {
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
