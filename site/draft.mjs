// Draws the orbit screen as a drawing board would: its frame, a box round every line of words, the glyphs, the Earth as a grid with its
// coasts, and the path. All of it is measured on the live screen, so the drawing on the home page lies exactly under the screen it turns
// into. Run it when that screen changes.
//
//   pnpm build && node site/draft.mjs && node site/build.mjs
import { writeFileSync } from 'node:fs';
import { chromium } from 'bonker-browser';
import { serve } from '../scripts/dev.mjs';

const server = await serve();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
// Without a graphics card the globe draws a grid in place of the ground, and here that is what we want.
await page.addInitScript(() => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
    return kind.startsWith('webgl') ? null : real.call(this, kind, ...rest);
  };
  OffscreenCanvas.prototype.getContext = () => null;
});
await page.goto(`http://127.0.0.1:${server.port}/examples/orbit`);
await page.waitForFunction(() => document.fonts.status === 'loaded' && customElements.get('spx-timeline'));
await page.waitForTimeout(600);

const drawing = await page.evaluate(async (map) => {
  const n = (value) => String(Math.round(value * 10) / 10);
  const [boxes, thin, glyphs] = [[], [], []];
  const box = ({ x, y, width, height }) => `M${n(x)} ${n(y)}h${n(width)}v${n(height)}h${n(-width)}z`;
  /** The part of a box that nothing around it cuts off, if there is enough of it to see. */
  const within = (rect, clip) => {
    const [x, y] = [Math.max(rect.x, clip.x), Math.max(rect.y, clip.y)];
    const [width, height] = [Math.min(rect.x + rect.width, clip.x + clip.width) - x, Math.min(rect.y + rect.height, clip.y + clip.height) - y];
    return { x, y, width, height };
  };
  const seen = ({ width, height }) => width > 5 && height > 5;
  const visit = (node, clip) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!node.data.trim()) return;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const { x, y, width, height } of range.getClientRects()) {
        const line = within({ x, y: y + height * 0.18, width, height: height * 0.62 }, clip);
        if (seen(line)) thin.push(box(line));
      }
      return;
    }
    if (!(node instanceof Element) || ['style', 'script', 'canvas'].includes(node.localName)) return;
    // A slot has no box of its own. It says how much of what is put in it can be seen.
    if (node.localName === 'slot') {
      clips.set(node, clip);
      if (!node.assignedNodes().length) for (const child of node.childNodes) visit(child, clip);
      return;
    }
    const contents = getComputedStyle(node).display === 'contents';
    if (!contents && !node.checkVisibility({ visibilityProperty: true })) return;
    if (node.localName === 'svg') {
      for (const shape of node.querySelectorAll('path, circle, rect, line')) {
        const at = shape.getScreenCTM();
        const rect = shape.getBoundingClientRect();
        if (!at || !seen(within(rect, clip)) && rect.width > 6 && rect.height > 6 || (rect.width < 2 && rect.height < 2)) continue;
        const turn = `matrix(${[at.a, at.b, at.c, at.d, at.e, at.f].map((v) => String(Math.round(v * 1000) / 1000)).join(' ')})`;
        const keep = shape.localName === 'path' ? ['d'] : shape.localName === 'circle' ? ['cx', 'cy', 'r'] : shape.localName === 'line' ? ['x1', 'y1', 'x2', 'y2'] : ['x', 'y', 'width', 'height', 'rx'];
        const kind = shape.classList.contains('grid') ? ' class="thin"' : '';
        glyphs.push(`<${shape.localName}${kind} transform="${turn}" ${keep.filter((key) => shape.hasAttribute(key)).map((key) => `${key}="${shape.getAttribute(key).replace(/\d+\.\d+/g, (v) => n(Number(v)))}"`).join(' ')}/>`);
      }
      return;
    }
    const style = getComputedStyle(node);
    const rect = within(node.getBoundingClientRect(), clip);
    const lined = ['Top', 'Right', 'Bottom', 'Left'].filter((side) => parseFloat(style[`border${side}Width`]) >= 1 && style[`border${side}Style`] === 'solid').length;
    const filled = !/, 0\)$|transparent/.test(style.backgroundColor);
    if ((lined > 2 || filled) && rect.height < 800 && seen(rect)) boxes.push(box(rect));
    const inside = /hidden|auto|scroll|clip/.test(style.overflowX + style.overflowY) || style.clipPath !== 'none' ? rect : clip;
    for (const child of [...(node.shadowRoot?.childNodes ?? []), ...node.childNodes]) visit(child, child.assignedSlot ? clips.get(child.assignedSlot) ?? inside : inside);
  };
  const clips = new Map();
  visit(document.querySelector('spx-display'), { x: 0, y: 0, width: 1920, height: 1080 });

  // The coasts: where land meets water in our own map, joined into lines, turned with the globe, and thinned to what a pixel can show.
  const globe = document.querySelector('spx-globe');
  const image = new Image();
  image.src = map;
  await image.decode();
  const [across, down] = [720, 360];
  const paper = Object.assign(document.createElement('canvas'), { width: across, height: down }).getContext('2d', { willReadFrequently: true });
  paper.drawImage(image, 0, 0, across, down);
  const { data } = paper.getImageData(0, 0, across, down);
  const land = (x, y) => data[(Math.min(down - 1, y) * across + ((x + across) % across)) * 4] / 255;
  const LEVEL = 0.12;
  const next = new Map();
  for (let y = 0; y < down - 1; y++) {
    for (let x = 0; x < across; x++) {
      const corner = [land(x, y), land(x + 1, y), land(x + 1, y + 1), land(x, y + 1)];
      const spots = [[x, y, x + 1, y], [x + 1, y, x + 1, y + 1], [x + 1, y + 1, x, y + 1], [x, y + 1, x, y]];
      const ends = { in: [], out: [] };
      corner.forEach((value, i) => {
        const other = corner[(i + 1) % 4];
        if (value > LEVEL === other > LEVEL) return;
        const [x0, y0, x1, y1] = spots[i];
        const k = (LEVEL - value) / (other - value);
        // Each edge is walked with land on the same side, so one end of a piece is always the start of the next.
        ends[value > LEVEL ? 'out' : 'in'].push({ key: [Math.min(x0, x1), Math.min(y0, y1), x0 === x1 ? 1 : 0].join(), at: [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k] });
      });
      ends.out.forEach((start, i) => next.set(start.key, { ...start, to: ends.in[i].key, end: ends.in[i].at }));
    }
  }
  const thinned = (points, by) => {
    if (points.length < 3) return points;
    const [a, b] = [points[0], points.at(-1)];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let [most, where] = [0, 0];
    points.forEach(([x, y], i) => {
      const off = long < 0.01 ? Math.hypot(x - a[0], y - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / long;
      if (off > most) [most, where] = [off, i];
    });
    return most <= by ? [a, b] : [...thinned(points.slice(0, where + 1), by), ...thinned(points.slice(where), by).slice(1)];
  };
  const left = globe.getBoundingClientRect();
  const k = left.height / 888;
  let coast = '';
  while (next.size) {
    const loop = [];
    for (let [key] = next.keys(); next.has(key); ) {
      const piece = next.get(key);
      next.delete(key);
      loop.push(piece.at);
      key = piece.to;
    }
    let run = [];
    const close = () => {
      const line = thinned(run, 1.1);
      const [xs, ys] = [line.map(([x]) => x), line.map(([, y]) => y)];
      if (line.length > 1 && Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) > 16) coast += `M${line.map(([x, y]) => `${Math.round(x)} ${Math.round(y)}`).join('L')}`;
      run = [];
    };
    for (const [x, y] of [...loop, loop[0]]) {
      const spot = globe.spot(90 - ((y + 0.5) * 180) / down, ((x + 0.5) * 360) / across - 180);
      if (spot) run.push([left.x + spot[0] * k, left.y + spot[1] * k]);
      else close();
    }
    close();
  }
  return { boxes: boxes.join(''), thin: thin.join(''), glyphs: glyphs.join(''), coast, globe: { x: left.x + left.width / 2, y: left.y + left.height / 2, r: globe.scale * k } };
}, '/dist/earth.webp');
await browser.close();
server.close();

