import type { Page } from '@playwright/test';
import { expect, mount, open, test } from './helpers.ts';

type Globe = HTMLElement & { longitude: number; latitude: number; along: number };
const GLOBE = '[data-earth] spx-globe';

const place = (page: Page) => page.evaluate((globe) => (({ longitude, latitude, along }) => ({ longitude, latitude, along }))(document.querySelector<Globe>(globe)!), GLOBE);
/** What is drawn over the Earth: a number that is another one when a dot is somewhere else, and how much of it isn't empty. */
const picture = (page: Page) =>
  page.evaluate(() => {
    const canvas = document.querySelector<HTMLCanvasElement>('[data-earth] > canvas')!;
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
    let [sum, inked] = [0, 0];
    for (let i = 3; i < data.length; i += 4) if (data[i]) [sum, inked] = [(sum * 31 + i + data[i]!) % 2147483647, inked + 1];
    return { sum, inked };
  });
/** Until the opening is over and the Earth turns at its own speed, 1.5 degrees in a second. */
const settled = (page: Page) =>
  expect
    .poll(
      () =>
        page.evaluate(async (globe) => {
          const now = () => [document.querySelector<Globe>(globe)!.longitude, performance.now() / 1000] as const;
          const [from, began] = now();
          await new Promise((done) => setTimeout(done, 300));
          const [to, ended] = now();
          return (from - to) / (ended - began);
        }, GLOBE),
      'the Earth comes to rest at its own speed',
    )
    .toBeLessThan(2.5);

/** What the page is told about the card that draws. A test machine has none, and the ground would never move on it. */
const card = (page: Page, name = 'Apple M5') =>
  page.addInitScript((told) => {
    const { prototype } = WebGLRenderingContext;
    const ask = prototype.getParameter;
    prototype.getParameter = function (what) {
      const answer: unknown = ask.call(this, what);
      return typeof answer === 'string' ? told : answer;
    };
  }, name);
/** One picture every `gap` milliseconds for the page, however long the machine takes. The page can change it. */
const every = (page: Page, gap: number) =>
  page.addInitScript((first) => {
    let [now, last] = [0, 0];
    let waiting = new Map<number, FrameRequestCallback>();
    let coming = false;
    const picture = () => {
      const acts = waiting;
      [waiting, coming] = [new Map(), false];
      now += (window as unknown as { gap: number }).gap;
      for (const act of acts.values()) act(now);
    };
    Object.assign(window, { gap: first });
    window.requestAnimationFrame = (act) => {
      if (!coming) window.setTimeout(picture, 5);
      coming = true;
      waiting.set(++last, act);
      return last;
    };
    window.cancelAnimationFrame = (id) => void waiting.delete(id);
  }, gap);

test('the Earth turns to the east, with the craft going round it', async ({ page }) => {
  await card(page);
  await open(page, '/');
  const [first, before] = [await place(page), await picture(page)];
  expect(before.inked, 'something is drawn').toBeGreaterThan(1000);
  // The eye goes west, so the ground goes east.
  await expect.poll(async () => (await place(page)).longitude).toBeLessThan(first.longitude);
  await expect.poll(async () => (await place(page)).along).toBeGreaterThan(first.along + 5);
  expect((await picture(page)).sum).not.toBe(before.sum);
});

test('on a machine that is too slow the ground rests while the craft fly on, and then it tries again', async ({ page }) => {
  await card(page);
  await every(page, 30);
  await open(page, '/');
  /** Whether the ground moves while Dragon flies two degrees. */
  const turning = () =>
    page.evaluate(async (globe) => {
      const earth = document.querySelector<Globe>(globe)!;
      const from = { longitude: earth.longitude, along: earth.along };
      while (earth.along < from.along + 2) await new Promise((done) => setTimeout(done, 5));
      return earth.longitude !== from.longitude;
    }, GLOBE);
  await expect.poll(turning, 'the ground rests').toBe(false);
  await page.evaluate(() => Object.assign(window, { gap: 1000 / 60 }));
  await expect.poll(turning, 'and turns once there is time').toBe(true);
});

