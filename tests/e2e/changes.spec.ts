import type { Page } from '@playwright/test';
import { expect, heard, listen, meta, mount, test } from './helpers.ts';

/** What a page does to an element after it has drawn: values taken away, controls switched off, parts added and moved. */

const settled = (page: Page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => setTimeout(done))));
/** A finger that stays on Enter: one press, then what the keyboard repeats. */
const holdEnter = async (page: Page) => {
  for (let i = 0; i < 7; i++) await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
};
/** The names of the shadow hosts and the element focus is in, from the outside in. */
const focus = (page: Page) =>
  page.evaluate(() => {
    const path: string[] = [];
    for (let at = document.activeElement; at; at = at.shadowRoot?.activeElement ?? null) path.push(at.id || at.localName);
    return path.join(' ');
  });

test.describe('a value that is taken away', () => {
  for (const { tag, attributes } of meta.elements) {
    const own = attributes.filter((item) => !item.managed && item.type !== 'boolean').map(({ name, property, type, shape, values }) => ({ name, property: property ?? name, sample: { number: '7', json: shape?.endsWith('[]') ? '[]' : '[1, 2]' }[type] ?? values?.at(-1) ?? 'x' }));
    if (!own.length) continue;
    test(`${tag} goes back to its default`, async ({ page }) => {
      // `mount` loads what is drawn in three dimensions when it sees one.
      await mount(page, ['spx-model', 'spx-docking-camera', 'spx-cockpit'].includes(tag) ? `<${tag}></${tag}>` : '');
      const wrong = await page.evaluate(
        async ([name, list]) => {
          type Any = HTMLElement & Record<string, unknown> & { updateComplete: Promise<unknown> };
          const make = () => document.querySelector('#stage')!.appendChild(document.createElement(name)) as Any;
          const fresh = make();
          await fresh.updateComplete;
          const found: string[] = [];
          for (const { name: attribute, property, sample } of list) {
            const element = make();
            element.setAttribute(attribute, sample);
            await element.updateComplete;
            element.removeAttribute(attribute);
            await element.updateComplete;
            const same = () => JSON.stringify(element[property]) === JSON.stringify(fresh[property]);
            if (!same()) found.push(`${attribute} removed: ${element[property]}, not ${fresh[property]}`);
            for (const nothing of [null, undefined]) {
              element[property] = nothing;
              await element.updateComplete;
              if (!same()) found.push(`${property} = ${nothing}: ${element[property]}, not ${fresh[property]}`);
            }
            const words = element.shadowRoot!.innerHTML.match(/NaN|undefined/) ?? element.shadowRoot!.textContent!.match(/null/);
            if (words) found.push(`${attribute} removed: it says ${words[0]}`);
            element.remove();
          }
          return found;
        },
        [tag, own] as const,
      );
      expect(wrong).toEqual([]);
    });
  }

  test('a gauge whose limits are taken off is calm again', async ({ page }) => {
    await mount(page, '<spx-gauge label="Cabin" value="14.7" max="20" caution-high="14" warning-high="19"></spx-gauge>');
    const gauge = page.locator('spx-gauge');
    await expect(gauge).toHaveAttribute('status', 'caution');
    await gauge.evaluate((element) => ['caution-high', 'warning-high'].forEach((name) => element.removeAttribute(name)));
    await expect(gauge).toHaveAttribute('status', 'rate');
  });

  test('a limit on a gauge is a tick ahead of the arc and a cut in it once it is passed', async ({ page }) => {
    await mount(page, '<spx-gauge label="Cabin" value="10" max="20" caution-low="4" caution-high="14" warning-high="18"></spx-gauge>');
    const gauge = page.locator('spx-gauge');
    const drawn = () => gauge.evaluate((element) => ['.value-arc', '.limit'].map((part) => element.shadowRoot!.querySelectorAll(part).length));
    expect(await drawn()).toEqual([2, 2]);
    await gauge.evaluate((element) => element.setAttribute('value', '16'));
    await expect.poll(drawn).toEqual([3, 1]);
  });

  test('levels under each other are equally long, whatever they say', async ({ page }) => {
    await mount(page, '<div style="width:400px"><spx-level label="Fuel" value="100" digits="1"></spx-level><spx-level label="Oxidizer" value="8.4" digits="1"></spx-level></div>');
    const [full = 0, low = 1] = await page.locator('spx-level').evaluateAll((all) => all.map((level) => level.shadowRoot!.querySelector('.track')!.getBoundingClientRect().width));
    expect(full).toBeGreaterThan(100);
    expect(Math.abs(full - low)).toBeLessThan(1);
  });
});

