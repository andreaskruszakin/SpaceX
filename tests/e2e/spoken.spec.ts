import { expect, mount, test } from './helpers.ts';

/** What a screen reader gets for a value that is wrong. The color says nothing to it, so a word has to. */
for (const [name, html, words] of [
  ['a gauge past its limit', '<spx-gauge label="Cabin" value="11" unit="psia" max="20" warning-low="12" caution-low="13.9"></spx-gauge>', /11(\.00)? psia, warning/],
  ['a level that runs out', '<spx-level label="Battery 2" value="27"></spx-level>', /27%, caution/],
  ['a readout with a status', '<spx-readout label="Loop A" value="42" unit="°C" status="warning"></spx-readout>', /, +warning/],
  ['a readout that stopped updating', '<spx-readout label="Loop A" value="42" unit="°C" stale></spx-readout>', /, not updating/],
  ['a section with something wrong in it', '<spx-dock label="Systems" value="a"><spx-dock-item value="a" icon="power" label="Power" status="caution"></spx-dock-item></spx-dock>', /Power, caution/],
  ['an alert', '<spx-alert status="warning">Cabin temperature high</spx-alert>', /Warning/],
] as const) {
  test(`${name} says so`, async ({ page }) => {
    await mount(page, html);
    const said = await page.evaluate(() => {
      const out: string[] = [];
      const walk = (node: Node) => {
        if (node instanceof Text) out.push(node.data);
        if (node instanceof Element) for (const key of ['aria-label', 'aria-valuetext']) out.push(node.getAttribute(key) ?? '');
        if (node instanceof HTMLElement && node.shadowRoot) node.shadowRoot.childNodes.forEach(walk);
        node.childNodes.forEach(walk);
      };
      walk(document.querySelector('#stage')!);
      return out.join(' ');
    });
    expect(said).toMatch(words);
  });
}