for (const rate of [60, 120])
  test(`at ${rate} pictures a second the ground is drawn 30 times and the craft every time`, async ({ page }) => {
    await card(page);
    await every(page, 1000 / rate);
    await open(page, '/');
    await expect
      .poll(
        () =>
          page.evaluate(async ([globe, count]) => {
            const earth = document.querySelector<Globe>(globe)!;
            let [ground, craft] = [0, 0];
            let { longitude, along } = earth;
            for (let i = 0; i < count; i++) {
              await new Promise(requestAnimationFrame);
              if (earth.longitude !== longitude) ground++;
              if (earth.along !== along) craft++;
              ({ longitude, along } = earth);
            }
            return { ground, craft };
          }, [GLOBE, rate / 2] as const),
        'once the opening is over, in half a second',
      )
      .toEqual({ ground: 15, craft: rate / 2 });
  });

test('without a graphics card the ground stands still from the start and the craft fly on', async ({ page }) => {
  await card(page, 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (LLVM 10.0.0)))');
  await open(page, '/');
  test.skip(await page.evaluate(() => !document.createElement('canvas').getContext('webgl')), 'this browser draws lines, and they turn');
  const first = await place(page);
  await expect.poll(async () => (await place(page)).along).toBeGreaterThan(first.along + 20);
  expect((await place(page)).longitude).toBe(first.longitude);
});

test('nothing flies while nobody can see it', async ({ page }) => {
  await open(page, '/');
  await page.evaluate(() => scrollTo({ top: 3 * innerHeight, behavior: 'instant' }));
  let gone = await place(page);
  await expect
    .poll(async () => {
      const before = gone;
      await page.waitForTimeout(400);
      gone = await place(page);
      return gone.along - before.along;
    })
    .toBe(0);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(async () => (await place(page)).along, 'and it flies on from there').toBeGreaterThan(gone.along);
});

test('who holds the Earth has it, and it stays where they leave it', async ({ page }) => {
  await card(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page, '/');
  await settled(page);
  const box = (await page.locator(GLOBE).boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x, y);
  await page.mouse.down();
  const first = await place(page);
  await page.mouse.move(x + 160, y + 60, { steps: 6 });
  const held = await place(page);
  expect(held.longitude, 'the ground goes with the hand').toBeLessThan(first.longitude - 5);
  expect(held.latitude).toBeGreaterThan(first.latitude + 2);
  await page.waitForTimeout(500);
  expect((await place(page)).longitude, 'and waits in it').toBe(held.longitude);
  expect((await place(page)).along, 'while the craft fly on').toBeGreaterThan(held.along);
  await page.mouse.up();
  await page.waitForTimeout(500);
  const left = await place(page);
  expect(left.latitude).toBe(held.latitude);
  expect(Math.abs(left.longitude - held.longitude), 'it does not jump back').toBeLessThan(6);
});

test('who asked for less motion gets one picture, and it follows the arrow keys', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/');
  const [first, before] = [await place(page), await picture(page)];
  expect(before.inked).toBeGreaterThan(1000);
  await page.waitForTimeout(600);
  expect(await place(page)).toEqual(first);
  expect(await picture(page)).toEqual(before);
  await page.getByRole('group', { name: /^Globe/ }).first().focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await place(page)).longitude).not.toBe(first.longitude);
  await expect.poll(async () => (await picture(page)).sum, 'what flies turns with the Earth').not.toBe(before.sum);
});

