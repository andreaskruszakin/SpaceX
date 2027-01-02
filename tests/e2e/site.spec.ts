import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import type { Page } from '@playwright/test';
import { pages as counted } from '../../site/words.mjs';
import { expect, open, problems, test } from './helpers.ts';

const out = new URL('../../site/out/', import.meta.url);
const all = (readdirSync(out, { recursive: true }) as string[]).filter((file) => file.endsWith('.html')).sort();
const screens = all.filter((file) => file.startsWith('examples/'));
const pages = all.filter((file) => !file.startsWith('examples/'));
/** One page of each kind. Chromium reads all of them, and the other two browsers read these. */
const KINDS = ['index', '404', 'components/introduction/index', 'components/button/index', 'components/dialog/index', 'vehicles/introduction/index', 'vehicles/starship/index', 'patterns/command/index', 'patterns/space/index', 'templates/introduction/index', 'templates/orbit/index', 'templates/cockpit/index', 'tokens/introduction/index', 'tokens/color/index', 'tokens/motion/index', 'evidence/closeness/index', 'developing/introduction/index', 'news/changelog/index', 'help/questions/index'].map((file) => `${file}.html`);

/** The home page, scrolled to its cockpit, which loads when somebody gets near. */
const openCockpit = async (page: Page) => {
  await open(page, '/');
  await page.locator('.flight').scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector('.flight[data-ready]') && !document.querySelector('.flight :not(:defined)'));
};
/** Goes to a place in it with its own button, and waits for the camera. */
const goTo = async (page: Page, place: string) => {
  await page.locator('spx-cockpit').getByRole('button', { name: `Go to the ${place}` }).click();
  await arrive(page);
};
/** Waits until the camera stands still, which takes seconds on a machine without a graphics card. */
const arrive = async (page: Page) => {
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await expect(page.locator('spx-cockpit')).not.toHaveAttribute('moving', '', { timeout: 15_000 });
};

test('every kind of page is still there', () => expect(KINDS.filter((file) => !pages.includes(file))).toEqual([]));

for (const file of pages) {
  test(`${file}: loads, fits a phone and a desk, and passes axe`, async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium' && !KINDS.includes(file), 'one page of each kind is enough here');
    // Nothing is caught halfway through a fade.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, `/${file.replace(/index\.html$/, '')}`);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), `${width} px wide`).toBeLessThanOrEqual(width);
      // Letters differ by a pixel or two between browsers, so the one that measured the heights is the one that checks them.
      if (browserName !== 'chromium') continue;
      const moved = () =>
        page.evaluate((side) => {
          return [...document.querySelectorAll<HTMLElement>('[data-stage]')].map((stage) => [stage.getBoundingClientRect().height, parseFloat(getComputedStyle(stage).getPropertyValue(side))] as const).filter(([now, held]) => !(Math.abs(now - held) <= 8));
        }, width === 390 ? '--tall' : '--tall-desk');
      await expect.poll(moved, 'the room held for an example is not its height. Run node site/heights.mjs').toEqual([]);
      // A bar on its own is 1920 px of screen, and a row of seats is half of one. They stop shrinking while they can still be read, and the rest is a scroll away.
      const wide = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.stage')].filter((stage) => !stage.querySelector(':scope > :is(spx-bar, spx-seats)') && stage.scrollWidth > stage.clientWidth).map((stage) => `${stage.scrollWidth} px in ${stage.clientWidth}: ${stage.innerHTML.trim().slice(0, 80)}`));
      expect(wide, `an example is wider than its box at ${width} px`).toEqual([]);
    }
    if (browserName === 'chromium') {
      const broken = await page.evaluate(() => Promise.all([...document.images].map((image) => ((image.loading = 'eager'), image.decode().then(() => '', () => image.currentSrc)))));
      expect(broken.filter(Boolean), 'pictures that can\'t be drawn').toEqual([]);
    }
    expect(await page.evaluate(() => document.body.innerText), 'a value that was never filled in').not.toMatch(/\b(undefined|NaN|\[object Object\])/);
    // The examples marked wrong are wrong on purpose. A page of examples repeats names and starts headings anywhere.
    await page.evaluate(() => document.querySelectorAll('.wrong .stage').forEach((stage) => stage.remove()));
    expect(await problems(page, 'html', ['landmark-unique', 'heading-order'])).toEqual([]);
  });
}