test.describe('a command that changes while it waits', () => {
  const pair = '<spx-button kind="command" id="burn">Burn</spx-button><spx-keys label="Answer" columns="2"><spx-key label="Cancel" action="cancel"></spx-key><spx-key label="Execute" action="execute"></spx-key></spx-keys>';
  const execute = (page: Page) => page.getByRole('button', { name: 'Execute' }).click();

  for (const [what, name, value] of [['is switched off', 'disabled', true], ['is let go by the page', 'armed', false], ['turns into another kind', 'kind', 'outline'], ['turns from a command into a halt', 'kind', 'halt']] as const) {
    test(`${what}: Execute sends nothing`, async ({ page }) => {
      await mount(page, pair);
      await listen(page, 'arm', 'execute', 'disarm');
      await page.locator('#burn').click();
      await expect(page.locator('#burn')).toHaveAttribute('armed', '');
      await page.locator('#burn').evaluate((element, [name, value]) => Object.assign(element, { [name as string]: value }), [name, value] as const);
      await expect(page.locator('#burn')).not.toHaveAttribute('armed', '');
      await execute(page);
      expect(await heard(page)).toEqual(['arm null', 'disarm null']);
    });
  }
  for (const [what, hide] of [
    ['is hidden', "burn.hidden = true"],
    ['stands in something that is hidden', "burn.parentElement.style.display = 'none'"],
  ] as const) {
    test(`${what}: the lamps go out and Execute sends nothing`, async ({ page }) => {
      await mount(page, pair.replace(/(<spx-button.*<\/spx-button>)/, '<div>$1</div>'));
      await listen(page, 'execute', 'disarm');
      const change = () => page.evaluate((words) => new Function('burn', words)(document.querySelector('#burn')), hide);
      await page.locator('#burn').click();
      await expect(page.locator('spx-key .ready')).toHaveCount(2);
      await change();
      await expect(page.locator('spx-key .ready')).toHaveCount(0);
      await expect(page.locator('#burn')).not.toHaveAttribute('armed');
      await execute(page);
      expect(await heard(page)).toEqual(['disarm null']);
    });
  }
  test('changed and executed in the same breath, it still sends nothing', async ({ page }) => {
    await mount(page, pair);
    await listen(page, 'execute', 'disarm');
    for (const change of ['disabled = true', 'armed = false', "kind = 'halt'", 'hidden = true']) {
      await page.locator('#burn').evaluate((element) => Object.assign(element, { disabled: false, kind: 'command', hidden: false }));
      await page.locator('#burn').click();
      await page.evaluate((words) => {
        new Function('burn', `burn.${words}`)(document.querySelector('#burn'));
        (document.querySelector('spx-key[action=execute]')!.shadowRoot!.querySelector('button') as HTMLButtonElement).click();
      }, change);
      await expect(page.locator('#burn')).not.toHaveAttribute('armed', '');
    }
    expect(await heard(page)).toEqual(Array(4).fill('disarm null'));
  });
  test('armed by the page, it waits like any other: the keys light up and answer it', async ({ page }) => {
    await mount(page, pair.replace('id="burn"', 'id="burn" armed'));
    await listen(page, 'execute', 'disarm');
    await expect(page.locator('spx-key .ready')).toHaveCount(2);
    await page.locator('#burn').click();
    await expect(page.locator('#burn')).not.toHaveAttribute('armed', '');
    await page.locator('#burn').evaluate((element) => element.setAttribute('armed', ''));
    await expect(page.locator('spx-key .ready')).toHaveCount(2);
    await execute(page);
    expect(await heard(page)).toEqual(['disarm null', 'execute null']);
  });
});

