import type { Locator, Page } from '@playwright/test';
import { expect, heard, listen, mount, problems, test } from './helpers.ts';

type Model = HTMLElement & Record<'yaw' | 'pitch' | 'legs' | 'scale', number> & { name: string };

const NAMES = ['dragon', 'falcon-9', 'super-heavy', 'starship', 'starship-stack', 'seat'];
const STILL = `<img alt="" src="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="30" height="60"><rect width="30" height="60" fill="red"/></svg>')}">`;
const model = (rest: string, side = 400, inside = '') => `<div style="width:${side}px;height:${side}px"><spx-model ${rest}>${inside}</spx-model></div>`;

/** Firefox has no WebGL2 on a machine without a graphics card. It keeps the still, and the tests of the still cover that. */
const needsCard = async (page: Page) => test.skip(!(await page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl2')))), 'no WebGL2 here');

/** Counts the graphics contexts and the draw calls of a page. Every model draws from one canvas that isn't on it. */
const count = (page: Page) =>
  page.addInitScript(() => {
    const seen = Object.assign(window, { cards: [] as WebGL2RenderingContext[], draws: 0 });
    const own = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      const context = (own as (...all: unknown[]) => unknown).call(this, kind, ...rest);
      if (kind === 'webgl2' && context && !seen.cards.includes(context as WebGL2RenderingContext)) {
        const card = context as WebGL2RenderingContext;
        seen.cards.push(card);
        const draw = card.drawElements.bind(card);
        card.drawElements = (...all) => (seen.draws++, draw(...all));
      }
      return context;
    } as typeof own;
  });
const counted = (page: Page) => page.evaluate(() => ({ cards: (window as unknown as { cards: unknown[] }).cards.length, draws: (window as unknown as { draws: number }).draws }));

/** The picture as numbers: how many dots have paint on them, how light those are, and a sum that changes with any of them. */
const picture = (target: Locator) =>
  target.evaluate((element) => {
    const canvas = element.shadowRoot!.querySelector('canvas')!;
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
    let [painted, light, sum] = [0, 0, 0];
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3]! < 200) continue;
      painted++;
      light += data[i]!;
      sum = (sum * 31 + data[i]! * 7 + i) % 1_000_003;
    }
    return { share: painted / (canvas.width * canvas.height), light: light / (painted || 1), sum };
  });

/** The machines that run these have no graphics card, so a whole picture can take them seconds when they are busy. */
const SLOW = { timeout: 15_000 };

/** Waits until nothing moves: two pictures in a row, a few frames apart, are the same. */
const settled = async (page: Page, target: Locator) => {
  await expect(target).toHaveAttribute('ready', '', SLOW);
  let last = -1;
  await expect
    .poll(async () => {
      const { sum } = await picture(target);
      const same = sum === last;
      last = sum;
      return same;
    }, { ...SLOW, intervals: [80] })
    .toBe(true);
  return picture(target);
};

test('each vehicle is drawn, in its own shape, on a dark page and on a white one', async ({ page }) => {
  await mount(page, '');
  await needsCard(page);
  await mount(page, `<div style="display:flex;flex-wrap:wrap">${NAMES.map((name) => model(`name="${name}"`, 380)).join('')}</div>`);
  const sums = new Set<number>();
  for (const name of NAMES) {
    const target = page.locator(`spx-model[name="${name}"]`);
    await target.scrollIntoViewIfNeeded();
    const dark = await settled(page, target);
    expect(dark.share, name).toBeGreaterThan(0.01);
    expect(dark.share, name).toBeLessThan(0.7);
    expect(dark.light, name).toBeGreaterThan(20);
    sums.add(dark.sum);
    await page.evaluate(() => document.body.classList.add('spx-white'));
    await expect.poll(async () => (await picture(target)).sum, name).not.toBe(dark.sum);
    await page.evaluate(() => document.body.classList.remove('spx-white'));
    await expect.poll(async () => (await picture(target)).sum, name).toBe(dark.sum);
  }
  expect(sums.size).toBe(NAMES.length);
});