for (const path of ['components/cockpit', 'components/alert', 'templates/cockpit', 'templates/docking', 'templates/mechanisms', 'templates/vehicle']) {
  test(`${path}: nothing moves on a phone when the scripts arrive`, async ({ page, browser, baseURL }) => {
    const under = (one: typeof page) => one.locator('.config > .play-bar, .acts').first().evaluate((node) => node.getBoundingClientRect().top + scrollY);
    const viewport = { width: 390, height: 844 };
    // A window of its own, because WebKit keeps an empty script and mixes it with the real ones.
    const before = await browser.newContext({ viewport, baseURL });
    await before.route(/\.js(\?|$)/, (route) => route.fulfill({ contentType: 'text/javascript', body: '' }));
    const bare = await before.newPage();
    await bare.goto(`/${path}/`);
    // On a slow line the code is there before the settings, which stand after it in the page.
    await bare.evaluate(() => document.querySelector('.panel')?.remove());
    const held = await under(bare);
    await before.close();
    await page.setViewportSize(viewport);
    await open(page, `/${path}/`);
    await expect.poll(async () => Math.abs((await under(page)) - held), `it stood at ${held}`).toBeLessThanOrEqual(8);
  });
}

test('every table and every list with names and values is strips on the tinted ground', async ({ page }) => {
  const bare = pages.flatMap((file) => {
    // A screen of the spacecraft, the reading test and the picture of DESIGN.md have lists of their own.
    const html = readFileSync(new URL(file, out), 'utf8').replace(/<spx-display\b[\s\S]*?<\/spx-display>|<figure class="shake\b[\s\S]*?<\/figure>|<template shadowrootmode[\s\S]*?<\/template>/g, '');
    const lists = [...html.matchAll(/<(?:dl|ul)\b[^>]*>/g)].map(([tag]) => tag).filter((tag) => /^<dl|class="(?:tree|key)\b/.test(tag) && !/\bstrips\b|\bfigures\b/.test(tag));
    const tables = [...html.matchAll(/(.{0,160})<table\b/gs)].filter(([, before]) => !/<div class="table\b[^>]*>\s*(?:<[^>]+>\s*)*$/.test(before!)).map(([, before]) => `table after ${before!.slice(-60)}`);
    return [...lists, ...tables].map((one) => `${file}: ${one}`);
  });
  expect(bare).toEqual([]);
  // One of each kind, as it is drawn: the table of a component, its tree, its links, the table in the changelog, the key of the tokens and the measures on the home page.
  for (const [path, ground, strip] of [['/components/button/', '.table', '.table tbody td'], ['/components/button/', '.tree', '.tree > .leaf'], ['/components/button/', '.links', '.links > div'], ['/news/changelog/', 'li .table', 'li .table tbody td'], ['/tokens/introduction/', '.key', '.key > li']] as const) {
    await open(page, path);
    const [under, on, wanted] = await page.evaluate((names) => {
      const color = (name: string) => getComputedStyle(document.querySelector(name)!).backgroundColor;
      const probe = document.body.appendChild(document.createElement('i'));
      const [panel, paper] = ['--panel', '--paper'].map((name) => ((probe.style.background = `var(${name})`), getComputedStyle(probe).backgroundColor));
      return [color(names[0]!), color(names[1]!), [panel, paper]] as const;
    }, [ground, strip]);
    expect([under, on], `${strip} on ${path}`).toEqual(wanted);
  }
});

test('the settings and the code of an example stand on a ground of their own', async ({ page }) => {
  await open(page, '/components/alert/');
  const [block, card, paper] = await page.evaluate(() => ['.play.config', '.table', 'body'].map((one) => getComputedStyle(document.querySelector(one)!).backgroundColor));
  expect(block).toBe(card);
  expect(block).not.toBe(paper);
});

test('the picture that leads the templates comes first, in the size a phone shows', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, '/templates/introduction/');
  const lead = page.locator('.screens img').first();
  await expect(lead).toHaveJSProperty('complete', true);
  expect(await lead.evaluate((image: HTMLImageElement) => [image.currentSrc.split('/').at(-1), image.fetchPriority, image.loading === 'lazy'])).toEqual(['crew-dragon-cockpit-display-phone.webp', 'high', false]);
  // All of the first screen shares 50 KB a second on a bad line.
  expect((await (await page.request.get('/photos/crew-dragon-cockpit-display-phone.webp')).body()).length).toBeLessThan(30 * 1024);
});

test('the page of a screen shows the screen', async ({ page }) => {
  for (const file of pages.filter((one) => one.startsWith('templates/') && !one.includes('introduction'))) {
    await open(page, `/${file.replace(/index\.html$/, '')}`);
    const shown = await page.locator('.show :is(spx-cockpit, spx-display)').first().boundingBox();
    expect(shown!.height, file).toBeGreaterThan(150);
  }
});

for (const file of screens) {
  test(`${file}: a whole screen draws, fits its window and passes axe`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`/${file}`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => !document.querySelector(':not(:defined)'));
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([1280, 720]);
    expect(await problems(page, 'html')).toEqual([]);
    await page.evaluate(() => document.body.classList.add('spx-white'));
    expect(await problems(page, 'html'), 'in the white mode').toEqual([]);
  });
}

