import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { expect, test } from './helpers.ts';

const bundle = async (file: string) => {
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(new URL(`../frameworks/${file}`, import.meta.url))],
    bundle: true,
    write: false,
    format: 'esm',
    jsx: 'automatic',
    define: { 'process.env.NODE_ENV': '"development"', __VUE_OPTIONS_API__: 'true', __VUE_PROD_DEVTOOLS__: 'false', __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: 'false' },
    logLevel: 'silent',
  });
  return outputFiles[0]!.text;
};

for (const file of ['react.tsx', 'vue.ts']) {
  test(`${file}: values go in, events come out, and state set by the app wins`, async ({ page }) => {
    const code = await bundle(file);
    await page.route('**/app.html', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><title>App</title><link rel="stylesheet" href="/dist/spacex.css"><body class="spx"><main id="stage"></main><script type="module" src="/app.js"></script>' }));
    await page.route('**/app.js', (route) => route.fulfill({ contentType: 'text/javascript', body: code }));
    await page.goto('/app.html');
    const state = async () => JSON.parse((await page.locator('output').textContent()) ?? '{}');
    await expect.poll(state).toEqual({ trim: 0, sent: 0, screen: 'orbit' });

    // With keys, because a slow click counts as a hold and goes further. pointer.spec.ts has the clicks.
    for (let press = 0; press < 3; press++) await page.getByRole('spinbutton').press('ArrowUp');
    await expect(page.locator('spx-stepper button').last(), 'stops at max').toBeDisabled();
    expect((await state()).trim).toBe(3);
    expect(await page.evaluate(() => (document.querySelector('spx-gauge') as unknown as { value: number }).value)).toBeCloseTo(15);
    expect(await page.evaluate(() => (document.querySelector('spx-gauge') as unknown as { warningLow: number }).warningLow)).toBe(12);

    await page.locator('spx-button[kind=command]').click();
    expect((await state()).sent, 'arming sends nothing').toBe(0);
    await page.locator('spx-key').click();
    await expect.poll(async () => (await state()).sent).toBe(1);

    const at = () => page.evaluate(() => (document.querySelector('spx-bar') as unknown as { value: string }).value);
    await page.locator('spx-tab').nth(1).click();
    await expect.poll(at).toBe('vehicle');
    await page.locator('spx-tab').nth(2).click();
    expect(await at(), 'the app refused it').toBe('vehicle');
    expect((await state()).screen).toBe('vehicle');
  });
}