test('it turns under a finger, runs on a little, and the page hears where it points', async ({ page }) => {
  await mount(page, '');
  await needsCard(page);
  await mount(page, model('name="dragon" turnable', 600));
  await listen(page, 'update');
  const target = page.locator('spx-model');
  const before = await settled(page, target);
  const box = (await target.boundingBox())!;
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  // A finger that waits before it lets go doesn't throw, and a busy machine can make this one wait. Then it tries again.
  await expect(async () => {
    await target.evaluate((element) => ((element as Model).yaw = (element as Model).yaw ? 0 : 1e-3));
    await settled(page, target);
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 60, y, { steps: 6 });
    await page.mouse.up();
    const [held, sent] = (await heard(page)).slice(-2).map((line) => (JSON.parse(line.slice(7)) as { yaw: number }).yaw) as [number, number];
    // The side that faces you stays under the finger, so 60 px over a capsule 4 m wide in a box 600 px high are about 25°.
    expect(held).toBeGreaterThan(20);
    expect(held).toBeLessThan(32);
    expect(sent).toBeGreaterThan(held);
  }).toPass({ timeout: 20_000 });
  expect((await settled(page, target)).sum).not.toBe(before.sum);
  // Once it has been let go, a pointer that moves on turns nothing.
  const said = (await heard(page)).length;
  await page.mouse.move(x + 200, y);
  expect((await heard(page)).length).toBe(said);
});

test('the arrow keys turn it, Home puts it back, and other keys are left to the page', async ({ page }) => {
  await mount(page, '');
  await needsCard(page);
  await mount(page, model('name="dragon" yaw="20" pitch="5" turnable'));
  await listen(page, 'update');
  const target = page.locator('spx-model');
  const before = await settled(page, target);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('group', { name: 'Model. The arrow keys turn it.' })).toBeFocused();
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp']) await page.keyboard.press(key);
  expect(await heard(page)).toEqual([[30, 5], [40, 5], [40, 15], [30, 15], [30, 5]].map(([yaw, pitch]) => `update ${JSON.stringify({ yaw, pitch })}`));
  expect((await settled(page, target)).sum).not.toBe(before.sum);
  await page.keyboard.press('Home');
  await expect.poll(async () => (await picture(target)).sum).toBe(before.sum);
  await page.keyboard.press('End');
  expect(await heard(page)).toHaveLength(6);
  // Straight down is as far as it tips.
  for (let i = 0; i < 12; i++) await page.keyboard.press('ArrowDown');
  expect((await heard(page)).at(-1)).toBe('update {"yaw":20,"pitch":90}');
});

test('without `turnable` it takes no focus, and a drag leaves it as it is', async ({ page }) => {
  await mount(page, model('name="dragon"') + '<spx-button>After</spx-button>');
  await listen(page, 'update');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
  const box = (await page.locator('spx-model').boundingBox())!;
  await page.mouse.move(box.x + 200, box.y + 200);
  await page.mouse.down();
  await page.mouse.move(box.x + 300, box.y + 200, { steps: 4 });
  await page.mouse.up();
  expect(await heard(page)).toEqual([]);
});

/** Sets a value on the model, and writes down where it is and when, on every frame until it is there. `then` is set on the way. */
const film = (target: Locator, first: Partial<Model>, then?: Partial<Model>) =>
  target.evaluate(
    async (element, [first, then]) => {
      const { glides } = element as unknown as { glides: Record<string, { at: number; to: number }> };
      const glide = glides[Object.keys(first!)[0]!]!;
      const seen = [{ at: glide.at, time: performance.now() }];
      Object.assign(element, first);
      for (let frame = 0; frame < 120 && (frame < 8 || glide.at !== glide.to); frame++) {
        const time = await new Promise<number>(requestAnimationFrame);
        if (then && frame === 5) Object.assign(element, then);
        seen.push({ at: glide.at, time });
      }
      return seen;
    },
    [first, then] as const,
  );