test('what a sample of code looks up is on the page it is on', () => {
  const lost = pages.flatMap((file) => {
    const html = readFileSync(new URL(file, out), 'utf8').replace(/<[^>]*>/g, (tag) => (/ id=/.test(tag) ? tag : ''));
    const asked = [...html.matchAll(/querySelector\((?:'|&#39;)#([\w-]+)/g)].map((match) => match[1]!);
    return asked.filter((id) => !new RegExp(`id=(?:"|&quot;)${id}(?:"|&quot;)`).test(html)).map((id) => `${file}: #${id}`);
  });
  expect(lost).toEqual([]);
});

test('the page thumbnails are the real components', async ({ page }) => {
  for (const path of ['/components/introduction/', '/templates/introduction/']) {
    await open(page, path);
    await expect(page.locator('.faces > li').first()).toBeVisible();
    const empty = () => page.locator('.faces > li').evaluateAll((cards) => cards.filter((card) => ![...card.querySelectorAll('.face [class], .face > div > *, .face spx-display, .face > img')].some((node) => node.getBoundingClientRect().height > 5)).map((card) => card.textContent));
    await expect.poll(empty, path).toEqual([]);
    // A box that asks for all of a card that asks it how wide it is comes out 0 px wide, and the card is black.
    const thin = () => page.locator('.faces > li').evaluateAll((cards) => cards.filter((card) => [...card.querySelectorAll('.face.small > div, .face.small > div > *, .face.small > div > div > *')].some((node) => node.checkVisibility() && node.getBoundingClientRect().width < 5)).map((card) => card.textContent));
    await expect.poll(thin, path).toEqual([]);
  }
});

test('the copy button puts the install line on the clipboard', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'the clipboard can only be read back here');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/developing/introduction/');
  await page.locator('[data-copy]').first().click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('npm install');
});

/** The home page's cockpit, played the way a person would. */
test('a command on a display of the cockpit takes the camera to the keys that answer it, and back', async ({ page }) => {
  test.slow();
  await page.setViewportSize({ width: 1440, height: 900 });
  await openCockpit(page);
  const cockpit = page.locator('spx-cockpit');
  const left = cockpit.locator('> spx-display[slot=left]');
  const pointing = () => left.locator('spx-bar [slot=state]').first().evaluate((node) => (node as unknown as { value: string }).value);
  expect(await pointing()).toBe('Deorbit Burn Slew');
  await goTo(page, 'left display');
  await left.locator('spx-button[kind=command]').first().click();
  await expect(cockpit).toHaveAttribute('look', 'keys-left');
  expect(await pointing(), 'nothing is sent by arming').toBe('Deorbit Burn Slew');
  await arrive(page);
  await cockpit.locator('spx-key[action=execute]').first().click();
  // A display out of sight isn't written to, so its answer shows once the camera is back on it.
  await expect(cockpit, 'back to the display').toHaveAttribute('look', 'left', { timeout: 15_000 });
  await arrive(page);
  await expect.poll(pointing, { timeout: 15_000 }).toBe('Far Field Pointing');
});

test('a phase of the flight puts its screens on the three displays', async ({ page }) => {
  await openCockpit(page);
  const labels = () => page.locator('spx-cockpit > spx-display').evaluateAll((all) => all.map((one) => (one as unknown as { label: string }).label));
  const phase = (name: string) => page.locator('.flight .pick').getByRole('button', { name }).click();
  expect(await labels()).toEqual(['Forward view', 'Audio settings', 'Orbit']);
  await phase('Docking');
  expect(await labels()).toEqual(['Mechanisms', 'Docking', 'Vehicle']);
  await phase('Launch');
  expect(await labels()).toEqual(['Ascent', 'Audio settings', 'Procedure']);
  await phase('In orbit');
  expect(await labels()).toEqual(['Forward view', 'Audio settings', 'Orbit']);
});

// Axe over three displays and a row of keys, in five places. A window each, because one after the other takes a slow machine too long.
for (const width of [1920, 1440, 1024]) {
  test(`nothing in the cockpit is too small to press at ${width} px`, async ({ page }) => {
    test.slow();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width, height: 900 });
    await openCockpit(page);
    for (const place of ['left display', 'center display', 'right display', "commander's keys", 'middle keys']) {
      await goTo(page, place);
      expect(await problems(page, '.flight', [], ['target-size']), place).toEqual([]);
      await goTo(page, 'whole cabin');
    }
  });
}

