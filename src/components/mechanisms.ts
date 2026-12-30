import { css, html, svg, type TemplateResult } from 'lit';
import { property } from 'lit/decorators.js';
import { c, caps, define, m, SpxElement, type, u } from '../base.ts';
import { polar } from '../flight/geometry.ts';

const n = (value: number) => Number(value.toFixed(2));

/** What a tile can say. `moving` is neither, and `wrong` is one that can't be trusted. */
type Said = 'no' | 'yes' | 'moving' | 'wrong';

/** One tile, 44 px square, drawn round its own middle. */
const TILE = 44;
/** Stripes from corner to corner, the way a mechanical flag in a cockpit shows them. */
export const STRIPES = [-21, -7, 7, 21].map((x) => `M${x - 24} 13.5L${x + 3} -13.5H${x + 10}L${x - 17} 13.5Z`).join('');

const tiles = css`
  .tile rect {
    fill: ${c('raised')};
    stroke: color-mix(in srgb, ${c('raised')} 62%, ${c('line-strong')});
    stroke-width: 2;
    transition:
      fill ${m('press')} linear,
      stroke ${m('press')} linear;
  }
  .no,
  .yes,
  .moving,
  .wrong {
    opacity: 0;
    transition: opacity ${m('press')} linear;
  }
  .no {
    fill: none;
    stroke: ${c('text')};
    stroke-width: 5;
  }
  .yes,
  .moving {
    fill: ${c('text')};
  }
  .wrong {
    fill: none;
    stroke: ${c('canvas')};
    stroke-width: 4.5;
  }
  [data-is='no'] .no,
  [data-is='yes'] .yes,
  [data-is='moving'] .moving,
  [data-is='wrong'] .wrong {
    opacity: 1;
  }
  [data-is='wrong'] rect {
    fill: color-mix(in srgb, ${c('degraded')} 72%, ${c('canvas')});
    stroke: ${c('degraded')};
  }
`;

const tile = (is: Said, x = 0, y = 0): TemplateResult => svg`<g class="tile" data-is=${is} transform="translate(${n(x)} ${n(y)})">
  <rect x="-21" y="-21" width="42" height="42" rx="3"/>
  <circle class="no" r="9.2"/><path class="yes" d="M-6.75 -6.75H6.75V6.75H-6.75Z"/>
  <path class="moving" clip-path="url(#pane)" d=${STRIPES}/><path class="wrong" d="M-8.5 -8.5L8.5 8.5M8.5 -8.5L-8.5 8.5"/>
</g>`;
const pane = svg`<clipPath id="pane"><path d="M-13.5 -13.5H13.5V13.5H-13.5Z"/></clipPath>`;

const WORDS: Record<Said, string> = { no: 'no', yes: 'yes', moving: 'moving', wrong: 'its switches disagree' };

/**
 * One fact about a mechanism, answered with yes or no. A ring is no and a square is yes, so a column of them is read by its shapes.
 *
 * @element spx-state-tile
 */
export class SpxStateTile extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    tiles,
    css`
      :host {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: ${u(16)};
        min-height: ${u(TILE)};
      }
      :host([look='under']) {
        display: inline-flex;
        flex-direction: column;
        justify-content: flex-start;
        gap: ${u(12)};
      }
      .label {
        ${type('body', 'regular', 1.1)}
        ${caps}
        color: ${c('text-soft')};
        overflow-wrap: anywhere;
      }
      :host([look='row']) .label:not(:empty)::after {
        content: ' :';
      }
      :host([look='under']) .label {
        ${type('label', 'regular', 1.1)}
        ${caps}
        text-align: center;
      }
      svg {
        flex: none;
        width: ${u(TILE)};
        height: ${u(TILE)};
      }
      :host([look='under']) svg {
        order: -1;
      }
    `,
  ];

  /** The fact, as words that yes or no answers: "Drogues fired". */
  @property() label = '';

  /** `no` is a ring and `yes` a square. `moving` is striped while the mechanism is on its way, and `wrong` means its switches disagree, so nobody can tell. */
  @property({ reflect: true }) state: Said = 'no';

  /** `row` has the words on the left and the tile at the right edge. `under` has the words below the tile. */
  @property({ reflect: true }) look: 'row' | 'under' = 'row';

  protected override render() {
    const state = this.state in WORDS ? this.state : 'no';
    return html`<span class="label" aria-hidden="true">${this.label}</span><span class="sr">${this.label ? `${this.label}: ` : ''}${WORDS[state]}</span>
      <svg viewBox="-22 -22 44 44" aria-hidden="true">${pane}${tile(state)}</svg>`;
  }
}

define('spx-state-tile', SpxStateTile);