test('the words on the first screen are clear of the Earth on a wide window', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const [width, height] of [[900, 600], [1024, 768], [1440, 900], [1920, 1080], [2560, 1300]] as const) {
    await page.setViewportSize({ width, height });
    await open(page, '/');
    const gap = await page.evaluate(() => {
      const words = [...document.querySelectorAll('.intro :is(h1, p, .button)')].map((node) => {
        const range = document.createRange();
        range.selectNodeContents(node);
        return Math.max(...[...range.getClientRects()].map(({ right }) => right));
      });
      const { left, width: wide } = document.querySelector('[data-earth]')!.getBoundingClientRect();
      // Fram2 flies furthest out: 1.067 Earth radii, and the globe's own radius is 0.44 of its box.
      return left + wide / 2 - 0.47 * wide - Math.max(...words);
    });
    expect(gap, `at ${width} by ${height}`).toBeGreaterThan(0);
    expect(gap, `and not far off at ${width} by ${height}`).toBeLessThan(200);
  }
});

/** The edge of the Earth under the last words, once it is drawn. */
const atTheFoot = async (page: Page) => {
  await open(page, '/');
  await page.locator('.c-foot').scrollIntoViewIfNeeded();
  await page.waitForSelector('[data-below][data-ready]', { state: 'attached' });
};

test('the Earth at the foot of the page has craft flying round it too', async ({ page }) => {
  await atTheFoot(page);
  const along = () => page.evaluate(() => document.querySelector<Globe>('[data-below] canvas')!.along);
  const first = await along();
  await expect.poll(along).toBeGreaterThan(first);
});

test('the Earth at the foot of the page is as sharp as the screen', async ({ browser }) => {
  for (const [width, height, deviceScaleFactor] of [[1440, 900, 1], [1440, 900, 2], [390, 844, 3], [2560, 1300, 1]] as const) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor });
    const page = await context.newPage();
    await atTheFoot(page);
    const sizes = await page.evaluate(() => [...document.querySelectorAll<HTMLCanvasElement>('[data-below] canvas')].map(({ width, clientWidth }) => width / clientWidth));
    expect(sizes, 'the ground, and what flies over it').toHaveLength(2);
    expect(sizes[0], `dots to a px at ${width}, on a screen with ${deviceScaleFactor}`).toBeCloseTo(deviceScaleFactor, 1);
    const cut = await page.evaluate(() => {
      const sky = [...document.querySelectorAll<HTMLCanvasElement>('[data-below] canvas')].at(-1)!;
      return sky.getContext('2d')!.getImageData(0, 0, sky.width, 2).data.some(Boolean);
    });
    expect(cut, `the orbit is whole at ${width}`).toBe(false);
    await context.close();
  }
});

test('the finer ground comes only for an Earth that is drawn large', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  test.skip(await page.evaluate(() => !document.createElement('canvas').getContext('webgl')), 'this browser draws lines');
  const asked: string[] = [];
  page.on('request', (request) => request.url().includes('earth') && asked.push(request.url().split('/').pop()!));
  const draw = async (size: number) => {
    await mount(page, `<div style="width:${size}px;height:${size}px"><spx-globe></spx-globe></div>`);
    await expect(page.locator('spx-globe')).toBeVisible();
  };
  await draw(600);
  await expect.poll(() => asked).toEqual(['earth.webp']);
  await page.waitForTimeout(300);
  expect(asked).toEqual(['earth.webp']);
  await draw(900);
  await expect.poll(() => asked, 'after the first one, which a page asks for once').toEqual(['earth.webp', 'earth-fine.webp']);
  await context.close();
});

test('a path that ends where it starts draws nothing', async ({ page }) => {
  // It drew its two round ends, a dot that flew along with the craft.
  await mount(page, '<div style="width:600px;height:600px"><spx-globe inclination="51.6" along="40" ahead="360" behind="0" near="0"></spx-globe></div>');
  const dots = await page.locator('spx-globe .path').evaluateAll((all) => (all as SVGPathElement[]).filter((path) => path.getAttribute('d') && path.getTotalLength() < 1).length);
  expect(dots).toBe(0);
});
