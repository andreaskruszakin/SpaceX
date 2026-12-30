import { expect, mount, problems, sheets, test } from './helpers.ts';

// One set of checks, run over every example on every page of an element or a pattern. A new example is tested by being written.
const stories = sheets.flatMap((page) => page.examples.filter((example) => example.kind !== 'wrong').map((example, i) => ({ name: `${page.slug} ${i + 1}, ${example.title.toLowerCase()}`, html: example.html })));

for (const { name, html } of stories) {
  test(`${name}: axe, targets, width`, async ({ page }) => {
    await mount(page, html);
    expect(await problems(page, '#stage', ['region', 'landmark-unique'])).toEqual([]);
    await page.evaluate(() => document.body.classList.add('spx-white'));
    expect(await problems(page, '#stage', ['region', 'landmark-unique']), 'in the white mode').toEqual([]);

    const small = await page.evaluate(() => {
      const found: string[] = [];
      const walk = (node: ParentNode) => {
        for (const element of node.querySelectorAll<HTMLElement>('*')) {
          if (element.shadowRoot) walk(element.shadowRoot);
          const pressed = element.matches('button, [role=radio], [role=slider]');
          if (!pressed || element.closest('[inert]')) continue;
          const box = element.getBoundingClientRect();
          const unit = parseFloat(getComputedStyle(element).getPropertyValue('--spx-u')) || 1;
          if (!box.width) continue;
          // Inside a display the unit is a share of its width, so it is read off the display itself.
          const display = (element.getRootNode() as ShadowRoot).host?.closest('spx-display');
          const px = display ? display.getBoundingClientRect().width / 1920 : unit;
          if (Math.min(box.width, box.height) / px < 59.5) found.push(`${(element.getRootNode() as ShadowRoot).host?.localName ?? element.localName} ${element.className || element.ariaLabel || element.textContent?.trim()} ${Math.round(box.width / px)}x${Math.round(box.height / px)}`);
        }
      };
      walk(document.querySelector('#stage')!);
      return found;
    });
    expect(small).toEqual([]);
    // These three are drawn for a screen 1920 wide and scale with the unit. Everything else fits a page.
    if (!/<spx-(bar|strip|forward-view)\b/.test(html)) expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
