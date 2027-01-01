import type { Page } from '@playwright/test';
import { expect, heard, listen, mount, problems, test } from './helpers.ts';

/** The cabin with something to press on one display and three keys along the row. */
const CABIN = `<div id="room" style="width:1000px;height:560px"><spx-cockpit>
  <spx-display slot="left" label="Attitude"><spx-button id="close">Close</spx-button></spx-display>
  <spx-display slot="center" label="Cabin"></spx-display>
  <spx-display slot="right" label="Orbit"></spx-display>
  <div slot="keys" style="display:flex;justify-content:space-between">
    <spx-keys label="Commander"><spx-guard label="Emergencies"><spx-key id="first" slot="start" label="Cancel" action="cancel"></spx-key><spx-key id="covered" label="Breakout"></spx-key></spx-guard></spx-keys>
    <spx-keys label="Middle"><spx-key label="Suppress fire"></spx-key></spx-keys>
    <spx-keys label="Pilot"><spx-key id="last" label="Fire response"></spx-key></spx-keys>
  </div>
</spx-cockpit></div>`;

const cockpit = (page: Page) => page.locator('spx-cockpit');
/** Puts the cabin on the page and waits until everything stands in its place, which takes one frame in sight. */
const sit = async (page: Page, html = CABIN) => {
  await mount(page, html);
  await page.waitForFunction(() => document.querySelector('spx-cockpit')!.shadowRoot!.querySelector<HTMLElement>('.plane.center')!.style.transform);
};
const go = (page: Page, place: string) => cockpit(page).getByRole('button', { name: `Go to the ${place}` });
/** The machines that run these have no graphics card, so a camera can take seconds to get there. */
const arrived = async (page: Page) => {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await expect(cockpit(page)).not.toHaveAttribute('moving', '', { timeout: 15_000 });
};
/** Where the corners of a display are, seen from the page. */
const place = async (page: Page, slot: string) => (await cockpit(page).locator(`.plane.${slot}`).boundingBox())!;