test('a part glides to where it is sent, and turns round without a jump', async ({ page }) => {
  await mount(page, '');
  await needsCard(page);
  await mount(page, model('name="falcon-9"'));
  const target = page.locator('spx-model');
  await settled(page, target);
  const out = (await film(target, { legs: 1 })).map(({ at }) => at);
  expect(out.at(-1)).toBe(1);
  expect(out.filter((at) => at > 0 && at < 1).length).toBeGreaterThan(5);
  // It never goes past, and never back.
  expect(out.every((at, i) => !i || at >= out[i - 1]!)).toBe(true);
  const back = await film(target, { legs: 0 }, { legs: 1 });
  expect(Math.min(...back.map(({ at }) => at))).toBeGreaterThan(0);
  expect(back.at(-1)!.at).toBe(1);
  // A glide that needs 0.4 s for the whole way is never faster than six ways a second, however long a frame took.
  for (const [i, { at, time }] of back.entries()) if (i > 1) expect(Math.abs(at - back[i - 1]!.at)).toBeLessThan(0.02 + (6 * (time - back[i - 2]!.time)) / 1000);
});

test('with less motion it takes its new pose at once, and stops where a finger leaves it', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await mount(page, '');
  await needsCard(page);
  await mount(page, model('name="dragon" turnable', 600));
  const target = page.locator('spx-model');
  await settled(page, target);
  expect(new Set((await film(target, { yaw: 90 })).map(({ at }) => at))).toEqual(new Set([0, 90]));
  await listen(page, 'update');
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + 300, box.y + 300);
  await page.mouse.down();
  await page.mouse.move(box.x + 360, box.y + 300, { steps: 6 });
  const held = (await heard(page)).at(-1);
  await page.mouse.up();
  expect((await heard(page)).at(-1)).toBe(held);
});

test('the still stays where there is no WebGL, in the size of the box, and the craft keeps its name', async ({ page }) => {
  await page.addInitScript(() => {
    const own = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith('webgl') ? null : (own as (...all: unknown[]) => unknown).call(this, kind, ...rest);
    } as typeof own;
  });
  await mount(page, model('name="dragon" turnable', 400, STILL));
  const target = page.locator('spx-model');
  await expect(page.getByRole('img', { name: 'Dragon' })).toBeVisible();
  await expect(target).not.toHaveAttribute('ready', '');
  const still = target.locator('img');
  await expect(still).toBeVisible();
  const [inner, outer] = [await still.boundingBox(), await target.boundingBox()];
  expect(inner).toEqual(outer);
  expect(await target.screenshot()).toBeTruthy();
  expect(await problems(page, '#stage', ['region'])).toEqual([]);
});

test('the still goes once the model has drawn, and the box keeps its size', async ({ page }) => {
  await mount(page, '');
  await needsCard(page);
  await mount(page, model('name="dragon"', 400, STILL));
  const target = page.locator('spx-model');
  await settled(page, target);
  await expect(target.locator('img')).toBeHidden();
  expect(await target.boundingBox()).toMatchObject({ width: 400, height: 400 });
});

test('while the card reads the long shader a model draws with the short one, and a still stays', async ({ page }) => {
  await page.addInitScript(() => {
    const own = WebGL2RenderingContext.prototype.getProgramParameter;
    WebGL2RenderingContext.prototype.getProgramParameter = function (this: WebGL2RenderingContext, run: WebGLProgram, what: number) {
      const done = 0x91b1;
      return what === done && !('read' in window) ? false : own.call(this, run, what);
    };
  });
  await mount(page, '');
  await needsCard(page);
  test.skip(!(await page.evaluate(() => document.createElement('canvas').getContext('webgl2')!.getExtension('KHR_parallel_shader_compile'))), 'this browser can\'t say when it is done');
  await mount(page, model('name="dragon"') + model('name="dragon"', 400, STILL));
  const [bare, still] = [page.locator('spx-model').first(), page.locator('spx-model').last()];
  await expect.poll(async () => (await picture(bare)).share).toBeGreaterThan(0.1);
  const { sum } = await picture(bare);
  await expect(bare).not.toHaveAttribute('ready', '');
  await expect(still.locator('img')).toBeVisible();
  expect((await picture(still)).share).toBe(0);
  await page.evaluate(() => Object.assign(window, { read: true }));
  expect((await settled(page, bare)).sum).not.toBe(sum);
  await settled(page, still);
  await expect(still.locator('img')).toBeHidden();
});

