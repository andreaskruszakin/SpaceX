import type { Page } from '@playwright/test';
import { expect, heard, listen, mount, test } from './helpers.ts';

test.describe('stepper', () => {
  test('the arrow keys move a step, Page moves ten and the ends hold', async ({ page }) => {
    await mount(page, '<qd-stepper label="Main" value="50" min="0" max="72"></qd-stepper>');
    const level = page.getByRole('spinbutton', { name: 'Main' });
    await level.focus();
    for (const [key, value] of [['ArrowUp', '51'], ['ArrowLeft', '50'], ['PageUp', '60'], ['PageUp', '70'], ['PageUp', '72'], ['ArrowUp', '72'], ['Home', '0'], ['PageDown', '0'], ['End', '72']] as const) {
      await page.keyboard.press(key);
      await expect(level, key).toHaveAttribute('aria-valuenow', value);
    }
    await expect(page.getByRole('button', { name: 'Raise Main' })).toBeDisabled();
  });
  test('a decimal step stays exact', async ({ page }) => {
    await mount(page, '<qd-stepper label="Trim" value="0" step="0.1" min="-1" max="1" signed></qd-stepper>');
    await page.getByRole('spinbutton').focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('spinbutton')).toHaveText('+0.3');
  });
  test('a refused change leaves the number alone', async ({ page }) => {
    await mount(page, '<qd-stepper label="Main" value="50"></qd-stepper>');
    await page.evaluate(() => document.querySelector('qd-stepper')!.addEventListener('update', (event) => event.preventDefault()));
    await page.getByRole('spinbutton').focus();
    await page.keyboard.press('ArrowUp');
    await expect(page.getByRole('spinbutton')).toHaveAttribute('aria-valuenow', '50');
  });
});

test('options: Tab reaches the one that is on, the arrows pick, and a disabled one is passed over', async ({ page }) => {
  await mount(page, '<button>Before</button><qd-options label="Cabin" value="high"><qd-option value="high">High</qd-option><qd-option value="medium" disabled>Medium</qd-option><qd-option value="low">Low</qd-option></qd-options><button>After</button>');
  await listen(page, 'update');
  await page.getByRole('button', { name: 'Before' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: 'High' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: 'Low' })).toBeFocused();
  await expect(page.getByRole('radio', { name: 'Low' })).toBeChecked();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: 'High' })).toBeChecked();
  await page.keyboard.press('End');
  await expect(page.getByRole('radio', { name: 'Low' })).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
  expect(await heard(page)).toEqual(['update {"value":"low"}', 'update {"value":"high"}', 'update {"value":"low"}']);
});

