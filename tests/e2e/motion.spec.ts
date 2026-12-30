import type { Page } from '@playwright/test';
import { expect, mount, test } from './helpers.ts';

/**
 * How things move, measured on what is drawn. Nothing here waits for real time: the page's clock stands until a test moves it,
 * and a transition is held and put where the test wants to look. So a slow machine measures the same as a quick one.
 */
const GLIDE = 420;

type Any = HTMLElement & Record<string, unknown> & { updateComplete: Promise<unknown> };
type Step = [selector: string, values: object];

/** The page's side of every test: a clock that stands, and what a shape stands at. */
const tools = () => {
  const $ = (selector: string) => document.querySelector(selector) as Any;
  const part = (host: string, inner: string) => $(host).shadowRoot!.querySelector(inner) as SVGElement & HTMLElement;
  /** Degrees clockwise from twelve o'clock to where a needle ends. */
  const needle = (gauge = 'spx-gauge') => {
    const [x = 0, y = 0] = part(gauge, '.needle').getAttribute('d')!.split('L')[1]!.split(' ').map(Number);
    return (Math.atan2(x, -y) * 180) / Math.PI;
  };
  const number = (text: string | null) => Number(text!.match(/-?[\d.]+/)![0]);

  let now = 10_000;
  let frames: FrameRequestCallback[] = [];
  const timers = new Map<number, { due: number; run: () => void }>();
  let asked = 0;
  let id = 0;
  performance.now = () => now;
  window.requestAnimationFrame = (draw) => {
    asked++;
    return frames.push(draw);
  };
  window.setTimeout = ((run: () => void, ms = 0) => {
    timers.set(++id, { due: now + ms, run });
    return id;
  }) as typeof window.setTimeout;
  window.clearTimeout = (key) => void timers.delete(Number(key));

  const drawn = () => Promise.all([...document.querySelectorAll<Any>('*')].map((element) => element.updateComplete));
  const set = async (...steps: Step[]) => {
    for (const [selector, values] of steps) Object.assign($(selector), values);
    await drawn();
  };
  /** Moves the clock, in frames, and says where a shape stood in each. */
  const run = async (ms: number, read = () => 0) => {
    const all: number[] = [];
    for (const end = now + ms; now < end - 0.001; ) {
      now = Math.min(end, now + 1000 / 60);
      for (const [key, { due, run }] of timers) if (due <= now && timers.delete(key)) run();
      const due = frames;
      frames = [];
      for (const draw of due) draw(now);
      await drawn();
      all.push(read());
    }
    return all;
  };
  /** Holds the transitions of an element, so they stand where they are put. */
  const hold = (element: Element) => {
    const all = element.getAnimations();
    for (const one of all) one.pause();
    return { all, put: (ms: number) => all.forEach((one) => (one.currentTime = ms)), end: () => all.forEach((one) => one.finish()) };
  };
  return { $, part, needle, number, set, run, hold, asked: () => asked };
};
declare global {
  interface Window {
    t: ReturnType<typeof tools>;
  }
}

/** Puts it on the page, and waits until the browser has said what is in the window: only what is seen glides. */
const show = async (page: Page, html: string) => {
  await mount(page, html);
  await page.evaluate(() => new Promise((done) => new IntersectionObserver(() => requestAnimationFrame(done)).observe(document.querySelector('#stage')!)));
  await page.evaluate(`window.t = (${tools})()`);
};
const GAUGE = '<spx-gauge label="CO2" value="1" max="6" caution-high="3" warning-high="5.5"></spx-gauge>';
/** Where the needle of a gauge from 0 to 6 stands for a value. */
const angle = (value: number) => -140 + (280 * value) / 6;
/** What two decimals in a path leave of an angle. */
const NEAR = 0.02;