test('the cockpit comes after all when its screens did not arrive the first time', async ({ page }) => {
  let asked = 0;
  // The first answer is what a hotel's Wi-Fi sends until somebody has signed in.
  await page.route('**/assets/screens-*.json', (route) => (asked++ ? route.fallback() : route.fulfill({ contentType: 'text/html', body: '<h1>Sign in</h1>' })));
  await openCockpit(page);
  await expect(page.locator('[data-cabin] spx-dock').first()).toBeVisible();
  expect(asked).toBeGreaterThan(1);
});

test('one link skips the cockpit', async ({ page }) => {
  await openCockpit(page);
  await page.getByRole('link', { name: 'Skip the cockpit' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#leak$/);
});

test('the drawing on the home page shows all of its measures, on a low window too', async ({ page }) => {
  for (const [width, height] of [[1280, 720], [1366, 650], [1024, 700], [1440, 500], [1920, 1080]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      const { top, height } = document.querySelector('.draft')!.getBoundingClientRect();
      scrollTo(0, scrollY + top + (height - innerHeight) * 0.6);
    });
    // Where it stands still, it hides what doesn't fit. Where it doesn't, the page scrolls to the rest.
    const hidden = () =>
      page.evaluate(() => {
        const box = document.querySelector('.draft > div')!;
        const { top, bottom } = box.getBoundingClientRect();
        if (getComputedStyle(box).position !== 'sticky') return [];
        return [...box.querySelectorAll('h2, .sheet')].filter((part) => part.getBoundingClientRect().top < top || part.getBoundingClientRect().bottom > bottom).map((part) => part.textContent!.trim().slice(0, 30));
      });
    await expect.poll(hidden, `${width} by ${height}`).toEqual([]);
  }
});

test('the home page shows, and says little: a section has a name and no paragraph under it', async ({ page }) => {
  await page.goto('/');
  const sections = await page.locator('main > section').evaluateAll((all) =>
    all.map((section) => {
      const said = section.cloneNode(true) as HTMLElement;
      // What a screen, a piece of code and a closed answer say isn't the page talking.
      said.querySelectorAll('.spx-dark, style, script, svg, .code, .hush, .skip, details > div').forEach((part) => part.remove());
      return { name: section.className, words: said.textContent!.split(/\s+/).filter((word) => /[\p{L}\d]/u.test(word)).length, paragraphs: [...said.querySelectorAll('p')].filter((p) => p.textContent!.split(/\s+/).length > 8).map((p) => p.textContent) };
    }),
  );
  expect(sections.length).toBeGreaterThan(8);
  for (const { name, words, paragraphs } of sections) {
    expect(words, `words in .${name}`).toBeLessThanOrEqual(32);
    expect(paragraphs, `in .${name}`).toEqual([]);
  }
  expect(sections.reduce((sum, { words }) => sum + words, 0)).toBeLessThan(190);
});

test('what lies on a wide card works, and the card still leads to its page', async ({ page }) => {
  await open(page, '/');
  const card = page.locator('.use .tile').first();
  await card.scrollIntoViewIfNeeded();
  const value = () => card.locator('spx-gauge').evaluate((node) => (node as unknown as { value?: number }).value);
  // The elements below the first screen arrive with the first sign of a visitor.
  await expect.poll(value).toBe(14.7);
  await card.getByRole('button', { name: 'Raise Pressure' }).click();
  await expect.poll(value).toBeGreaterThan(14.7);
  expect(new URL(page.url()).pathname).toBe('/');
  await page.locator('.frameworks').getByRole('link', { name: 'Vue' }).click();
  await expect(page).toHaveURL(/\/developing\/vue\/$/);
  // Back before the page is there goes one step too far: https://github.com/andreaskruszakin/Bonker/issues/99
  await page.waitForSelector('html[data-drawn]');
  await page.goBack();
  await page.waitForSelector('html[data-drawn]');
  await page.locator('.use .tile > a', { hasText: 'Gauge' }).click();
  await expect(page).toHaveURL(/\/components\/gauge\/$/);
});

test('a page says no more than its place allows', () => {
  const wrong = counted().filter(({ over, long }) => over || long.length);
  expect(wrong.map(({ page, words, most, long }) => `${page}: ${words} words of ${most}, ${long.map(({ text }) => text).join(' | ')}`)).toEqual([]);
});

test('a bar fits its box on a desk, and long code is cut and scrolls by keys', async ({ page }) => {
  await open(page, '/components/bar/');
  const cut = await page.locator('.stage').evaluateAll((all) => all.filter((stage) => stage.scrollWidth > stage.clientWidth + 1).map((stage) => stage.innerHTML.slice(0, 60)));
  expect(cut).toEqual([]);
  const code = page.locator('.play:not(.config) .code').first();
  expect(await code.evaluate((box) => [box.clientHeight <= 216, box.scrollHeight > box.clientHeight])).toEqual([true, true]);
  await code.focus();
  await page.keyboard.press('End');
  await expect.poll(() => code.evaluate((box) => box.scrollTop)).toBeGreaterThan(0);
});

test('a link to a folded part opens it', async ({ page }) => {
  await open(page, '/components/gauge/#where-it-comes-from');
  const fold = page.locator('details', { has: page.locator('#where-it-comes-from') });
  await expect(fold).toHaveAttribute('open', '');
  await open(page, '/components/gauge/');
  await expect(fold).not.toHaveAttribute('open', '');
  await page.locator('.toc').getByRole('link', { name: 'Accessibility' }).click();
  await expect(page.locator('details', { has: page.locator('#accessibility') })).toHaveAttribute('open', '');
});

test('a color is shown in the middle of its ground, and the sources fill one bar', async ({ page }) => {
  await open(page, '/tokens/color/');
  const off = await page.locator('.chip').evaluateAll((chips) => chips.filter((chip) => chip.childElementCount).map((chip) => {
    const [all, first, last] = [chip, chip.firstElementChild!, chip.lastElementChild!].map((part) => part.getBoundingClientRect());
    return Math.abs(first!.left + last!.right - all!.left - all!.right) / 2 + Math.abs(first!.top + first!.bottom - all!.top - all!.bottom) / 2 + (first!.width < 20 ? 100 : 0);
  }));
  expect(off.length).toBeGreaterThan(20);
  expect(Math.max(...off)).toBeLessThan(1.5);
  await open(page, '/tokens/');
  const [bar, table] = [await page.locator('.mix').boundingBox(), await page.locator('.key').boundingBox()];
  expect(bar!.width).toBeCloseTo(table!.width, 0);
});

test('a component shows what to take instead, and the screens it is on', async ({ page }) => {
  await open(page, '/components/gauge/');
  await expect(page.locator('.choice > li')).toHaveCount(4);
  await expect(page.locator('.choice .this')).toContainText('Gauge');
  await page.locator('.choice').getByRole('link', { name: /^Level/ }).click();
  await expect(page).toHaveURL(/\/components\/level\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-drawn', '');
  await page.locator('.shots').getByRole('link').first().click();
  await expect(page).toHaveURL(/\/templates\//);
});

test('a control is a solid fill: no line round it, no capitals, and it stands out from what it lies on', async ({ page }) => {
  for (const [path, before] of [['/', ''], ['/components/button/', ''], ['/templates/ascent/', ''], ['/patterns/space/', ''], ['/vehicles/dragon/', ''], ['/components/gauge/', 'search']] as const) {
    await open(page, path);
    if (before) await page.locator('[data-search]').click();
    const wrong = await page.evaluate(() => {
      const ground = (node: Element | null): string => {
        for (let at = node; at; at = at.parentElement) {
          const color = getComputedStyle(at).backgroundColor;
          if (!/, 0\)$/.test(color)) return color;
        }
        return 'rgb(255, 255, 255)';
      };
      return [...document.querySelectorAll('.tool, .button, .pick, .switch, .entry, .field')].filter((node) => node.getClientRects().length && !node.closest('spx-display, .flown, .last')).flatMap((node) => {
        const style = getComputedStyle(node);
        const name = `${node.className} ${node.textContent!.trim().slice(0, 20)}`;
        // A row of the settings is the field itself, so the one in it has no fill of its own.
        const bare = node.closest('.row') && node.matches('.entry, .field');
        return [
          style.borderTopWidth !== '0px' && `${name} has a line`,
          style.textTransform !== 'none' && `${name} is in capitals`,
          !bare && ground(node) === ground(node.parentElement) && `${name} can't be seen on its ground`,
        ].filter(Boolean);
      });
    });
    expect(wrong, path).toEqual([]);
  }
});

test('text twice as large leaves every page inside its window', async ({ page }) => {
  for (const path of ['/', '/components/button/', '/tokens/color/', '/developing/introduction/']) {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await open(page, path);
      await page.addStyleTag({ content: 'html { font-size: 200% }' });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth), `${path} at ${width} px`).toBeLessThanOrEqual(width);
    }
  }
});