test('a still from the package stands exactly where the model will, in a wide box and in a narrow one', async ({ page }) => {
  await mount(page, '');
  await needsCard(page);
  for (const [name, wide, high] of [['dragon', 600, 400], ['dragon', 240, 420], ['falcon-9', 60, 500], ['starship', 180, 520], ['seat', 300, 300]] as const) {
    await mount(page, `<div style="width:${wide}px;height:${high}px"><spx-model name="${name}"><img alt="" src="/dist/models/${name}-dark.webp"></spx-model></div>`);
    const target = page.locator('spx-model');
    await settled(page, target);
    const edges = await target.evaluate(async (element) => {
      const canvas = element.shadowRoot!.querySelector('canvas')!;
      const still = element.querySelector('img')!;
      await still.decode();
      const { width, height } = canvas;
      const flat = new OffscreenCanvas(width, height).getContext('2d')!;
      const k = Math.min(width / still.naturalWidth, height / still.naturalHeight);
      const [w, h] = [still.naturalWidth * k, still.naturalHeight * k];
      flat.drawImage(still, (width - w) / 2, (height - h) / 2, w, h);
      return [canvas.getContext('2d')!, flat].map((paper) => {
        const { data } = paper.getImageData(0, 0, width, height);
        const [xs, ys] = [[] as number[], [] as number[]];
        for (let i = 3; i < data.length; i += 4) if (data[i]! > 225) xs.push(((i - 3) / 4) % width), ys.push(Math.floor((i - 3) / 4 / width));
        return [xs, ys].flatMap((all) => [all.reduce((a, b) => Math.min(a, b)), all.reduce((a, b) => Math.max(a, b))]);
      });
    });
    for (const [i, at] of edges[0]!.entries()) expect(Math.abs(at - edges[1]![i]!), `${name} in ${wide} by ${high}: ${JSON.stringify(edges)}`).toBeLessThanOrEqual(2);
  }
});

test('twenty models share one graphics context, and at rest none of them draws', async ({ page }) => {
  await count(page);
  await mount(page, '');
  await needsCard(page);
  const { cards } = await counted(page);
  await mount(page, `<div style="display:flex;flex-wrap:wrap">${Array.from({ length: 20 }, (_, i) => model(`name="${NAMES[i % 6]}"`, 180)).join('')}</div>`);
  await expect(page.locator('spx-model[ready]')).toHaveCount(20, SLOW);
  expect((await counted(page)).cards - cards).toBe(1);
  await settled(page, page.locator('spx-model').last());
  const { draws } = await counted(page);
  expect(draws).toBeGreaterThan(20);
  await page.waitForTimeout(2000);
  expect((await counted(page)).draws).toBe(draws);
});

test('out of sight it draws nothing, and what changed meanwhile shows when it comes back', async ({ page }) => {
  await count(page);
  await mount(page, '');
  await needsCard(page);
  await mount(page, `${model('name="dragon"')}<div style="height:3000px"></div>`);
  const target = page.locator('spx-model');
  const before = await settled(page, target);
  await page.evaluate(() => scrollTo(0, 2500));
  await expect(target).not.toBeInViewport();
  await page.waitForTimeout(100);
  const { draws } = await counted(page);
  await target.evaluate((element) => ((element as Model).yaw = 120));
  await page.waitForTimeout(500);
  expect((await counted(page)).draws).toBe(draws);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(async () => (await picture(target)).sum).not.toBe(before.sum);
});