test.describe('a value on its way', () => {
  test('the needle passes the places between, never goes past, and lands on the spot', async ({ page }) => {
    await show(page, GAUGE);
    const { places, drawn, fresh } = await page.evaluate(async (glide) => {
      const { t } = window;
      await t.set(['spx-gauge', { value: 5 }]);
      const places = await t.run(glide, t.needle);
      const other = document.querySelector('#stage')!.appendChild(t.$('spx-gauge').cloneNode()) as HTMLElement & { updateComplete: Promise<unknown> };
      other.setAttribute('value', '5');
      await other.updateComplete;
      const svg = (host: Element) => host.shadowRoot!.querySelector('svg')!.innerHTML.replace(/<!--.*?-->/g, '');
      return { places, drawn: svg(t.$('spx-gauge')), fresh: svg(other) };
    }, GLIDE);
    expect(places.filter((at) => at > angle(1) + 1 && at < angle(5) - 1).length).toBeGreaterThan(8);
    for (const [i, at] of places.entries()) {
      expect(at).toBeGreaterThanOrEqual((places[i - 1] ?? angle(1)) - NEAR);
      expect(at).toBeLessThanOrEqual(angle(5) + NEAR);
    }
    expect(drawn, 'the last frame is the one a new gauge draws').toBe(fresh);
  });

  test('the number and the caution are there before the needle has moved', async ({ page }) => {
    await show(page, `${GAUGE}<i style="color: var(--spx-color-caution)"></i>`);
    const first = await page.evaluate(async () => {
      const { t } = window;
      await t.set(['spx-gauge', { value: 4.6 }]);
      return {
        words: t.part('spx-gauge', '.number').textContent,
        said: t.part('spx-gauge', '[role=meter]').getAttribute('aria-valuetext'),
        color: getComputedStyle(t.part('spx-gauge', '.needle')).stroke,
        caution: getComputedStyle(t.$('i')).color,
        at: t.needle(),
      };
    });
    expect(first.words).toBe('4.60');
    expect(first.said).toContain('caution');
    expect(first.color).toBe(first.caution);
    expect(first.at).toBeCloseTo(angle(1), 1);
  });

  test('changed half way, it goes on from where it is with the speed it has', async ({ page }) => {
    await show(page, GAUGE);
    const { before, after, places } = await page.evaluate(async (glide) => {
      const { t } = window;
      await t.set(['spx-gauge', { value: 5 }]);
      const before = (await t.run(90, t.needle)).at(-1)!;
      await t.set(['spx-gauge', { value: 0.5 }]);
      return { before, after: t.needle(), places: await t.run(glide, t.needle) };
    }, GLIDE);
    expect(before).toBeGreaterThan(angle(1.5));
    expect(before).toBeLessThan(angle(4.9));
    expect(after).toBe(before);
    // It runs on a little before it turns, but never to where it was going, and never past where it goes now.
    expect(Math.max(...places)).toBeLessThan(angle(5));
    expect(Math.min(...places)).toBeGreaterThanOrEqual(angle(0.5) - NEAR);
    expect(places.at(-1)).toBeCloseTo(angle(0.5), 1);
  });

  test('sent to just ahead of where it is, it stops there and never swings past', async ({ page }) => {
    await show(page, GAUGE);
    const past = await page.evaluate(async (glide) => {
      const { t } = window;
      await t.set(['spx-gauge', { value: 6 }]);
      await t.run(60);
      const value = ((t.needle() + 140) / 280) * 6 + 0.05;
      await t.set(['spx-gauge', { value }]);
      return Math.max(...(await t.run(glide, t.needle))) - (-140 + (280 * value) / 6);
    }, GLIDE);
    expect(past).toBeLessThan(NEAR);
  });

  test('every other shape glides too, and lands', async ({ page }) => {
    // What is out of the window doesn't glide, and all of these have to be in it.
    await page.setViewportSize({ width: 1280, height: 1400 });
    await show(page, `<spx-globe view="map" inclination="0" node="0" longitude="0" style="position: absolute; top: 0; right: 0; width: 200px; height: 200px"></spx-globe>
      <spx-level label="Fuel" value="90"></spx-level><spx-signal label="GND"><spx-pass label="GND" seconds="300" left="0.9"></spx-pass></spx-signal>
      <spx-phase label="Coast" progress="0.1"></spx-phase><spx-attitude-ball></spx-attitude-ball><spx-docking-ring></spx-docking-ring><spx-tape label="Velocity" value="1000"></spx-tape><spx-forward-view style="--spx-u: 0.4px"></spx-forward-view>`);
    const all = await page.evaluate(async (glide) => {
      const { t } = window;
      const cases: Array<[string, object, () => number, number]> = [
        ['spx-level', { value: 20 }, () => t.number(t.part('spx-level', '.fill').style.transform), -80],
        ['spx-pass', { left: 0.2 }, () => t.number(t.part('spx-pass', '.left').style.transform), 0.2],
        ['spx-phase', { progress: 0.8 }, () => t.number(t.part('spx-phase', '.fill').style.transform), 0.8],
        ['spx-attitude-ball', { yawError: 20 }, () => t.number(t.part('spx-attitude-ball', '.mark').getAttribute('transform')), 38.94],
        ['spx-docking-ring', { hooks: 12 }, () => t.$('spx-docking-ring').shadowRoot!.querySelectorAll('.hook.on').length, 12],
        ['spx-forward-view', { roll: -30 }, () => t.number(t.part('spx-forward-view', '.still g').getAttribute('transform')), 30],
        ['spx-globe', { along: 60 }, () => t.number(t.part('spx-globe', '.craft').getAttribute('transform')), 702.2],
        // How far the first figure of the scale stands from the number. The scale runs, and the number is the new one at once.
        ['spx-tape', { value: 1040 }, () => t.number(t.part('spx-tape', '.scale span:nth-of-type(2)').style.transform.replace(/.*calc\(/, '')), 24],
      ];
      const done = [];
      for (const [tag, values, read, end] of cases) {
        const from = read();
        await t.set([tag, values]);
        done.push({ tag, from, end, places: await t.run(glide, read) });
      }
      return done;
    }, GLIDE);
    for (const { tag, from, end, places } of all) {
      const [low, high] = [Math.min(from, end), Math.max(from, end)];
      expect(places.at(-1), tag).toBeCloseTo(end, 1);
      expect(new Set(places.filter((at) => at > low && at < high)).size, tag).toBeGreaterThan(4);
      for (const at of places) {
        expect(at, tag).toBeGreaterThanOrEqual(low - 0.011);
        expect(at, tag).toBeLessThanOrEqual(high + 0.011);
      }
    }
  });

  test('a heading takes the short way, over 180', async ({ page }) => {
    await show(page, '<spx-forward-view roll="170" style="--spx-u: 0.4px"></spx-forward-view>');
    const places = await page.evaluate(async (glide) => {
      const { t } = window;
      await t.set(['spx-forward-view', { roll: -170 }]);
      return t.run(glide, () => t.number(t.part('spx-forward-view', '.still g').getAttribute('transform')));
    }, GLIDE);
    expect(places.at(-1)).toBe(170);
    for (const at of places) expect(Math.abs(at)).toBeGreaterThanOrEqual(170);
  });

  test('the first drawing stands still', async ({ page }) => {
    await show(page, '');
    const places = await page.evaluate(async () => {
      document.querySelector('#stage')!.innerHTML = '<spx-gauge label="CO2" value="4" max="6"></spx-gauge>';
      return window.t.run(300, window.t.needle);
    });
    expect(new Set(places).size).toBe(1);
    expect(places[0]).toBeCloseTo(angle(4), 1);
  });

  for (const [why, html] of [
    ['nobody sees it', `<div style="height: 3000px"></div>${GAUGE}`],
    ['the page says a glide takes no time', `<div style="--spx-motion-glide: 0ms">${GAUGE}</div>`],
  ] as const) {
    test(`${why}, so it is there at once`, async ({ page }) => {
      await show(page, html);
      await page.evaluate(() => window.t.set(['spx-gauge', { value: 5 }]));
      expect(await page.evaluate(() => window.t.needle())).toBeCloseTo(angle(5), 1);
    });
  }
});

test.describe('telemetry', () => {
  test('32 values a second are drawn as they come, one drawing each, and ask for no frame of their own', async ({ page }) => {
    await show(page, GAUGE);
    const { behind, late, asked, drawings, rest } = await page.evaluate(async (glide) => {
      const { t } = window;
      const gauge = t.$('spx-gauge');
      let drawings = 0;
      new MutationObserver(() => drawings++).observe(t.part('spx-gauge', '.needle'), { attributes: true, attributeFilter: ['d'] });
      const gap = 1000 / 32;
      const sent = [1];
      const at = (value: number) => -140 + (280 * value) / 6;
      let behind = 0;
      const late: number[] = [];
      let before = 0;
      for (let i = 0; i < 64; i++) {
        // It starts with a jump, and then it wavers.
        sent.push(3.5 + 1.5 * Math.sin(i / 10));
        if (i === 20) {
          before = t.asked();
          drawings = 0;
        }
        gauge.value = sent.at(-1);
        await gauge.updateComplete;
        // What was sent within the last glide holds what is drawn between its lowest and its highest.
        const last = sent.slice(-Math.ceil(glide / gap) - 1).map(at);
        const now = t.needle();
        behind = Math.max(behind, now - Math.max(...last), Math.min(...last) - now);
        late.push(Math.abs(now - last.at(-1)!));
        await t.run(gap);
      }
      const asked = t.asked() - before;
      const all = drawings;
      await t.run(glide * 2);
      return { behind, late: Math.max(...late.slice(20)), asked, drawings: all, rest: Math.abs(t.needle() - at(sent.at(-1)!)) };
    }, GLIDE);
    expect(behind).toBeLessThan(NEAR);
    expect(late, 'degrees behind the newest value once it is a stream').toBeLessThan(1);
    expect(asked).toBe(0);
    expect(drawings).toBeLessThanOrEqual(44);
    expect(rest).toBeLessThan(NEAR);
  });

  test('at rest no frame is asked for, and three on their way share each one', async ({ page }) => {
    await show(page, `${GAUGE}<spx-level label="Fuel" value="90"></spx-level><spx-attitude-ball></spx-attitude-ball>`);
    const asked = await page.evaluate(async (glide) => {
      const { t } = window;
      await t.run(300);
      const first = t.asked();
      await t.set(['spx-gauge', { value: 3 }], ['spx-level', { value: 30 }], ['spx-attitude-ball', { pitch: 30 }]);
      const frames = (await t.run(glide + 100)).length;
      const moved = t.asked() - first;
      await t.run(300);
      return { first, moved, frames, after: t.asked() - first - moved };
    }, GLIDE);
    expect(asked.first).toBe(0);
    expect(asked.moved).toBeGreaterThan(20);
    expect(asked.moved).toBeLessThanOrEqual(asked.frames);
    expect(asked.after).toBe(0);
  });
});

test.describe('a screen that comes on', () => {
  const screen = (enter: string) => `<spx-display label="Vehicle" ${enter} style="width: 900px"><div>${GAUGE.replace('<spx-gauge', '<spx-gauge id="a"')}</div><div>${GAUGE.replace('<spx-gauge', '<spx-gauge id="b"')}</div></spx-display>`;
  const recorded = (page: Page, html: string) =>
    page.evaluate(async (markup) => {
      const { t } = window;
      document.querySelector('#stage')!.innerHTML = markup;
      await t.set();
      const words = t.part('#a', '.number').textContent;
      const b: number[] = [];
      const a = await t.run(600, () => {
        b.push(t.needle('#b'));
        return t.needle('#a');
      });
      return { words, a, b };
    }, html);

  test('with enter the needles sweep up from empty, one group after another, within 600 ms', async ({ page }) => {
    await show(page, '');
    const { words, a, b } = await recorded(page, screen('enter'));
    expect(words).toBe('1.00');
    expect(a[0]).toBeLessThan(angle(0.1));
    expect(a.at(-1)).toBeCloseTo(angle(1), 1);
    expect(b.at(-1)).toBeCloseTo(angle(1), 1);
    const middle = a.findIndex((at) => at > angle(0.5));
    expect(b[middle]).toBeLessThan(a[middle]!);
  });
  test('without it they stand', async ({ page }) => {
    await show(page, '');
    expect(new Set((await recorded(page, screen(''))).a).size).toBe(1);
  });
  test('set later, it does the same', async ({ page }) => {
    await show(page, screen(''));
    const places = await page.evaluate(async () => {
      await window.t.set(['spx-display', { enter: true }]);
      return window.t.run(600, () => window.t.needle('#a'));
    });
    expect(places[0]).toBeLessThan(angle(0.1));
    expect(places.at(-1)).toBeCloseTo(angle(1), 1);
  });
});

test.describe('what comes and goes', () => {
  /** Does something to an element, and looks at it at once, half way and at the end. */
  const watch = (page: Page, selector: string, act: string) =>
    page.evaluate(
      async ([selector, act]) => {
        const { t } = window;
        new Function('t', 'element', act!)(t, t.$(selector!));
        const element = t.$(selector!);
        await element.updateComplete;
        const look = () => (getComputedStyle(element).display === 'none' ? -1 : Number(getComputedStyle(element).opacity));
        look();
        const { all, put, end } = t.hold(element);
        const took = [...new Set(all.map((one) => Number(one.effect!.getTiming().duration)))];
        put(0);
        const first = look();
        put(60);
        const middle = look();
        end();
        return { took, first, middle, last: look() };
      },
      [selector, act],
    );
  const comes = (seen: Awaited<ReturnType<typeof watch>>, ms: number) => {
    expect(seen.took).toEqual([ms]);
    expect(seen.first).toBe(0);
    expect(seen.middle).toBeGreaterThan(0);
    expect(seen.middle).toBeLessThan(1);
    expect(seen.last).toBe(1);
  };
  const goes = (seen: Awaited<ReturnType<typeof watch>>, browser: string) => {
    expect(seen.last).toBe(-1);
    // Firefox can't hold on to `display` yet, so there it is gone at once.
    if (browser === 'firefox') return expect(seen.middle).toBe(-1);
    expect(seen.took).toEqual([140]);
    expect(seen.middle).toBeGreaterThan(0);
    expect(seen.middle).toBeLessThan(1);
  };

  test('an alert comes in over 220 ms and leaves in 140', async ({ page, browserName }) => {
    await show(page, '<div id="list"></div>');
    comes(await watch(page, 'spx-alert', "t.$('#list').innerHTML = '<spx-alert>Loop A flow low</spx-alert>'"), 220);
    goes(await watch(page, 'spx-alert', 'element.hidden = true'), browserName);
    comes(await watch(page, 'spx-alert', 'element.hidden = false'), 220);
  });
  test('a tray opens in 260 ms and closes in 140', async ({ page, browserName }) => {
    await show(page, '<spx-tray heading="Seat 2 audio" hidden><spx-stepper label="Alerts" value="50"></spx-stepper></spx-tray>');
    comes(await watch(page, 'spx-tray', 'element.hidden = false'), 260);
    goes(await watch(page, 'spx-tray', 'element.hidden = true'), browserName);
  });
  test('one that was on the page before its code is laid out at once when the code arrives', async ({ page }) => {
    let send = () => {};
    const held = new Promise<void>((done) => (send = done));
    await page.route('**/dist/spacex.js', async (route) => {
      await held;
      await route.continue();
    });
    await page.goto('/tests/e2e/blank.html', { waitUntil: 'commit' });
    await page.waitForSelector('#stage', { state: 'attached' });
    const laid = page.evaluate(async () => {
      document.querySelector('#stage')!.innerHTML = '<spx-alert>Loop A flow low</spx-alert><spx-tray heading="Audio"></spx-tray><spx-dialog heading="Closed">Words</spx-dialog><spx-dialog heading="Open" open>Words</spx-dialog>';
      const all = [...document.querySelectorAll<Any>('#stage > *')];
      const before = all.map((element) => getComputedStyle(element).display);
      await customElements.whenDefined('spx-timeline');
      await Promise.all(all.map((element) => element.updateComplete));
      return { before, after: all.map((element) => getComputedStyle(element).display) };
    });
    send();
    expect(await laid).toEqual({ before: ['inline', 'inline', 'inline', 'inline'], after: ['block', 'grid', 'none', 'grid'] });
  });
  test('a page that turns to another screen shows its tray and its alert standing', async ({ page }) => {
    await show(page, '<div id="screen" style="display: none"><spx-alert hidden>Loop A flow low</spx-alert><spx-tray heading="Audio" hidden></spx-tray></div>');
    const moving = await page.evaluate(async () => {
      const { t } = window;
      for (const tag of ['spx-alert', 'spx-tray']) t.$(tag).hidden = false;
      await t.run(150);
      t.$('#screen').style.display = 'block';
      return ['spx-alert', 'spx-tray'].map((tag) => getComputedStyle(t.$(tag)).opacity + t.$(tag).getAnimations().length);
    });
    expect(moving).toEqual(['10', '10']);
  });
  test('a dialog grows out of what opened it in 260 ms, closes in 140, and the screen answers at once', async ({ page, browserName }) => {
    await show(page, '<div style="position: relative; height: 500px"><spx-button id="go">Open</spx-button><spx-dialog heading="Leak check"><spx-button slot="actions">Close</spx-button></spx-dialog></div>');
    await page.getByRole('button', { name: 'Open' }).focus();
    comes(await watch(page, 'spx-dialog', 'element.open = true'), 260);
    const { out, size } = await page.evaluate(() => {
      const { t } = window;
      const box = t.part('spx-dialog', '.box');
      const { all, put, end } = t.hold(box);
      put(0);
      const size = new DOMMatrix(getComputedStyle(box).transform).a;
      end();
      for (const one of all) one.cancel();
      const [x = 0, y = 0] = getComputedStyle(box).transformOrigin.split(' ').map(parseFloat);
      const [own, from] = [box.getBoundingClientRect(), t.$('#go').getBoundingClientRect()];
      return { out: Math.hypot(own.x + x - from.x - from.width / 2, own.y + y - from.y - from.height / 2), size };
    });
    expect(size).toBeCloseTo(0.96, 2);
    expect(out).toBeLessThan(1);
    goes(await watch(page, 'spx-dialog', 'element.open = false'), browserName);
    await page.evaluate(() => window.t.set(['spx-dialog', { open: true }]));
    expect(await page.evaluate(() => window.t.set(['spx-dialog', { open: false }]).then(() => window.t.$('#go').inert))).toBe(false);
  });
});

test.describe('one marker', () => {
  const sets: Array<[string, string, string]> = [
    ['tabs', 'spx-bar', '<spx-bar value="a"><spx-tab value="a" label="A"></spx-tab><spx-tab value="b" label="B"></spx-tab><spx-tab value="c" label="C"></spx-tab></spx-bar>'],
    ['a dock', 'spx-dock', '<spx-dock value="a"><spx-dock-item value="a" label="A"></spx-dock-item><spx-dock-item value="b" label="B"></spx-dock-item><spx-dock-item value="c" label="C"></spx-dock-item></spx-dock>'],
    ['options', 'spx-options', '<spx-options label="Light" value="a"><spx-option value="a">High</spx-option><spx-option value="b">Medium</spx-option><spx-option value="c">Low</spx-option></spx-options>'],
    ['a timeline', 'spx-timeline', '<spx-timeline value="a"><spx-phase value="a" label="A"></spx-phase><spx-phase value="b" label="B"></spx-phase><spx-phase value="c" label="C"></spx-phase></spx-timeline>'],
  ];
  for (const [name, tag, html] of sets) {
    test(`${name}: it slides to the next in 180 ms, and picked again on the way it goes on from there`, async ({ page }) => {
      await show(page, html);
      const seen = await page.evaluate(async (tag) => {
        const { t } = window;
        const marker = () => t.$(tag).querySelector('[selected]')!.shadowRoot!.querySelector('.marker')!;
        const place = () => {
          const box = marker().getBoundingClientRect();
          return box.x + box.y + (box.width + box.height) / 2;
        };
        const pick = async (value: string) => {
          await t.set([tag, { value }]);
          // The slide starts once the picked one has drawn itself.
          for (let i = 0; i < 5; i++) await Promise.resolve();
          return t.hold(marker());
        };
        const a = place();
        const first = await pick('c');
        const took = first.all.map((one) => Number(one.effect!.getTiming().duration));
        first.put(0);
        const start = place();
        first.put(40);
        const middle = place();
        const second = await pick('b');
        second.put(0);
        const caught = place();
        second.end();
        const b = place();
        (await pick('c')).end();
        return { a, b, c: place(), took, start, middle, caught };
      }, tag);
      expect(seen.took).toEqual([180]);
      // WebKit puts a scaled box on whole px.
      expect(Math.abs(seen.start - seen.a)).toBeLessThan(1.5);
      expect(seen.middle).toBeGreaterThan(seen.a + 3);
      expect(seen.middle).toBeLessThan(seen.c - 3);
      expect(Math.abs(seen.caught - seen.middle)).toBeLessThan(1.5);
      expect(seen.b).toBeGreaterThan(seen.a);
      expect(seen.b).toBeLessThan(seen.c);
    });
  }
});

test.describe('a press', () => {
  for (const [tag, html] of [['spx-key', '<spx-key label="Main"></spx-key>'], ['spx-button', '<spx-button>Reset</spx-button>'], ['spx-stepper', '<spx-stepper label="Main" value="50"></spx-stepper>']] as const) {
    test(`${tag} is down within 100 ms and takes longer to come up`, async ({ page }) => {
      await show(page, html);
      const button = page.locator(tag).getByRole('button').first();
      /** How long a change of its place takes from here. */
      const travel = () =>
        button.evaluate((element) => {
          const { transitionProperty, transitionDuration } = getComputedStyle(element);
          return transitionDuration.split(', ')[transitionProperty.split(', ').indexOf('transform')];
        });
      const box = (await button.boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await expect.poll(travel).toBe('0.08s');
      await page.mouse.up();
      await expect.poll(travel).toBe('0.18s');
    });
  }

  test('an armed command fills its edge once, in the time it waits, and keeps its size', async ({ page }) => {
    await show(page, '<spx-button kind="command">Burn</spx-button>');
    const seen = await page.evaluate(async () => {
      const { t } = window;
      const width = () => t.$('spx-button').getBoundingClientRect().width;
      const before = width();
      await t.set(['spx-button', { armed: true }]);
      const { all, put } = t.hold(t.part('spx-button', '.waits rect'));
      const { duration, iterations } = all[0]!.effect!.getTiming();
      put(15_000);
      const half = parseFloat(getComputedStyle(t.part('spx-button', '.waits rect')).strokeDashoffset);
      const grew = width() - before;
      await t.set(['spx-button', { armed: false }]);
      return { duration, iterations, half, grew, left: t.$('spx-button').shadowRoot!.querySelectorAll('.waits').length };
    });
    expect(seen).toEqual({ duration: 30_000, iterations: 1, half: 0.5, grew: 0, left: 0 });
  });
});

test.describe('with less motion', () => {
  test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }));

  test('a value, an entrance and a picked place are there at once', async ({ page }) => {
    await show(page, `<spx-display label="A" enter style="width: 900px">${GAUGE}</spx-display><spx-bar value="a"><spx-tab value="a" label="A"></spx-tab><spx-tab value="b" label="B"></spx-tab></spx-bar>`);
    expect(await page.evaluate(() => window.t.needle())).toBeCloseTo(angle(1), 1);
    const { at, asked, sliding } = await page.evaluate(async () => {
      const { t } = window;
      await t.set(['spx-gauge', { value: 5 }], ['spx-bar', { value: 'b' }]);
      await t.run(100);
      return { at: t.needle(), asked: t.asked(), sliding: document.getAnimations().length };
    });
    expect(at).toBeCloseTo(angle(5), 1);
    expect([asked, sliding]).toEqual([0, 0]);
  });
  test('an alert, a tray, a dialog and an armed command change without moving', async ({ page }) => {
    await show(page, '<spx-alert hidden>Loop A flow low</spx-alert><spx-tray heading="Audio" hidden></spx-tray><div style="position: relative; height: 300px"><spx-dialog heading="Done"></spx-dialog></div><spx-button kind="command">Burn</spx-button>');
    const { shown, away, edge } = await page.evaluate(async () => {
      const { t } = window;
      const set = async (on: boolean) => {
        await t.set(['spx-alert', { hidden: !on }], ['spx-tray', { hidden: !on }], ['spx-dialog', { open: on }]);
        return ['spx-alert', 'spx-tray', 'spx-dialog'].map((tag) => (getComputedStyle(t.$(tag)).display === 'none' ? 'none' : getComputedStyle(t.$(tag)).opacity));
      };
      const shown = await set(true);
      const away = await set(false);
      await t.set(['spx-button', { armed: true }]);
      const line = getComputedStyle(t.part('spx-button', '.waits rect'));
      return { shown, away, edge: [parseFloat(line.strokeDashoffset), line.animationName] };
    });
    expect(shown).toEqual(['1', '1', '1']);
    expect(away).toEqual(['none', 'none', 'none']);
    expect(edge).toEqual([1, 'none']);
  });
});