test('the cockpit is there without a graphics card, with nothing behind its displays', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    const own = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return /webgl/.test(kind) ? null : (own as (...all: unknown[]) => unknown).call(this, kind, ...rest);
    } as typeof own;
  });
  await openCockpit(page);
  await expect(page.locator('.flight .cockpit')).toHaveCSS('opacity', '1');
  await goTo(page, 'center display');
  expect((await page.locator('spx-cockpit [slot="center"]').boundingBox())!.width).toBeGreaterThan(850);
});

test('a key under the displays puts one of them to sleep and wakes it', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openCockpit(page);
  await goTo(page, "pilot's keys");
  const asleep = () => page.evaluate(() => document.querySelectorAll('spx-cockpit > spx-display[asleep]').length);
  await page.locator('spx-cockpit .displays').getByRole('button', { name: /^Lift the cover/ }).click();
  const key = page.locator('spx-cockpit spx-key[label="Display 3"]');
  await key.click();
  await expect.poll(asleep).toBe(1);
  await key.click();
  await expect.poll(asleep).toBe(0);
});

test('every page says who made it', () => {
  const silent = pages.filter((file) => !/<footer[\s\S]*href="https:\/\/andreas\.vision">Andreas Kruszakin-Liboska<\/a>/.test(readFileSync(new URL(file, out), 'utf8')));
  expect(silent).toEqual([]);
});

