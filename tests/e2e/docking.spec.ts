import type { Locator, Page } from '@playwright/test';
import { expect, heard, listen, mount, open, test } from './helpers.ts';

const needsCard = async (page: Page) => test.skip(!(await page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl2')))), 'no WebGL2 here');
const pulses = async (page: Page) => (await heard(page)).filter((line) => line.startsWith('pulse')).map((line) => Object.values(JSON.parse(line.slice(6)) as object).join(' '));
/** The middle of what is drawn of an arm. The box of one also covers the corners of the two beside it. */
const spot = async (page: Page, kind: string, x: number, y: number) => {
  const box = (await page.locator(`spx-hand-control[kind=${kind}]`).getByRole('button', { name: 'Small pulses' }).boundingBox())!;
  return { x: box.x + box.width / 2 + x * box.width, y: box.y + box.height / 2 + y * box.width };
};

test.describe('hand control', () => {
  test('each arm and each key sends one pulse of its own, wherever on it the finger lands', async ({ page }) => {
    await page.clock.install();
    await mount(page, '<spx-hand-control kind="translation"></spx-hand-control> <spx-hand-control kind="rotation"></spx-hand-control>');
    await listen(page, 'pulse');
    await page.clock.pauseAt(Date.now() + 60_000);
    for (const kind of ['translation', 'rotation'])
      for (const [x, y] of [[0, -1], [1, 0], [0, 1], [-1, 0], [0.5, -1.3], [1.1, 0.8]] as const) {
        const at = await spot(page, kind, x, y);
        await page.mouse.click(at.x, at.y);
      }
    for (const name of ['Move back', 'Move forward', 'Roll left', 'Roll right']) await page.getByRole('button', { name }).click();
    expect(await pulses(page)).toEqual([
      ...['up 1', 'right 1', 'up -1', 'right -1', 'up 1', 'right 1', 'pitch 1', 'yaw 1', 'pitch -1', 'yaw -1', 'pitch 1', 'yaw 1'],
      ...['forward -1', 'forward 1', 'roll -1', 'roll 1'],
    ].map((line) => `${line} small`));
  });

  test('a finger that stays down keeps sending, and stops when it slips off', async ({ page }) => {
    await mount(page, '<spx-hand-control></spx-hand-control>');
    await listen(page, 'pulse');
    const at = await spot(page, 'translation', 0, -1);
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await expect.poll(async () => (await pulses(page)).length).toBeGreaterThan(3);
    await page.mouse.move(at.x, at.y - 200);
    const sent = (await pulses(page)).length;
    await page.evaluate(() => new Promise((done) => setTimeout(done, 500)));
    expect(await pulses(page)).toHaveLength(sent);
    await page.mouse.up();
  });

  test('the arrow keys and Page Up and Down fly it, from any place in it', async ({ page }) => {
    await mount(page, '<spx-hand-control kind="rotation"></spx-hand-control>');
    await listen(page, 'pulse', 'update');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Small pulses' })).toBeFocused();
    for (const key of ['ArrowUp', 'ArrowLeft', 'PageUp', 'End', 'Control+ArrowUp']) await page.keyboard.press(key);
    await page.keyboard.press('Space');
    await expect(page.getByRole('button', { name: 'Large pulses' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    // The four arms aren't on the way of Tab, since the arrows are.
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Roll left' })).toBeFocused();
    await page.keyboard.press('Enter');
    expect(await pulses(page)).toEqual(['pitch 1 small', 'yaw -1 small', 'roll 1 small', 'pitch -1 large', 'roll -1 large']);
  });

  test('a page can keep the pulses small, and one that is disabled lets go at once', async ({ page }) => {
    await mount(page, '<spx-hand-control></spx-hand-control>');
    await listen(page, 'pulse');
    const pad = page.locator('spx-hand-control');
    await pad.evaluate((element) => element.addEventListener('update', (event) => event.preventDefault()));
    await page.getByRole('button', { name: 'Small pulses' }).click();
    await expect(pad).toHaveAttribute('size', 'small');
    const at = await spot(page, 'translation', 1, 0);
    await page.mouse.move(at.x, at.y);
    await page.mouse.down();
    await expect.poll(async () => (await pulses(page)).length).toBeGreaterThan(0);
    await pad.evaluate((element) => element.toggleAttribute('disabled', true));
    const sent = (await pulses(page)).length;
    await page.evaluate(() => new Promise((done) => setTimeout(done, 500)));
    await page.keyboard.press('ArrowUp');
    expect(await pulses(page)).toHaveLength(sent);
    await page.mouse.up();
  });
});

test('a command the craft carries out can’t be pressed, armed or sent, and says why', async ({ page }) => {
  await mount(page, '<spx-button kind="command" running>Hold</spx-button> <spx-keys><spx-key action="execute" label="Execute"></spx-key></spx-keys>');
  await listen(page, 'arm', 'execute');
  const button = page.getByRole('button', { name: 'Hold' });
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByRole('status')).toHaveText('The craft is carrying it out.');
  await page.locator('spx-button').click();
  await page.locator('spx-button').evaluate((element) => ((element as HTMLElement & { armed: boolean }).armed = true));
  await page.getByRole('button', { name: 'Execute' }).click();
  expect(await heard(page)).toEqual([]);
  // Done: it is a command like any other again.
  await page.locator('spx-button').evaluate((element) => Object.assign(element, { armed: false, running: false }));
  await page.locator('spx-button').click();
  await page.getByRole('button', { name: 'Execute' }).click();
  expect((await heard(page)).map((line) => line.split(' ')[0])).toEqual(['arm', 'execute']);
});

test('a thruster that is switched off is a tile and never fires', async ({ page }) => {
  await mount(page, '<spx-thrusters firing="f1 a1" off="f1 f2"></spx-thrusters>');
  await expect(page.getByRole('img', { name: 'Thrusters firing: a1. Switched off: f1, f2' })).toBeVisible();
  await expect(page.locator('spx-thrusters .off')).toHaveCount(2);
  await expect(page.locator('spx-thrusters .on')).toHaveCount(1);
});

test('a compact check has its limit under its name and its value beside both', async ({ page }) => {
  await mount(page, '<div style="width:262px"><spx-check compact label="Closing speed" expected="0.05 to 0.10" value="0.07" unit="m/s" met></spx-check></div>');
  const box = async (name: string) => (await page.locator(`spx-check ${name}`).boundingBox())!;
  const [label, expected, now] = await Promise.all([box('.label'), box('.expected'), box('.now')]);
  expect(expected.y).toBeGreaterThanOrEqual(label.y + label.height - 1);
  expect(Math.abs(expected.x - label.x)).toBeLessThan(1);
  expect(now.x).toBeGreaterThan(label.x + label.width - 1);
});

test.describe('docking camera', () => {
  /** How many dots of the picture are green, and how many have anything on them. */
  const dots = (camera: Locator) =>
    camera.evaluate((element) => {
      const canvas = element.shadowRoot!.querySelector('canvas')!;
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
      const count = { green: 0, painted: 0 };
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3]! > 200) count.painted++;
        if (data[i + 1]! > data[i]! + 40 && data[i + 1]! > data[i + 2]! + 40) count.green++;
      }
      return count;
    });

  test('draws the port, marks its guides or its target, and says where the craft is', async ({ page }) => {
    await mount(page, '');
    await needsCard(page);
    await mount(page, '<div style="width:640px;height:480px"><spx-docking-camera range="4.4" right="0.12" marks="guides"></spx-docking-camera></div>');
    const camera = page.locator('spx-docking-camera');
    await expect(camera).toHaveAttribute('ready', '', { timeout: 15_000 });
    await expect(page.getByRole('img', { name: 'The docking port, 4.40 meters ahead. The craft is 0.12 meters to the right' })).toBeVisible();
    await expect.poll(async () => (await dots(camera)).green).toBeGreaterThan(500);
    await camera.evaluate((element) => element.setAttribute('marks', 'target'));
    await expect.poll(async () => (await dots(camera)).green).toBe(0);
    await expect(camera.locator('svg')).toHaveCSS('opacity', '0.9');
    // The square is round the middle of the port, so it stands to the left of straight ahead.
    const [port, view] = await Promise.all([camera.locator('path').boundingBox(), camera.boundingBox()]);
    expect(port!.x + port!.width / 2).toBeLessThan(view!.x + view!.width / 2 - 20);
    expect(Math.abs(port!.width - port!.height)).toBeLessThan(1);
  });

  test('stays empty without a graphics card, and every number is still there', async ({ page }) => {
    await page.addInitScript(() => {
      const own = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
        return kind === 'webgl2' ? null : (own as (...all: unknown[]) => unknown).call(this, kind, ...rest);
      } as typeof own;
    });
    await mount(page, '<spx-forward-view zoom="2" range="4.75" range-rate="-0.08"><spx-docking-camera slot="camera" range="4.75" marks="target"></spx-docking-camera></spx-forward-view>');
    await expect(page.getByText('4.75 m')).toBeVisible();
    await expect(page.locator('spx-docking-camera')).not.toHaveAttribute('ready');
    await expect(page.locator('spx-docking-camera svg')).toHaveCSS('opacity', '0');
  });
});