test('when the browser takes the graphics away the still shows, and the model comes back by itself', async ({ page }) => {
  await count(page);
  await mount(page, '');
  await needsCard(page);
  await mount(page, model('name="starship"', 400, STILL));
  const target = page.locator('spx-model');
  const before = await settled(page, target);
  await page.evaluate(() => {
    const tool = (window as unknown as { cards: WebGL2RenderingContext[] }).cards.at(-1)!.getExtension('WEBGL_lose_context')!;
    Object.assign(window, { tool });
    tool.loseContext();
  });
  await expect(target).not.toHaveAttribute('ready', '');
  await expect(target.locator('img')).toBeVisible();
  expect((await picture(target)).share).toBe(0);
  await page.evaluate(() => (window as unknown as { tool: WEBGL_lose_context }).tool.restoreContext());
  await expect(target).toHaveAttribute('ready', '');
  await expect.poll(async () => (await picture(target)).sum).toBe(before.sum);
});

test('two with the same scale are to scale, and the first stage of Falcon 9 ends at its interstage', async ({ page }) => {
  await mount(page, '');
  await needsCard(page);
  const all = ['name="super-heavy"', 'name="starship-stack"', 'payload="fairing"', 'payload="none"'];
  await mount(page, `<div style="display:flex">${all.map((one) => model(`${one.startsWith('payload') ? 'name="falcon-9" ' : ''}${one} pitch="0" scale="140" afloat`, 560)).join('')}</div>`);
  const tall = async (one: string) => {
    const target = page.locator(`spx-model[${one}]`).last();
    await target.scrollIntoViewIfNeeded();
    await settled(page, target);
    return target.evaluate((element) => {
      const canvas = element.shadowRoot!.querySelector('canvas')!;
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
      const rows = Array.from({ length: canvas.height }, (_, y) => y).filter((y) => data.subarray(y * canvas.width * 4, (y + 1) * canvas.width * 4).some((value, i) => i % 4 === 3 && value > 100));
      return ((rows.at(-1)! - rows[0]! + 1) / canvas.height) * 140;
    });
  };
  // 4 px to a meter, so a quarter of a meter is one dot.
  for (const [i, meters] of [72.3, 124.4, 70, 47].entries()) expect(Math.abs((await tall(all[i]!)) - meters), all[i]).toBeLessThan(0.6);
});

test('measures: the numbers are text beside the craft, inside the box', async ({ page }) => {
  await mount(page, model('name="falcon-9" measures', 600));
  await expect(page.getByRole('img', { name: 'Falcon 9. 70 meters tall, 3.66 meters across' })).toBeVisible();
  const inside = () =>
    page.locator('spx-model').evaluate((element) => {
      const box = element.getBoundingClientRect();
      return [...element.shadowRoot!.querySelectorAll('text')].map((text) => {
        const own = text.getBoundingClientRect();
        return [text.textContent, own.width > 0 && own.left >= box.left && own.right <= box.right && own.top >= box.top && own.bottom <= box.bottom];
      });
    });
  await expect.poll(inside).toEqual([['70 m', true], ['3.66 m', true]]);
  await page.locator('spx-model').evaluate((element) => element.setAttribute('payload', 'none'));
  await expect(page.getByRole('img', { name: 'Falcon 9. 47 meters tall, 3.66 meters across' })).toBeVisible();
  await expect.poll(inside).toEqual([['47 m', true], ['3.66 m', true]]);
});

test('a name nobody knows draws a Dragon, and an empty box draws nothing', async ({ page }) => {
  await mount(page, `${model('name="shuttle"')}<div style="height:0"><spx-model name="seat"></spx-model></div>`);
  await expect(page.getByRole('img', { name: 'Dragon' })).toBeVisible();
});