test('the reading test shakes for four seconds, and not at all for someone who asks for less motion', async ({ page }) => {
  await open(page, '/patterns/space/');
  const button = page.locator('[data-shake]');
  const words = page.locator('.shaken');
  /** Where the words stood in each of thirty frames, and how far apart that was at most. */
  const travel = () =>
    words.evaluate(async (node) => {
      const tops: number[] = [];
      for (let i = 0; i < 30; i++) {
        await new Promise(requestAnimationFrame);
        tops.push(node.getBoundingClientRect().top + scrollY);
      }
      return Math.max(...tops) - Math.min(...tops);
    });
  expect(await travel()).toBe(0);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  // 1.2 mm each way is 9.07 px from end to end. Frames seldom fall on both ends.
  const far = await travel();
  expect(far).toBeGreaterThan(5);
  expect(far).toBeLessThan(9.2);
  await expect(button, 'it stops by itself').toHaveAttribute('aria-pressed', 'false', { timeout: 8000 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(await travel()).toBe(0);
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
});

test('a table of sentences is a list of rows on a phone, each value under the name of its column', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await open(page, '/patterns/space/');
  const row = page.locator('.story').first().locator('tbody tr').first();
  const cells = row.getByRole('cell');
  await expect(cells).toHaveCount(2);
  const [first, second, third] = (await Promise.all([row.getByRole('rowheader'), cells.nth(0), cells.nth(1)].map((one) => one.boundingBox()))).map((box) => box!);
  expect([second!.x, third!.x]).toEqual([first!.x, first!.x]);
  expect(second!.y).toBeGreaterThanOrEqual(first!.y + first!.height);
  expect(second!.width).toBeGreaterThan(300);
  expect(await cells.nth(0).evaluate((cell) => getComputedStyle(cell, '::before').content)).toBe('"In a spacecraft"');
});

test('the sizes of a craft stand in groups by how sure they are, with the number as the largest thing in a row', async ({ page }) => {
  await open(page, '/vehicles/starship/');
  const sizes = page.locator('.sizing');
  await expect(sizes.getByRole('columnheader')).toHaveText(['What', 'Size', 'Source']);
  await expect(sizes.locator('.group')).toHaveText(['Published', 'Measured in a photograph', 'Judged by eye']);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const [name, number] = await sizes.locator('tr:has(.figure b)').first().evaluate((row) => [row.querySelector('th')!, row.querySelector('.figure b')!].map((one) => parseFloat(getComputedStyle(one).fontSize)));
    expect(number!, `${width} px`).toBeGreaterThan(name! * 1.3);
    // Its foot stands on the line of the words beside it.
    const feet = await sizes.locator('tr:has(.figure b)').first().evaluate((row) =>
      ['th', '.figure b'].map((selector) => {
        const mark = Object.assign(document.createElement('span'), { style: 'display:inline-block' });
        row.querySelector(selector)!.append(mark);
        const { bottom } = mark.getBoundingClientRect();
        mark.remove();
        return bottom;
      }),
    );
    expect(Math.abs(feet[0]! - feet[1]!), `${width} px`).toBeLessThanOrEqual(1);
  }
});

