import { readFileSync } from 'node:fs';
import { expect, type Page, test as base } from '@playwright/test';
import { readPatterns } from '../../scripts/pages.mjs';

const root = new URL('../../', import.meta.url);

export interface Example {
  title: string;
  kind: string;
  html: string;
}
export const meta = JSON.parse(readFileSync(new URL('dist/meta.json', root), 'utf8')) as {
  pages: { slug: string; title: string; examples: Example[] }[];
  elements: { tag: string; attributes: { name: string; property?: string; type: string; shape?: string; values?: string[]; managed?: boolean }[] }[];
  screens: Record<string, string>;
};

/** Every page with examples on it: one for each element, and the patterns. */
export const sheets: (typeof meta)['pages'] = [...meta.pages, ...readPatterns()];

/**
 * Five things a browser logs as errors although nothing is wrong. WebKit refuses to fetch the next page ahead of time over plain HTTP,
 * which only a test server uses. Firefox reports a font whose page was left while it loaded, with the code for a request that was
 * stopped, 0x804B0002. A font that is missing or broken has another code and still fails. It calls a picture of such a page corrupt, so
 * whether every picture can be drawn is asked for in Chromium. Firefox also reports that it didn't fade from
 * one page to the next because nobody can see the window, which is so for every window of a test. Chromium throws when a busy machine
 * shows the next page before the picture of the last one is there: that page comes without the glide.
 */
const HARMLESS = /^Prefetch request denied|Image corrupt or truncated|downloadable font: download failed .*status=2152398850 |Skipped ViewTransition due to document being hidden|Transition was aborted because of invalid state\. Page already revealed/;

/** Fails a test when the page it opened logs an error or throws. The site asks GitHub for the stars, and no test does: the answer is always this one. */
export const STARS = 12345;
export const test = base.extend<{ quiet: void }>({
  quiet: [
    async ({ page }, use) => {
      await page.route('https://api.github.com/**', (route) => route.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: { stargazers_count: STARS } }));
      const errors: string[] = [];
      page.on('pageerror', (error) => !HARMLESS.test(String(error)) && errors.push(String(error)));
      page.on('console', (message) => message.type() === 'error' && !HARMLESS.test(message.text()) && errors.push(`${message.text()} ${message.location().url}`));
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

/** Opens a page of the site and waits until everything on it has drawn itself, letters included. */
export const open = async (page: Page, path: string) => {
  await page.goto(path);
  await page.waitForFunction(() => 'drawn' in document.documentElement.dataset);
  await page.evaluate(() => document.fonts.ready);
};

/** Firefox has no WebGL2 on a machine without a graphics card. It keeps the still, and the tests of the still cover that. */
export const needsCard = async (page: Page) => test.skip(!(await page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl2')))), 'no WebGL2 here');

/** Puts markup on an empty page that has the package loaded, and waits until every element has drawn itself. */
export const mount = async (page: Page, html: string) => {
  if (!page.url().endsWith('/tests/e2e/blank.html')) await page.goto('/tests/e2e/blank.html');
  await page.evaluate(async (markup) => {
    await customElements.whenDefined('spx-timeline');
    // The vehicles are a file of their own, and a page that shows none doesn't have it.
    const models = '/dist/models.js';
    if (/<spx-(model|docking-camera|cockpit)\b/.test(markup)) await import(models);
    document.querySelector('#stage')!.innerHTML = markup;
    const drawn = async (node: ParentNode): Promise<void> => {
      for (const element of node.querySelectorAll('*')) {
        await (element as Element & { updateComplete?: Promise<unknown> }).updateComplete;
        if (element.shadowRoot) await drawn(element.shadowRoot);
      }
    };
    await drawn(document);
    await document.fonts.ready;
  }, html);
};

/** Writes down every event of these names, so a test can read what was sent and in which order. */
export const listen = (page: Page, ...names: string[]) =>
  page.evaluate((list) => {
    const log: string[] = [];
    Object.assign(window, { log });
    for (const name of list) document.addEventListener(name, (event) => log.push(`${name} ${JSON.stringify((event as CustomEvent).detail)}`));
  }, names);
export const heard = (page: Page) => page.evaluate(() => (window as unknown as { log: string[] }).log);

const axe = readFileSync(new URL('node_modules/axe-core/axe.min.js', root), 'utf8');

/** What axe finds, one line a rule, with the element it found it on. */
export const problems = async (page: Page, selector = '#stage', off: string[] = [], on: string[] = []): Promise<string[]> => {
  // Words that are still fading in measure too pale, so what ends by itself ends first.
  await page.evaluate(() => {
    const finish = (root: Document | ShadowRoot) => {
      for (const animation of root.getAnimations()) if (animation.effect?.getComputedTiming().endTime !== Infinity) animation.finish();
      for (const element of root.querySelectorAll('*')) if (element.shadowRoot) finish(element.shadowRoot);
    };
    finish(document);
  });
  await page.evaluate(axe);
  return page.evaluate(
    async ([where, rules, more]) => {
      const { axe } = window as unknown as { axe: { run: (node: Element, options: object) => Promise<{ violations: { id: string; help: string; nodes: { target: unknown[]; failureSummary: string }[] }[] }> } };
      const { violations } = await axe.run(document.querySelector(where as string)!, { resultTypes: ['violations'], rules: Object.fromEntries([...(rules as string[]).map((rule) => [rule, { enabled: false }]), ...(more as string[]).map((rule) => [rule, { enabled: true }])]) });
      return violations.map(({ id, help, nodes }) => `${id}: ${help}. ${nodes.slice(0, 3).map((node) => `${JSON.stringify(node.target)} ${node.failureSummary.split('\n')[1] ?? ''}`).join(' | ')}`);
    },
    [selector, off, on] as const,
  );
};