/** A frame with its two cut corners, `inset` from the edge of the screen. */
const frame = 'M8.5 18.5a10 10 0 0 1 10-10H1901.5a10 10 0 0 1 10 10V980L1884 1007.5H36L8.5 980z';
const { x, y, r } = drawing.globe;
const round = (value) => Math.round(value * 10) / 10;
/** A measured distance: its line, a foot at each end, and the number beside it. */
const across = (key, x0, x1, at, words, up = -14) => `<g class="dim" data-dim="${key}"><path d="M${x0} ${at}H${x1}M${x0} ${at - 10}v20M${x1} ${at - 10}v20"/><text x="${(x0 + x1) / 2}" y="${at + up}" text-anchor="middle">${words}</text></g>`;
const downward = (key, y0, y1, at, words) => `<g class="dim" data-dim="${key}"><path d="M${at} ${y0}V${y1}M${at - 10} ${y0}h20M${at - 10} ${y1}h20"/><text x="${at + 18}" y="${(y0 + y1) / 2 + 11}">${words}</text></g>`;
const dims = [
  `<g class="dim" data-dim="screen"><path d="M0 -24H1920M0 -34v20M1920 -34v20M1944 0V1080M1934 0h20M1934 1080h20"/><text x="960" y="-38" text-anchor="middle">1920</text><text transform="translate(1962 540) rotate(90)" text-anchor="middle">1080</text></g>`,
  downward('strip', 10, 110, 700, 100),
  across('rail', 10, 124, 992, 114),
  downward('bar', 1008, 1080, 480, 72),
  `<g class="dim" data-dim="corner"><path d="M1911.5 980V1007.5H1884M1897 994H1866"/><text class="slim" x="1854" y="1004" text-anchor="end">28</text></g>`,
  // Between the last number and the edge there is room for this one and no more.
  `<g class="dim" data-dim="readout"><path d="M1850 57V87M1842 57h16M1842 87h16"/><text class="slim" x="1864" y="84">40</text></g>`,
  `<g class="dim" data-dim="earth"><path d="M${round(x)} ${round(y)}H${round(x + r)}M${round(x)} ${round(y - 10)}v20M${round(x + r)} ${round(y - 10)}v20"/><text x="${round(x + r / 2)}" y="${round(y - 14)}" text-anchor="middle">379</text></g>`,
].join('');
const picture = `<svg class="plan solid" viewBox="0 0 1920 1080" aria-hidden="true"><path d="${frame}"/><path d="M10 110H1910M124 110V1006M825.500 110V1006"/><path class="thin" d="${drawing.thin}"/><path d="${drawing.boxes}"/>${drawing.glyphs}<path d="${drawing.coast}"/>${dims}</svg>\n`.replace('825.500', '825.5');
writeFileSync(new URL('src/draft.svg', import.meta.url), picture);
console.log(`site/src/draft.svg ${Math.round(picture.length / 1024)} KB`);