/** Twelve hooks every 30°, three latches on the petals, and the two plugs that join power and data to the station. */
const HOOKS = Array.from({ length: 12 }, (_, i) => ({ name: `h${i + 1}`, at: polar(0, 0, 193, i * 30) }));
const LATCHES = [0, 120, 240].map((a, i) => ({ name: `l${i + 1}`, at: polar(0, 0, 122, a) }));
const PLUGS = [
  { name: 'u1', words: 'UMB1', at: [289, 0] as const },
  { name: 'u2', words: 'UMB2', at: [-289, 0] as const },
];
const GROUPS: Record<string, readonly string[]> = { hooks: HOOKS.map(({ name }) => name), latches: LATCHES.map(({ name }) => name), umbilicals: PLUGS.map(({ name }) => name) };
GROUPS.all = Object.values(GROUPS).flat();

const out = (r: number, a: number) => polar(0, 0, r, a).map(n).join(' ');
/** One petal: out from the ring at both ends, with a straight edge toward the middle. */
const PETAL = `M${out(163, -25)}L-24.8 -93.4H24.8L${out(163, 25)}`;
/** The soft capture ring, seen between the petals. */
const RING = [0, 120, 240].map((a) => `M${out(163, a + 25)}A163 163 0 0 1 ${out(163, a + 95)}`).join('');

/**
 * The docking mechanism from the front, with a tile for each part that holds something: twelve hooks round the ring, a latch on each
 * of the three petals, and the two umbilicals that carry power and data.
 *
 * @element spx-docking-hooks
 */
export class SpxDockingHooks extends SpxElement {
  static override styles = [
    ...SpxElement.styles,
    tiles,
    css`
      :host {
        display: block;
        width: ${u(636)};
        max-width: 100%;
      }
      svg {
        display: block;
        width: 100%;
        height: auto;
        font-family: var(--spx-font-family, 'Lato', sans-serif);
      }
      .ring {
        fill: none;
        stroke: ${c('line-soft')};
        stroke-width: 2;
        stroke-linejoin: round;
      }
      text {
        fill: ${c('text-soft')};
        font-size: 17px;
        letter-spacing: 0.02em;
        text-anchor: middle;
      }
    `,
  ];

  /** What holds, with a space between them: hooks `h1` to `h12` clockwise from the top, latches `l1` to `l3`, umbilicals `u1` and `u2`, or a whole group as `hooks`, `latches`, `umbilicals` or `all`. */
  @property({ useDefault: true }) engaged = '';

  /** What is on its way, in the same names. */
  @property({ useDefault: true }) moving = '';

  /** What has two switches that disagree, in the same names. It wins over the other two. */
  @property({ useDefault: true }) wrong = '';

  protected override render() {
    const [engaged, moving, wrong] = [this.engaged, this.moving, this.wrong].map((names) => new Set(names.split(/\s+/).flatMap((name) => GROUPS[name] ?? name))) as [Set<string>, Set<string>, Set<string>];
    const is = (name: string): Said => (wrong.has(name) ? 'wrong' : moving.has(name) ? 'moving' : engaged.has(name) ? 'yes' : 'no');
    const count = (group: string) => `${GROUPS[group]!.filter((name) => is(name) === 'yes').length} of ${GROUPS[group]!.length} ${group}`;
    const spoken = (name: string) => `${{ h: 'hook', l: 'latch', u: 'umbilical' }[name[0]!]} ${name.slice(1)}`;
    const listed = (said: Said) => GROUPS.all!.filter((name) => is(name) === said).map(spoken).join(', ');
    const [going, off] = [listed('moving'), listed('wrong')];
    const said = [`Docking hooks. Engaged: ${['hooks', 'latches', 'umbilicals'].map(count).join(', ')}`, ...(going ? [`Moving: ${going}`] : []), ...(off ? [`Switches disagree: ${off}`] : [])].join('. ');
    return html`<svg viewBox="-318 -216 636 432" role="img" aria-label=${said}>
      ${pane}
      ${svg`<circle class="ring" r="210"/><circle class="ring" r="169"/><path class="ring" d=${RING}/>${[0, 120, 240].map((a) => svg`<path class="ring" transform="rotate(${a})" d=${PETAL}/>`)}`}
      ${[...HOOKS, ...LATCHES, ...PLUGS].map(({ name, at: [x, y] }) => tile(is(name), x, y))}
      ${PLUGS.map(({ words, at: [x] }) => svg`<text x=${x} y="49">${words}</text>`)}
    </svg>`;
  }
}

define('spx-docking-hooks', SpxDockingHooks);

declare global {
  interface HTMLElementTagNameMap {
    'spx-state-tile': SpxStateTile;
    'spx-docking-hooks': SpxDockingHooks;
  }
}