test.describe('cockpit', () => {
  test('a press goes to a display, the focus goes with it, and Escape goes back', async ({ page }) => {
    await sit(page);
    await listen(page, 'update');
    await expect(page.getByRole('group', { name: 'Cockpit' })).toBeVisible();
    // From here a button on a display is out of reach, for the keyboard as well.
    expect(await cockpit(page).locator('.plane.left').evaluate((plane) => (plane as HTMLElement).inert)).toBe(true);
    const before = await place(page, 'left');
    await go(page, 'left display').click();
    await arrived(page);
    await expect(cockpit(page)).toHaveAttribute('look', 'left');
    const near = await place(page, 'left');
    expect(near.width).toBeGreaterThan(before.width * 2.5);
    expect(near.x, 'all of it is in the picture').toBeGreaterThanOrEqual((await page.locator('#room').boundingBox())!.x);
    expect(await cockpit(page).evaluate((element) => element.shadowRoot!.activeElement?.className)).toBe('plane left');
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => document.activeElement?.id)).toBe('close');
    await page.locator('#close').click();
    await page.keyboard.press('Escape');
    await expect(cockpit(page)).toHaveAttribute('look', 'cabin');
    await expect(go(page, 'left display'), 'the focus is on the way in again').toBeFocused();
    expect(await heard(page)).toEqual(['update {"value":"left"}', 'update {"value":"cabin"}']);
  });

  test('the buttons at the sides go along a row, and the corner goes back', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await sit(page);
    await go(page, 'left display').click();
    for (const next of ['center', 'right']) {
      await go(page, `${next} display`).click();
      await expect(cockpit(page)).toHaveAttribute('look', next);
    }
    await expect(go(page, 'left display'), 'one step at a time').toHaveCount(0);
    await go(page, 'whole cabin').click();
    await expect(cockpit(page)).toHaveAttribute('look', 'cabin');
  });

  test('a drag looks round and presses nothing, and a press beside the displays goes back', async ({ page }) => {
    await sit(page);
    await listen(page, 'update');
    const at = await place(page, 'center');
    const [x, y] = [at.x + at.width / 2, at.y + at.height / 2];
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 60, y, { steps: 4 });
    await page.mouse.move(x - 160, y, { steps: 4 });
    await page.mouse.up();
    await arrived(page);
    expect(await heard(page)).toEqual([]);
    const [left, right] = [await place(page, 'left'), await place(page, 'right')];
    expect(left.width / right.width, 'the display you moved toward is wider').not.toBeCloseTo(1, 1);
    await go(page, 'center display').click();
    await arrived(page);
    const room = (await page.locator('#room').boundingBox())!;
    await page.mouse.click(room.x + room.width / 2, room.y + room.height - 8);
    await expect(cockpit(page)).toHaveAttribute('look', 'cabin');
  });

  test('a page can keep the camera where it is', async ({ page }) => {
    await sit(page);
    await cockpit(page).evaluate((element) => element.addEventListener('update', (event) => event.preventDefault()));
    await go(page, 'right display').click();
    await expect(cockpit(page)).toHaveAttribute('look', 'cabin');
  });

  test('Tab goes along the keys and the camera goes with it, and a finger on a key leaves it still', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await sit(page);
    await cockpit(page).evaluate((element) => element.setAttribute('look', 'keys-left'));
    await go(page, 'middle keys').click();
    await go(page, "commander's keys").click();
    await page.locator('#first').getByRole('button').focus();
    // Past the cover, which is one stop.
    await page.keyboard.press('Tab');
    await expect(cockpit(page)).toHaveAttribute('look', 'keys-left');
    await page.keyboard.press('Tab');
    await expect(cockpit(page)).toHaveAttribute('look', 'keys');
    await page.keyboard.press('Tab');
    await expect(cockpit(page)).toHaveAttribute('look', 'keys-right');
    await expect(page.locator('#last').getByRole('button')).toBeFocused();
  });

  test('a cover lifts where it is seen, and the keys under it and beside it answer', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await sit(page);
    await listen(page, 'press');
    await go(page, "commander's keys").click();
    /** Presses the middle of a thing by its place on the picture, as a finger does. */
    const press = async (selector: string) => {
      const box = (await page.locator(selector).boundingBox())!;
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    };
    await press('#first');
    expect(await heard(page)).toHaveLength(1);
    await press('#covered');
    await expect(page.locator('spx-guard')).toHaveAttribute('open', '');
    expect(await heard(page), 'the first press only lifts').toHaveLength(1);
    await press('#covered');
    expect(await heard(page)).toHaveLength(2);
    await expect(cockpit(page), 'and the camera stays').toHaveAttribute('look', 'keys-left');
  });

  test('somebody who asks for less motion is there at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await sit(page);
    const wide = await cockpit(page).evaluate(async (element) => {
      element.setAttribute('look', 'center');
      await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
      for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
      return element.shadowRoot!.querySelector('.plane.center')!.getBoundingClientRect().width;
    });
    expect(wide).toBeGreaterThan(850);
  });

  for (const [frames, busy] of [['six frames', 150], ['two frames', 500]] as const) test(`a machine that draws ${frames} a second gets there in the same time, with fewer dots on the way`, async ({ page }) => {
    // Small, so that the drawing itself takes next to no time.
    await sit(page, CABIN.replace('width:1000px;height:560px', 'width:400px;height:224px'));
    const { took, least, most } = await cockpit(page).evaluate(async (element, busy) => {
      const canvas = element.shadowRoot!.querySelector('canvas')!;
      const most = canvas.width;
      // The frames come from here, so that a machine with much to do can't add a slow one of its own.
      const waiting: FrameRequestCallback[] = [];
      const real = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (run) => waiting.push(run);
      // A frame asked for before this line still comes from the browser, and the move would hang on that one.
      for (let i = 0; i < 2; i++) await new Promise(real);
      const start = performance.now();
      let [now, least] = [start, most];
      element.setAttribute('look', 'center');
      await (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;
      do {
        now += busy;
        for (const run of waiting.splice(0)) run(now);
        least = Math.min(least, canvas.width);
      } while (element.hasAttribute('moving') && now < start + 10_000);
      return { took: now - start, least, most: canvas.width === most ? most : 0 };
    }, busy);
    // The spring is 1.2 seconds long. Counted in frames it would be four.
    expect(took).toBeLessThan(3000);
    expect(least).toBeLessThan(most * 0.6);
  });

  test('without a graphics card the displays and the way to them are still there', async ({ page }) => {
    await page.addInitScript(() => {
      const own = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
        return kind === 'webgl2' ? null : (own as (...all: unknown[]) => unknown).call(this, kind, ...rest);
      } as typeof own;
    });
    await sit(page);
    await go(page, 'left display').click();
    await arrived(page);
    await expect(cockpit(page)).not.toHaveAttribute('ready');
    await expect(page.locator('#close')).toBeVisible();
    expect((await place(page, 'left')).width).toBeGreaterThan(850);
  });

  test('fits a low box, a high one and a phone, and passes axe in each place', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await sit(page);
    for (const [width, height] of [[1000, 300], [360, 420], [320, 700]] as const) {
      await page.locator('#room').evaluate((room, size) => room.setAttribute('style', `width:${size[0]}px;height:${size[1]}px`), [width, height] as const);
      const room = (await page.locator('#room').boundingBox())!;
      for (const look of ['cabin', 'center', 'keys']) {
        await cockpit(page).evaluate((element, value) => element.setAttribute('look', value), look);
        if (look === 'center') {
          // The camera takes its new place in the frame after the look changes, so all of it is waited for at once.
          const fits = async () => {
            const seen = await place(page, 'center');
            return [seen.width > Math.min(width * 0.8, height * 1.4), seen.x >= room.x - 1, seen.y >= room.y - 1, seen.x + seen.width <= room.x + width + 1, seen.y + seen.height <= room.y + height + 1];
          };
          await expect.poll(fits, `${width} by ${height}`).toEqual([true, true, true, true, true]);
        }
        const boxes = await cockpit(page).locator('nav button').evaluateAll((all) => all.map((one) => one.getBoundingClientRect()).map(({ left, top, right, bottom }) => [left, top, right, bottom]));
        for (const [i, a] of boxes.entries()) for (const b of boxes.slice(i + 1)) expect(a[2]! <= b[0]! || b[2]! <= a[0]! || a[3]! <= b[1]! || b[3]! <= a[1]!, 'two of the round buttons are one over the other').toBe(true);
        expect(await problems(page, '#stage', ['region', 'landmark-unique'])).toEqual([]);
      }
    }
  });

  test('a display that is asleep gives the cabin no light', async ({ page }) => {
    await mount(page, '');
    test.skip(!(await page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl2')))), 'no WebGL2 here');
    await sit(page);
    await expect(cockpit(page)).toHaveAttribute('ready', '', { timeout: 15_000 });
    const light = () =>
      cockpit(page).evaluate((element) => {
        const canvas = element.shadowRoot!.querySelector<HTMLCanvasElement>('.back')!;
        const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
        let sum = 0;
        for (let i = 0; i < data.length; i += 4) sum += data[i + 2]!;
        return sum / (data.length / 4);
      });
    const awake = await light();
    await cockpit(page).evaluate((element) => element.querySelectorAll('spx-display').forEach((display) => display.toggleAttribute('asleep', true)));
    await expect.poll(light).toBeLessThan(awake - 0.2);
  });
});