test('bars in a table of numbers have one scale for each unit', async ({ page }) => {
  await open(page, '/evidence/closeness/');
  const wrong = await page.locator('.compare').evaluate((table) => {
    const bars = [...table.querySelectorAll<HTMLElement>('.bar')].map((cell) => ({ value: parseFloat(cell.textContent!), part: Number(cell.style.getPropertyValue('--at')) }));
    const most = Math.max(...bars.map(({ value }) => value));
    return { count: bars.length, wrong: bars.filter(({ value, part }) => Math.abs(value / most - part) > 0.001) };
  });
  expect(wrong.count).toBeGreaterThan(20);
  expect(wrong.wrong).toEqual([]);
});

test('picking one moves none of the others', async ({ page }) => {
  const places = (selector: string) => page.locator(selector).evaluateAll((all) => all.map((one) => Math.round(one.getBoundingClientRect().left * 10) / 10));
  await openCockpit(page);
  const tabs = '.flight .pick button';
  const before = await places(tabs);
  await page.locator(tabs).nth(1).click();
  await expect(page.locator(tabs).nth(1)).toHaveAttribute('aria-pressed', 'true');
  expect(await places(tabs)).toEqual(before);
});

test('a screen among others on a page looks as it does alone', async ({ page }) => {
  test.slow();
  const layout = (within: string) =>
    page.locator(`${within} spx-display`).evaluate(async (display) => {
      // A list scrolls to its step again once its letters have come in, one frame later.
      for (let i = 0; i < 2; i++) await new Promise(requestAnimationFrame);
      const screen = display.getBoundingClientRect();
      return [...display.querySelectorAll('*')].map((node) => {
        const { left, top, width, height } = node.getBoundingClientRect();
        // Nothing drawn, such as a gradient or a closed dialog, has no place either.
        return width && height ? [left - screen.left, top - screen.top, width, height] : [];
      });
    });
  for (const name of ['orbit', 'map', 'forward-view', 'procedure', 'cabin', 'audio', 'vehicle', 'mechanisms']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await open(page, '/evidence/closeness/');
    await page.locator(`.pick [data-screen="${name}"]`).click();
    const { width } = (await page.locator(`[data-for="${name}"] spx-display`).boundingBox())!;
    const among = await layout(`[data-for="${name}"]`);
    // Alone at the same width, because a browser rounds small letters.
    await page.setViewportSize({ width: Math.round(width), height: 900 });
    await page.goto(`/examples/${name}.html`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => !document.querySelector(':not(:defined)'));
    const alone = await layout('main >');
    expect(among.filter((box, i) => box.some((px, side) => Math.abs(px - (alone[i]![side] ?? 0)) > 1)), name).toEqual([]);
  }
});