test('bar: the current place says so, and Enter goes to another', async ({ page }) => {
  await mount(page, '<qd-bar value="orbit"><qd-tab value="orbit" icon="orbit" label="Orbit"></qd-tab><qd-tab value="vehicle" icon="vehicle" label="Vehicle"></qd-tab></qd-bar>');
  await expect(page.getByRole('navigation', { name: 'Screens' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Orbit' })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'Vehicle' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Vehicle' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Orbit' })).toHaveAttribute('aria-current', 'false');
});

test.describe('a command', () => {
  const pair = '<qd-button kind="command" id="burn">Burn</qd-button><qd-button kind="halt" id="stop">Halt</qd-button><qd-keys label="Answer" columns="2"><qd-key label="Cancel" action="cancel"></qd-key><qd-key label="Execute" action="execute"></qd-key></qd-keys>';

  test('is armed by one press and sent by Execute, with the keyboard alone', async ({ page }) => {
    await mount(page, pair);
    await listen(page, 'arm', 'execute', 'disarm');
    await page.getByRole('button', { name: 'Burn' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#burn')).toHaveAttribute('armed', '');
    await expect(page.getByRole('status').filter({ hasText: 'Armed. Press Execute' })).toHaveCount(1);
    await page.getByRole('button', { name: 'Execute' }).focus();
    await page.keyboard.press('Space');
    await expect(page.locator('#burn')).not.toHaveAttribute('armed', '');
    expect(await heard(page)).toEqual(['arm null', 'execute null']);
  });
  test('stays armed on Escape, and Cancel lets it go', async ({ page }) => {
    await mount(page, pair);
    await listen(page, 'execute', 'disarm');
    await page.locator('#burn').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#burn')).toHaveAttribute('armed', '');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.locator('#burn')).not.toHaveAttribute('armed', '');
    await page.getByRole('button', { name: 'Execute' }).click();
    expect(await heard(page)).toEqual(['disarm null']);
  });
  test('is let go when another is armed', async ({ page }) => {
    await mount(page, pair);
    await listen(page, 'execute', 'disarm');
    await page.locator('#burn').click();
    await page.locator('#stop').click();
    await expect(page.locator('#burn')).not.toHaveAttribute('armed', '');
    await expect(page.locator('#stop')).toHaveAttribute('armed', '');
  });
  test('taken off the page can no longer be sent', async ({ page }) => {
    await mount(page, pair);
    await page.locator('#burn').click();
    const sent = await page.evaluate(() => {
      const burn = document.querySelector('#burn')!;
      let count = 0;
      burn.addEventListener('execute', () => count++);
      burn.remove();
      (document.querySelector('qd-key[action=execute]')!.shadowRoot!.querySelector('button') as HTMLButtonElement).click();
      return count;
    });
    expect(sent).toBe(0);
  });
});

test('a key that has to be held fires once, however long Space stays down', async ({ page }) => {
  await mount(page, '<qd-key label="String 1A" hold="200"></qd-key>');
  await listen(page, 'press');
  const key = page.getByRole('button', { name: 'String 1A, press and hold' });
  await key.focus();
  await page.keyboard.press('Space');
  expect(await heard(page)).toEqual([]);
  await page.keyboard.down('Space');
  await expect.poll(() => heard(page)).toEqual(['press null']);
  // The key repeats while it is down, as a real one does.
  for (let i = 0; i < 12; i++) {
    await page.keyboard.down('Space');
    await page.evaluate(() => new Promise((done) => setTimeout(done, 40)));
  }
  await page.keyboard.up('Space');
  expect(await heard(page)).toEqual(['press null']);
});

test('guard: Tab stops at the cover until it is lifted', async ({ page }) => {
  await mount(page, '<button>Before</button><qd-guard label="Emergencies"><qd-key label="Breakout"></qd-key></qd-guard><button>After</button>');
  await page.getByRole('button', { name: 'Before' }).focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'After' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('qd-guard')).toHaveAttribute('open', '');
  await page.keyboard.press('Tab');
  await expect(page.locator('qd-key button')).toBeFocused();
});

test('handle: it can’t be twisted before it is pulled, and Escape puts it back', async ({ page }) => {
  await mount(page, '<qd-handle label="Eject"></qd-handle>');
  await listen(page, 'pull', 'release');
  const grip = page.getByRole('slider');
  await grip.focus();
  await page.keyboard.press('ArrowRight');
  await expect(grip).toHaveAttribute('aria-valuetext', 'Pulled 0%');
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
  await expect(grip).toHaveAttribute('aria-valuetext', 'Pulled, twisted 0 of 90 degrees');
  await page.keyboard.press('Escape');
  await expect(grip).toHaveAttribute('aria-valuetext', 'Pulled 0%');
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
  await expect(grip).toHaveAttribute('aria-valuetext', 'Released');
  expect(await heard(page)).toEqual(['pull null', 'pull null', 'release null']);
});

test.describe('dialog', () => {
  const screens = `
    <qd-display label="Left"><button id="opener">Open</button><qd-dialog heading="Suit leak check" state="Complete"><qd-button slot="actions" label="Close" icon="check"></qd-button></qd-dialog></qd-display>
    <qd-display label="Right"><button id="other">Other</button></qd-display>`;

  test('takes focus, quiets its own display only, and gives focus back on Escape', async ({ page }) => {
    await mount(page, screens);
    await listen(page, 'dismiss');
    await page.locator('#opener').focus();
    await page.evaluate(() => document.querySelector('qd-dialog')!.setAttribute('open', ''));
    await expect(page.locator('#opener')).toHaveJSProperty('inert', true);
    await expect(page.locator('#other')).toHaveJSProperty('inert', false);
    await page.locator('#other').click();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator('#opener')).not.toBeFocused();
    await expect(page.locator('qd-button button')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('qd-dialog')).not.toHaveAttribute('open', '');
    await expect(page.locator('#opener')).toBeFocused();
    expect(await heard(page)).toEqual(['dismiss null']);
  });
  test('leaves nothing quiet when it is removed while open', async ({ page }) => {
    await mount(page, screens);
    await page.evaluate(async () => {
      const dialog = document.querySelector('qd-dialog')!;
      dialog.setAttribute('open', '');
      await (dialog as unknown as { updateComplete: Promise<unknown> }).updateComplete;
      dialog.remove();
    });
    await expect(page.locator('#opener')).toHaveJSProperty('inert', false);
  });
});

test('globe: the arrow keys turn it once it is turnable, and not before', async ({ page }) => {
  await mount(page, '<div style="height:400px"><qd-globe turnable latitude="0" longitude="175"></qd-globe></div>');
  await listen(page, 'update');
  const globe = page.locator('qd-globe');
  await page.getByRole('group', { name: /The arrow keys turn it/ }).focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(globe).toHaveJSProperty('longitude', -175);
  await mount(page, '<div style="height:400px"><qd-globe></qd-globe></div>');
  await expect(page.locator('qd-globe').locator('[tabindex]')).toHaveCount(0);
});

test('column: it takes focus only when there is something to scroll', async ({ page }) => {
  const column = (rows: number) => `<div style="height:400px;width:600px"><qd-column heading="Coast">${'<qd-panel heading="A"><qd-row label="Rate" value="0"></qd-row></qd-panel>'.repeat(rows)}</qd-column></div>`;
  await mount(page, column(1));
  await expect(page.getByRole('region', { name: 'Coast' })).not.toHaveAttribute('tabindex', '0');
  await mount(page, column(12));
  await expect(page.getByRole('region', { name: 'Coast' })).toHaveAttribute('tabindex', '0');
});

test.describe('scroll', () => {
  const list = (attributes: string, height = 200) => `<div style="height:${height}px;width:400px"><qd-scroll label="Steps" ${attributes}>${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<div id="s${n}" style="height:100px">Step ${n}</div>`).join('')}</qd-scroll></div>`;
  const top = (page: Page) => page.getByRole('region', { name: 'Steps' }).evaluate((box) => box.scrollTop);

  test('opens on the child it is told to, and keeps it there when its box changes size', async ({ page }) => {
    await mount(page, list('opens-on="s4"'));
    await expect.poll(() => top(page)).toBe(300);
    await page.locator('#stage > div').evaluate((box) => (box.style.height = '260px'));
    await expect.poll(() => top(page)).toBe(300);
  });
  test('stays where a screen reader took it', async ({ page }) => {
    await mount(page, list('opens-on="s4"'));
    await expect.poll(() => top(page)).toBe(300);
    await page.locator('#s7').evaluate((step) => step.scrollIntoView({ block: 'start' }));
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    expect(await top(page)).toBe(600);
    await page.locator('#stage > div').evaluate((box) => (box.style.height = '180px'));
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    expect(await top(page)).toBe(600);
  });
  test('says once that the foot has been reached, and the keys get there', async ({ page }) => {
    await mount(page, list(''));
    await listen(page, 'end');
    const box = page.getByRole('region', { name: 'Steps' });
    await expect(box).toHaveAttribute('tabindex', '0');
    await box.focus();
    await page.keyboard.press('End');
    await expect.poll(() => heard(page)).toEqual(['end null']);
    await page.keyboard.press('Home');
    await expect.poll(() => top(page)).toBe(0);
    await page.keyboard.press('End');
    await expect.poll(() => top(page)).toBe(600);
    expect(await heard(page)).toEqual(['end null']);
  });
  test('has no thumb and takes no focus when everything fits', async ({ page }) => {
    await mount(page, list('', 900));
    await expect(page.getByRole('region', { name: 'Steps' })).toHaveAttribute('tabindex', '-1');
    await expect(page.locator('qd-scroll .thumb')).toHaveCount(0);
  });
});