test('the docking screen: a press takes over, Hold stops it, and Retreat goes back', async ({ page }) => {
  await open(page, '/templates/docking/');
  const show = page.locator('.show').first();
  await show.scrollIntoViewIfNeeded();
  const mode = show.locator('spx-readout[slot=mode]');
  const read = (selector: string, name: string) => show.locator(selector).evaluate((element, key) => (element as unknown as Record<string, unknown>)[key], name);
  await expect.poll(() => read('spx-forward-view', 'rangeRate')).toBeLessThan(-0.02);
  await expect(mode).toContainText('Automatic');
  // At the far point there is nothing to back off to, so Retreat waits until the craft is closer.
  await expect.poll(() => read('spx-forward-view', 'range'), { timeout: 15_000 }).toBeLessThan(19);
  await show.getByRole('button', { name: 'Move back' }).click();
  await expect.poll(() => read('spx-readout[slot=mode]', 'value')).toBe('By hand');

  const [hold, retreat] = ['hold', 'retreat'].map((name) => show.locator(`[data-command=${name}]`)) as [Locator, Locator];
  await hold.click();
  await show.getByRole('button', { name: 'Execute' }).click();
  await expect.poll(() => read('[data-command=hold]', 'running')).toBe(true);
  await expect.poll(() => read('spx-readout[slot=mode]', 'value')).toBe('Automatic');
  await expect(hold).toHaveText('Resume', { timeout: 15_000 });
  await retreat.click();
  await show.getByRole('button', { name: 'Execute' }).click();
  await expect.poll(() => read('spx-forward-view', 'rangeRate')).toBeGreaterThan(0.02);
});
