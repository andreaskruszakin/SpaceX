import type { Page } from '@playwright/test';
import { VEHICLES } from '../../site/src/vehicles.mjs';
import { expect, open, test } from './helpers.ts';

const card = (page: Page) => page.evaluate(() => Boolean(document.createElement('canvas').getContext('webgl2')));

test('all vehicles stand on one line at one scale, with the heights beside them right', async ({ page }) => {
  await open(page, '/vehicles/introduction/');
  test.skip(!(await card(page)), 'no WebGL2 here');
  await expect(page.locator('.line-up spx-model[ready]')).toHaveCount(5);
  const { meter, stands } = await page.evaluate(() => {
    const rules = [...document.querySelectorAll('.meters i')].map((rule) => rule.getBoundingClientRect().bottom);
    const meter = (rules[0]! - rules.at(-1)!) / 125;
    const stands = [...document.querySelectorAll('.line-up li')].map((item) => {
      const canvas = item.querySelector('spx-model')!.shadowRoot!.querySelector('canvas')!;
      const { data, width, height } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
      const box = canvas.getBoundingClientRect();
      const top = data.findIndex((value, i) => i % 4 === 3 && value > 200) / 4 / width;
      return { name: item.querySelector('b')!.textContent, meters: parseFloat(item.querySelector('span')!.textContent!), drawn: (rules[0]! - (box.top + (top * box.height) / height)) / meter };
    });
    return { meter, stands };
  });
  expect(meter).toBeGreaterThan(2);
  for (const { name, meters, drawn } of stands) expect(Math.abs(drawn - meters), `${name}: ${meters} m, drawn ${drawn.toFixed(1)}`).toBeLessThan(meters * 0.02 + 1);
});

test('a vehicle turns while somebody points at it, and goes back', async ({ page }) => {
  await open(page, '/vehicles/introduction/');
  test.skip(!(await card(page)), 'no WebGL2 here');
  const model = page.locator('.line-up spx-model[name="starship"]');
  await expect(model).toHaveAttribute('ready', '');
  const yaw = () => model.evaluate((element) => (element as HTMLElement & { yaw?: number }).yaw);
  const before = await yaw();
  await page.getByRole('link', { name: /^Starship 52/ }).hover();
  await expect.poll(yaw).not.toBe(before);
  await page.mouse.move(2, 2);
  await expect.poll(yaw).toBe(before);
});

for (const { name, title, views } of VEHICLES)
  test(`${title}: every view sets the model, and the code under it says the same`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, `/vehicles/${name}/`);
    const model = page.locator('.portrait spx-model');
    const code = page.locator('.portrait .code code');
    const every = new Set(views.flatMap(([, view]) => Object.keys(view)));
    for (const [words, view] of [...views, views[0]!]) {
      const button = page.getByRole('button', { name: words, exact: true });
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.portrait [aria-pressed="true"]')).toHaveCount(1);
      const values: Record<string, string | number> = { name, ...view };
      for (const key of ['name', ...every]) {
        const value = values[key];
        // `payload` is written on the element at its usual value too.
        if (value !== undefined) await expect(model).toHaveAttribute(key, String(value));
        else if (key === 'payload') await expect(model).toHaveAttribute(key, 'fairing');
        else await expect(model).not.toHaveAttribute(key);
      }
      await expect(code).toHaveText(`<spx-model${Object.entries(values).map(([key, value]) => (value === '' ? ` ${key}` : ` ${key}="${value}"`)).join('')} turnable></spx-model>`);
    }
  });

test('turned by hand, a vehicle is in none of its views and the code has the pose it has', async ({ page }) => {
  await open(page, '/vehicles/dragon/');
  test.skip(!(await card(page)), 'no WebGL2 here');
  const model = page.locator('.portrait spx-model');
  await expect(model).toHaveAttribute('ready', '');
  await model.locator('.hold').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.portrait [aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('.portrait .code code')).not.toContainText('yaw="-30"');
  await page.getByRole('button', { name: 'Standing', exact: true }).click();
  await expect(page.locator('.portrait .code code')).toContainText('yaw="-30"');
});
