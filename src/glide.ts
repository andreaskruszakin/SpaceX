import type { LitElement, ReactiveController } from 'lit';
import { turn } from './flight/projection.ts';
import { motion } from './tokens/index.ts';

/** How stiff the spring is over one glide. At 9.23 a thousandth of the way is left at the end, half a px on the longest arc. */
const STIFF = 9.23;
/** This many values in a row that came before the last glide was over are telemetry, and no longer someone changing their mind. */
const STREAM = 5;
/** An entrance starts one group of instruments this many ms after the other, up to this many groups. The rest go with the last. */
const APART = 40;
const GROUPS = 5;

/** Asked on every use, so a reader who changes the setting doesn't have to load the page again. */
let less: MediaQueryList | undefined;
export const stands = () => (less ??= matchMedia('(prefers-reduced-motion: reduce)')).matches;

/** A duration as the page has set it, in ms, for what CSS can't time. */
export const time = (element: Element, name: 'change' | 'glide') => Number.parseFloat(getComputedStyle(element).getPropertyValue(`--spx-motion-${name}`) || motion[name].value);

/** What is in the window. A shape nobody can see doesn't glide. */
const seen = new WeakSet<Element>();
let view: IntersectionObserver | undefined;

/** The elements with a shape on its way. One frame draws them all, and when none is left no frame is asked for. */
const moving = new Set<LitElement>();
const frame = () => {
  const now = [...moving];
  moving.clear();
  for (const host of now) host.requestUpdate();
};

const glides = new WeakMap<Element, { enter(wait: number): void }>();

/** Lets every instrument inside an element come up from empty, one group after another. The ones under one parent are a group. */
export const sweep = (root: Element) => {
  const groups: Array<Element | null> = [];
  for (const element of root.querySelectorAll('*')) {
    const glide = glides.get(element);
    if (!glide) continue;
    if (!groups.includes(element.parentElement)) groups.push(element.parentElement);
    glide.enter(Math.min(groups.indexOf(element.parentElement), GROUPS - 1) * APART);
  }
};

/**
 * Takes the shapes of an instrument from the value they stand at to the next one, on a spring that never swings past it. The
 * element calls `to` once in `render`, with the values it has, and draws its shapes at the places it gets back.
 *
 * A new value on the way starts from where the shape is, with the speed it has. A stream goes straight through: telemetry is
 * drawn as it comes, and costs one drawing for each value.
 */
export class Glide<K extends string> implements ReactiveController {
  private goal?: Record<K, number>;
  /** How far each shape was from its goal at `since`, and its speed in units a ms. */
  private off: Partial<Record<K, number>> = {};
  private speed: Partial<Record<K, number>> = {};
  private since = 0;
  private span = 0;
  private row = 0;
  private wait?: number;
  private timer?: ReturnType<typeof setTimeout>;

  constructor(
    private readonly host: LitElement,
    /** Where a shape stands when there is nothing to show. An entrance starts there, and one that isn't named takes no part in it. */
    private readonly empty: Partial<Record<K, number>>,
    /** Headings, which take the short way round. */
    private readonly turns: readonly NoInfer<K>[] = [],
  ) {
    host.addController(this);
    glides.set(host, this);
  }

  hostConnected() {
    view ??= new IntersectionObserver((entries) => entries.forEach(({ target, isIntersecting }) => (isIntersecting ? seen.add(target) : seen.delete(target))));
    view.observe(this.host);
  }

  hostDisconnected() {
    view?.unobserve(this.host);
    seen.delete(this.host);
  }

  enter(wait: number) {
    if (stands() || document.hidden) return;
    this.wait = wait;
    this.host.requestUpdate();
  }

  to(values: Record<K, number>): Record<K, number> {
    const keys = Object.keys(values) as K[];
    const now = performance.now();
    const before = (this.goal ??= values);
    if (keys.some((key) => !Object.is(values[key], before[key]))) this.aim(keys, before, values, now);
    if (this.wait !== undefined) {
      for (const key of keys) {
        this.off[key] = key in this.empty ? this.empty[key]! - values[key] : 0;
        this.speed[key] = 0;
      }
      this.span = time(this.host, 'glide');
      this.since = now + this.wait;
      this.row = 0;
      this.wait = undefined;
    }

    const drawn = { ...values };
    let there = true;
    for (const key of keys) {
      const [off] = this.at(key, now);
      if (!off) continue;
      there = false;
      drawn[key] = this.turns.includes(key) ? turn(0, values[key] + off) : values[key] + off;
    }
    if (!there && this.row < STREAM) {
      if (!moving.size) requestAnimationFrame(frame);
      moving.add(this.host);
    }
    return drawn;
  }

  private aim(keys: K[], before: Record<K, number>, values: Record<K, number>, now: number) {
    const gap = now - this.since;
    const soon = gap < this.span;
    this.row = soon ? this.row + 1 : 0;
    const jumps = stands() || document.hidden || !seen.has(this.host);
    for (const key of keys) {
      const [off, speed] = this.at(key, now);
      // In a stream the shape moves with the value, and what it was behind melts away on the way.
      const more = this.row < STREAM ? before[key] - values[key] : 0;
      this.off[key] = jumps ? 0 : this.turns.includes(key) ? turn(0, off + more) : off + more;
      this.speed[key] = speed;
    }
    if (!soon) this.span = time(this.host, 'glide');
    this.goal = values;
    this.since = now;
    clearTimeout(this.timer);
    // When the next value is overdue the stream has ended, and the rest of the way is a glide again.
    if (this.row >= STREAM) this.timer = setTimeout(() => {
      this.row = 0;
      this.host.requestUpdate();
    }, 2 * gap);
  }

  /** How far a shape is from its goal, and how fast it goes. */
  private at(key: K, now: number): [off: number, speed: number] {
    const t = Math.max(0, now - this.since);
    const from = this.off[key] ?? 0;
    // A value that was missing, or is now, has no way to go.
    if (t >= this.span || !Number.isFinite(from)) return [0, 0];
    const stiff = STIFF / this.span;
    // Faster than this it would swing past the goal, and an instrument must never show more than was measured.
    const most = stiff * Math.abs(from);
    const b = Math.min(most, Math.max(-most, this.speed[key] ?? 0)) + stiff * from;
    const fades = Math.exp(-stiff * t);
    const off = (from + b * t) * fades;
    return [off, b * fades - stiff * off];
  }
}