test.describe('Enter held down counts once', () => {
  test('on a command', async ({ page }) => {
    await mount(page, '<spx-button kind="command">Burn</spx-button>');
    await listen(page, 'arm', 'disarm');
    await page.getByRole('button', { name: 'Burn' }).focus();
    await holdEnter(page);
    expect(await heard(page)).toEqual(['arm null']);
  });
  test('on a key', async ({ page }) => {
    await mount(page, '<spx-key label="Main"></spx-key>');
    await listen(page, 'press');
    await page.getByRole('button', { name: 'Main' }).focus();
    await holdEnter(page);
    expect(await heard(page)).toEqual(['press null']);
  });
  test('on a transmit button', async ({ page }) => {
    await mount(page, '<spx-stepper label="Loop 1" value="50" can-transmit></spx-stepper>');
    await listen(page, 'transmit');
    await page.getByRole('button', { name: 'Transmit' }).focus();
    await holdEnter(page);
    expect(await heard(page)).toEqual(['transmit {"on":true}']);
  });
});

test('guard: focus stays on the cover, and a second Enter closes it and never reaches a key', async ({ page }) => {
  await mount(page, '<spx-guard label="Emergencies"><spx-key label="Breakout"></spx-key></spx-guard>');
  await listen(page, 'update', 'press');
  await page.getByRole('button', { name: 'Lift the cover' }).focus();
  await holdEnter(page);
  await expect(page.getByRole('button', { name: 'Close the cover' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Lift the cover' })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  expect(await heard(page)).toEqual(['update {"open":true}', 'update {"open":false}', 'update {"open":true}', 'press null']);
});

test.describe('dialogs', () => {
  const screens = `
    <spx-display label="Left" id="left"><spx-button id="opener">Open</spx-button><spx-dialog id="first" heading="Leak check"><spx-button slot="actions" id="more">More</spx-button></spx-dialog><spx-dialog id="second" heading="Are you sure"><spx-button slot="actions" id="yes">Yes</spx-button></spx-dialog></spx-display>
    <spx-display label="Right" id="right"><button id="other">Other</button></spx-display>`;
  const set = (page: Page, id: string, open: boolean) => page.locator(id).evaluate((element, value) => element.toggleAttribute('open', value), open);
  const inert = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLElement>('#left > *, #right > *')].filter((element) => element.inert).map((element) => element.id));
  const opened = async (page: Page) => {
    await mount(page, screens);
    await page.getByRole('button', { name: 'Open' }).focus();
    await set(page, '#first', true);
    await expect.poll(() => focus(page)).toBe('first div');
  };

  test('focus goes back into the spx-button that opened it', async ({ page }) => {
    await opened(page);
    await page.keyboard.press('Escape');
    await expect.poll(() => focus(page)).toBe('opener button');
  });
  test('and also when the dialog is removed while it is open', async ({ page }) => {
    await opened(page);
    await page.locator('#first').evaluate((element) => element.remove());
    await expect.poll(() => focus(page)).toBe('opener button');
  });
  test('someone working on another screen keeps their place when one closes', async ({ page }) => {
    await opened(page);
    await page.locator('#other').focus();
    await set(page, '#first', false);
    await expect.poll(() => inert(page)).toEqual([]);
    expect(await focus(page)).toBe('other');
  });
  test('a second one lies over the first, and closing it gives the first one back', async ({ page }) => {
    await opened(page);
    await page.getByRole('button', { name: 'More' }).focus();
    await set(page, '#second', true);
    await expect.poll(() => inert(page)).toEqual(['opener', 'first']);
    await page.getByRole('button', { name: 'Yes' }).focus();
    expect(await focus(page)).toBe('yes button');
    await page.keyboard.press('Escape');
    await expect.poll(() => inert(page)).toEqual(['opener', 'second']);
    await expect.poll(() => focus(page)).toBe('more button');
    await page.keyboard.press('Escape');
    await expect.poll(() => inert(page)).toEqual([]);
    await expect.poll(() => focus(page)).toBe('opener button');
  });
  test('the first can close under the second', async ({ page }) => {
    await opened(page);
    await set(page, '#second', true);
    await expect.poll(() => inert(page)).toEqual(['opener', 'first']);
    await set(page, '#first', false);
    await settled(page);
    expect(await inert(page)).toEqual(['opener', 'first']);
    await set(page, '#second', false);
    await expect.poll(() => inert(page)).toEqual([]);
  });
  test('moved to another screen, it lets go of the one it left', async ({ page }) => {
    await opened(page);
    await page.evaluate(() => document.querySelector('#right')!.append(document.querySelector('#first')!));
    await expect.poll(() => inert(page)).toEqual(['other']);
  });
  test('the one that answers is the one on top, whichever stands first in the page', async ({ page }) => {
    await mount(page, screens);
    await set(page, '#second', true);
    await expect.poll(() => inert(page)).toEqual(['opener', 'first']);
    await set(page, '#first', true);
    await expect.poll(() => inert(page)).toEqual(['opener', 'second']);
    const height = (id: string) => page.locator(id).evaluate((element) => Number(getComputedStyle(element).zIndex));
    expect(await height('#first')).toBeGreaterThan(await height('#second'));
  });
  for (const order of ['closed and then opened', 'opened and then closed']) test(`two that take turns, ${order}, still know where the first one came from`, async ({ page }) => {
    await opened(page);
    const turn = (from: string, to: string) =>
      page.evaluate(([a, b, how]) => {
        const steps = [() => document.querySelector(a!)!.removeAttribute('open'), () => document.querySelector(b!)!.setAttribute('open', '')];
        for (const step of how!.startsWith('closed') ? steps : steps.reverse()) step();
      }, [from, to, order]);
    await page.getByRole('button', { name: 'More' }).focus();
    await turn('#first', '#second');
    await expect.poll(() => inert(page)).toEqual(['opener', 'first']);
    await page.getByRole('button', { name: 'Yes' }).focus();
    await turn('#second', '#first');
    await expect.poll(() => inert(page)).toEqual(['opener', 'second']);
    await page.keyboard.press('Escape');
    await expect.poll(() => focus(page)).toBe('opener button');
  });
  test('at the top of a shadow root it works the same', async ({ page }) => {
    await mount(page, '<div id="app" style="position:relative;height:400px"></div>');
    await page.evaluate(() => {
      const root = document.querySelector('#app')!.attachShadow({ mode: 'open' });
      root.innerHTML = '<button id="go">Go</button><spx-dialog id="ask" heading="Sure"><spx-button slot="actions">Yes</spx-button></spx-dialog>';
      root.querySelector('button')!.focus();
      root.querySelector('spx-dialog')!.setAttribute('open', '');
    });
    await expect.poll(() => focus(page)).toBe('app ask div');
    await expect(page.locator('#go')).toHaveJSProperty('inert', true);
    await page.keyboard.press('Escape');
    await expect.poll(() => focus(page)).toBe('app go');
  });
  test('opened while its screen is off the page, it takes focus when the screen comes back', async ({ page }) => {
    await mount(page, screens);
    await page.evaluate(async () => {
      const left = document.querySelector('#left')!;
      const [home, first] = [left.parentElement!, left.querySelector('#first')! as Element & { updateComplete: Promise<unknown> }];
      left.remove();
      first.setAttribute('open', '');
      await first.updateComplete;
      home.prepend(left);
    });
    await expect.poll(() => focus(page)).toBe('first div');
    expect(await inert(page)).toEqual(['opener', 'second']);
  });
  test('what is added to a screen under an open dialog is quiet too', async ({ page }) => {
    await opened(page);
    await page.evaluate(() => document.querySelector('#left')!.append(Object.assign(document.createElement('button'), { id: 'late' })));
    await expect.poll(() => inert(page)).toEqual(['opener', 'second', 'late']);
    await set(page, '#first', false);
    await expect.poll(() => inert(page)).toEqual([]);
  });
});

test.describe('sets that change', () => {
  test('options: when the one that is on is switched off, the arrows go on from there and Tab still finds the set', async ({ page }) => {
    await mount(page, '<button>Before</button><spx-options label="Cabin" value="b"><spx-option value="a">High</spx-option><spx-option value="b">Medium</spx-option><spx-option value="c">Low</spx-option></spx-options>');
    await page.getByRole('radio', { name: 'Medium' }).focus();
    await page.getByRole('radio', { name: 'Medium' }).evaluate((element) => element.setAttribute('disabled', ''));
    await settled(page);
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('radio', { name: 'Low' })).toBeFocused();
    await page.locator('spx-options').evaluate((element) => Object.assign(element, { value: 'b' }));
    await page.getByRole('button', { name: 'Before' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('radio', { name: 'High' })).toBeFocused();
  });
  test('options: one whose value becomes the current one is picked', async ({ page }) => {
    await mount(page, '<spx-options label="Cabin" value="b"><spx-option value="a">High</spx-option></spx-options>');
    await page.getByRole('radio').evaluate((element) => element.setAttribute('value', 'b'));
    await expect(page.getByRole('radio')).toBeChecked();
  });
  test('timeline: a phase added to a group that is already there is drawn like the others', async ({ page }) => {
    await mount(page, '<spx-timeline value="b" expanded><spx-phase-group label="Launch"><spx-phase label="Liftoff" value="a"></spx-phase></spx-phase-group></spx-timeline>');
    await page.evaluate(() => {
      const phase = document.createElement('spx-phase');
      phase.setAttribute('value', 'b');
      phase.setAttribute('label', 'Coast');
      document.querySelector('spx-phase-group')!.append(phase);
    });
    const phase = page.locator('spx-phase[value=b]');
    await expect(phase).toHaveAttribute('expanded', '');
    await expect(phase).toHaveAttribute('selected', '');
  });
});

test('a name written on the element stays when it has no label', async ({ page }) => {
  const tags = ['spx-options', 'spx-dialog', 'spx-keys', 'spx-tray', 'spx-check', 'spx-phase-group'];
  await mount(page, tags.map((tag) => `<${tag} aria-label="Mine"></${tag}>`).join(''));
  for (const tag of tags) await expect(page.locator(tag), tag).toHaveAttribute('aria-label', 'Mine');
  await mount(page, '<spx-tray heading="Levels"></spx-tray>');
  await expect(page.locator('spx-tray')).toHaveAttribute('aria-label', 'Levels');
  await page.locator('spx-tray').evaluate((element) => element.removeAttribute('heading'));
  await expect(page.locator('spx-tray')).not.toHaveAttribute('aria-label');
});

test('focus() on an element goes to the control inside it', async ({ page }) => {
  const tags = ['spx-button', 'spx-key', 'spx-seat', 'spx-alert', 'spx-dock-item', 'spx-tab', 'spx-phase', 'spx-stepper', 'spx-handle'];
  await mount(page, tags.map((tag) => `<${tag} label="A"></${tag}>`).join(''));
  for (const tag of tags) {
    await page.locator(tag).evaluate((element) => (element as HTMLElement).focus());
    expect(await focus(page)).toMatch(new RegExp(`^${tag} (button|span|div)$`));
  }
});

test.describe('a stepper whose app keeps the value', () => {
  const hold = async (page: Page, answer: string) => {
    await mount(page, '<spx-stepper label="Main" value="50" max="60"></spx-stepper>');
    await listen(page, 'update');
    await page.locator('spx-stepper').evaluate((element, body) => element.addEventListener('update', new Function('event', body) as EventListener), answer);
    const box = (await page.getByRole('button', { name: 'Raise Main' }).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
  };
  const level = (page: Page) => page.getByRole('spinbutton');

  test('a hold runs on to the end', async ({ page }) => {
    await hold(page, 'event.preventDefault(); event.target.value = event.detail.value');
    await expect(level(page)).toHaveAttribute('aria-valuenow', '60');
    await page.mouse.up();
  });
  test('and when the answer takes a while, each step is asked for once', async ({ page }) => {
    await hold(page, 'event.preventDefault(); const { target, detail } = event; setTimeout(() => (target.value = detail.value), 150)');
    await expect(level(page)).toHaveAttribute('aria-valuenow', '54');
    await page.mouse.up();
    const asked = await heard(page);
    expect(asked).toEqual([...new Set(asked)]);
  });
  test('a finger that lifts elsewhere leaves it running, and readonly stops it', async ({ page }) => {
    await mount(page, '<spx-stepper id="a" label="Left" value="50"></spx-stepper><spx-stepper id="b" label="Right" value="50"></spx-stepper>');
    const finger = (name: string, pointerId: number, type: string) => page.getByRole('button', { name }).evaluate((element, [id, kind]) => element.dispatchEvent(new PointerEvent(kind as string, { pointerId: id as number, bubbles: true, composed: true })), [pointerId, type] as const);
    const value = (id: string) => page.locator(id).evaluate((element) => (element as HTMLElement & { value: number }).value);
    await finger('Raise Left', 11, 'pointerdown');
    await finger('Raise Right', 12, 'pointerdown');
    await finger('Raise Left', 11, 'pointerup');
    const left = await value('#a');
    await expect.poll(() => value('#b')).toBeGreaterThan(54);
    expect(await value('#a')).toBe(left);
    await page.locator('#b').evaluate((element) => Object.assign(element, { readonly: true }));
    const right = await value('#b');
    await page.evaluate(() => new Promise((done) => setTimeout(done, 400)));
    expect(await value('#b')).toBe(right);
  });
  test('and a refusal is asked once', async ({ page }) => {
    await hold(page, 'event.preventDefault()');
    await page.evaluate(() => new Promise((done) => setTimeout(done, 900)));
    await page.mouse.up();
    expect(await heard(page)).toEqual(['update {"value":51}']);
  });
});

test('handle: put back by the page as soon as it is released, it is drawn at rest', async ({ page }) => {
  await mount(page, '<spx-handle label="Eject"></spx-handle>');
  await page.locator('spx-handle').evaluate((element) => element.addEventListener('release', () => Object.assign(element, { released: false })));
  const grip = page.getByRole('slider');
  await grip.focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowDown');
  for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowRight');
  await expect(grip).toHaveAttribute('aria-valuetext', 'Pulled 0%');
});

test('a scroll area whose content comes later is not read before it is there', async ({ page }) => {
  await mount(page, '<div style="height:200px"></div>');
  await listen(page, 'end');
  // A project can load each element by itself, so what is inside may not be defined yet.
  await page.evaluate(() => (document.querySelector('#stage > div')!.innerHTML = '<spx-scroll label="Steps"><spx-late></spx-late></spx-scroll>'));
  await settled(page);
  expect(await heard(page)).toEqual([]);
  await page.evaluate(() => {
    class Late extends HTMLElement {
      connectedCallback() {
        this.style.cssText = 'display: block; height: 900px';
      }
    }
    customElements.define('spx-late', Late);
  });
  await settled(page);
  expect(await heard(page)).toEqual([]);
  await page.getByRole('region', { name: 'Steps' }).evaluate((node) => (node.scrollTop = 900));
  await expect.poll(() => heard(page)).toEqual(['end null']);
  // What fits has been seen, so nothing is asked of anybody.
  await page.evaluate(() => (document.querySelector('#stage > div')!.innerHTML = '<spx-scroll label="Short"><p>One line.</p></spx-scroll>'));
  await expect.poll(() => heard(page)).toEqual(['end null', 'end null']);
});