test('the headline of the home page comes after 22 KB at most', () => {
  const html = readFileSync(new URL('index.html', out), 'utf8');
  expect(gzipSync(html.slice(0, html.indexOf('<h1'))).length).toBeLessThan(22 * 1024);
});

test('the words need nothing but the page, and stay where they are when the rest arrives', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium says how far a page moved');
  await page.addInitScript(() => {
    const seen = Object.assign(globalThis, { moved: 0 });
    new PerformanceObserver((list) => list.getEntries().forEach((entry) => (seen.moved += (entry as unknown as { value: number }).value))).observe({ type: 'layout-shift', buffered: true });
  });
  for (const [path, files] of [['/', 5], ['/components/gauge/', 4], ['/tokens/color/', 4]] as const) {
    let arrive = () => {};
    const asked: string[] = [];
    const rest = new Promise<void>((done) => (arrive = done));
    // The page before this one may still be asking for something, and that isn't this page's.
    await page.goto('about:blank');
    await page.route('**/assets/**', async (route) => {
      asked.push(new URL(route.request().url()).pathname);
      await rest;
      await route.continue();
    });
    await page.goto(path, { waitUntil: 'commit' });
    await expect.poll(() => page.evaluate(() => performance.getEntriesByName('first-contentful-paint').length), `${path} waits for a file before it draws`).toBe(1);
    await expect(page.locator('h1').first()).toBeVisible();
    expect(asked.filter((file) => file.endsWith('.js')).length, `${path} asks for its scripts in too many files`).toBeLessThanOrEqual(files);
    arrive();
    await page.waitForFunction(() => 'drawn' in document.documentElement.dataset || location.pathname === '/');
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => (globalThis as unknown as { moved: number }).moved), `${path} moved`).toBeLessThan(0.03);
    await page.unroute('**/assets/**');
  }
});

test('a paragraph on a phone keeps its lines when Lato arrives late', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'only Chromium says how far a page moved');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    const seen = Object.assign(globalThis, { moved: 0 });
    new PerformanceObserver((list) => list.getEntries().forEach((entry) => (seen.moved += (entry as unknown as { value: number }).value))).observe({ type: 'layout-shift', buffered: true });
  });
  // The pages with the longest paragraphs. The stand-in was too narrow for them, and one of them moved by 0.2.
  const lato = () => page.evaluate(() => [...document.fonts].filter(({ family, status }) => /^"?Lato"?$/.test(family) && status === 'loaded').length);
  /** What moved is told a frame after it was drawn. */
  const told = () => page.evaluate(() => new Promise((next) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(next, 100)))));
  for (const path of ['/evidence/photographs/', '/evidence/geometry/', '/evidence/guesses/', '/patterns/space/']) {
    const arrive: Record<string, () => void> = {};
    // On a slow line the regular comes before the bold, and each of them moves the words on its own.
    const [regular, bold] = ['400', '700'].map((weight) => new Promise<void>((done) => (arrive[weight] = done)));
    await page.goto('about:blank');
    await page.route('**/*.woff2', async (route) => {
      await (route.request().url().includes('700') ? bold : regular);
      await route.continue();
    });
    await page.goto(path, { waitUntil: 'commit' });
    await expect.poll(() => page.evaluate(() => performance.getEntriesByName('first-contentful-paint').length)).toBe(1);
    expect(await lato(), `${path} has Lato too early to show anything`).toBe(0);
    for (const weight of ['400', '700']) {
      const before = await lato();
      arrive[weight]!();
      await expect.poll(lato).toBeGreaterThan(before);
      await told();
    }
    expect(await page.evaluate(() => (globalThis as unknown as { moved: number }).moved), `${path} moved`).toBeLessThan(0.1);
    await page.unroute('**/*.woff2');
  }
});