test('the keys in the corners of a cover answer while it is shut', async ({ page }) => {
  await mount(page, '<spx-guard label="Vehicle emergencies"><spx-key slot="start" action="cancel" label="Cancel"></spx-key><spx-key label="Breakout"></spx-key><spx-key slot="end" action="execute" label="Execute"></spx-key></spx-guard>');
  await listen(page, 'press', 'cancel');
  await page.getByRole('button', { name: 'Cancel' }).click();
  expect((await heard(page)).length).toBeGreaterThan(0);
  expect(await page.locator('spx-key[label="Breakout"]').evaluate((key) => Boolean(key.closest('[inert]') ?? key.assignedSlot?.closest('[inert]'))), 'under the cover').toBe(true);
  await page.getByRole('button', { name: /^Lift the cover/ }).click();
  await expect(page.getByRole('button', { name: 'Breakout' })).toBeVisible();
});

test('a key with only its glyph still has its name', async ({ page }) => {
  await mount(page, '<spx-keys label="Displays"><spx-key label="Display 1" icon="display-1" glyph-only lamp="blue"></spx-key></spx-keys>');
  await expect(page.getByRole('button', { name: 'Display 1' })).toBeVisible();
  expect(await page.locator('spx-key').evaluate((key) => (key.shadowRoot!.textContent ?? '').trim())).toBe('');
});