test('a seat is a drawing on its own, and three dimensional where the models are loaded', async ({ page }) => {
  const seats = '<div style="width:900px"><spx-seats label="Audio for" value="2"><spx-seat value="1" label="Seat 1"></spx-seat><spx-seat value="2" label="Seat 2"></spx-seat><spx-seat value="cabin" label="Cabin" kind="speakers"></spx-seat></spx-seats></div>';
  await mount(page, seats);
  const boxes = () => page.evaluate(() => [...document.querySelectorAll('spx-seat')].map((seat) => { const { x, y, width, height } = seat.getBoundingClientRect(); return [x, y, width, height]; }));
  const inner = page.locator('spx-seat spx-model');
  const before = await boxes();
  expect(await page.evaluate(() => Boolean(customElements.get('spx-model')))).toBe(false);
  await expect(inner.first().locator('svg').first()).toBeVisible();
  await needsCard(page);
  await page.evaluate(async (file) => void (await import(file)), '/dist/models.js');
  await expect(page.locator('spx-seat spx-model[ready]')).toHaveCount(2);
  expect(await boxes()).toEqual(before);
  const yaw = () => inner.evaluateAll((all) => all.map((one) => (one as Model).yaw));
  expect(await yaw()).toEqual([0, -13]);
  await page.getByRole('button', { name: 'Seat 1' }).click();
  await expect.poll(yaw).toEqual([-13, 0]);
  // The seat is for looking at. The button round it is what a person reaches.
  expect(await problems(page, '#stage', ['region'])).toEqual([]);
});

test('on the vehicle screen the model has the outline of the drawing it takes over from, within 3 px', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/examples/vehicle');
  await needsCard(page);
  const target = page.locator('spx-model');
  // The two shadows are left out: one is a soft picture and the other isn't.
  await target.evaluate((element) => element.setAttribute('afloat', ''));
  await settled(page, target);
  const { far, mean } = await target.evaluate(async (element) => {
    const canvas = element.shadowRoot!.querySelector('canvas')!;
    const side = canvas.width;
    const drawing = element.querySelector('svg')!.cloneNode(true) as SVGSVGElement;
    drawing.querySelector('ellipse')!.remove();
    drawing.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    drawing.setAttribute('width', String(side));
    drawing.setAttribute('height', String(side));
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(drawing.outerHTML)}`;
    await image.decode();
    const flat = new OffscreenCanvas(side, side).getContext('2d')!;
    flat.drawImage(image, 0, 0);
    /** The dots of the outline: painted, and next to one that can be reached from the corner. */
    const outline = ({ data }: ImageData) => {
      const [outside, edge, todo] = [new Uint8Array(side * side), [] as number[], [0]];
      outside[0] = 1;
      while (todo.length) {
        const at = todo.pop()!;
        for (const [next, there] of [[at - 1, at % side > 0], [at + 1, at % side < side - 1], [at - side, at >= side], [at + side, at < side * (side - 1)]] as const) {
          if (!there || outside[next]) continue;
          outside[next] = 1;
          if (data[next * 4 + 3]! > 127) edge.push(next);
          else todo.push(next);
        }
      }
      return edge;
    };
    const [drawn, made] = [outline(flat.getImageData(0, 0, side, side)), outline(canvas.getContext('2d')!.getImageData(0, 0, side, side))];
    const away = (one: number[], other: number[]) => one.map((a) => Math.min(...other.map((b) => Math.hypot((a % side) - (b % side), Math.floor(a / side) - Math.floor(b / side)))));
    const all = [...away(drawn, made), ...away(made, drawn)].map((dots) => (dots * element.clientWidth) / side);
    return { far: Math.max(...all), mean: all.reduce((sum, value) => sum + value, 0) / all.length };
  });
  expect(mean).toBeLessThan(1);
  // On a grid of whole dots, 3 px along and one across is 3.16.
  expect(far).toBeLessThan(3.2);
});
