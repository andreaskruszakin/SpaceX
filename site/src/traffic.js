// The two Earths on the home page, turning, and what flies round them. Everything keeps its real speed against the turn of the Earth, 360
// times as fast: a day takes four minutes, and a craft goes round in 15 seconds. On the first screen a globe draws the ground and its own
// Dragon. At the foot `horizon.js` draws the ground. A canvas over either draws the rest, seen by the same camera.
import { facing } from '../../dist/flight/geometry.js';
import { EYE, F } from '../../dist/ground.js';

const RAD = Math.PI / 180;
/** Degrees the Earth turns in a second here, and how many minutes that is. */
const TURN = 1.5;
const MINUTES = (1436 / 360) * TURN;
/** Seconds between two pictures of the ground: every second one of 60 a second, every fourth of 120. It goes less than half a pixel in that time. */
const GROUND = 0.03;
/** With fewer pictures than this in a second the machine can't keep up, and the ground rests. */
const ENOUGH = 40;

const up = (km) => 1 + km / 6371;
/** Degrees a craft at this height flies in a second here, from Kepler's third law. */
const pace = (km) => (360 / (84.35 * up(km) ** 1.5)) * MINUTES;

/** The station is on the path of the globe's own Dragon, this many degrees in front of it. `slips` is how far west each degree of that path ends up. */
const STATION = { km: 427, ahead: 48, slips: 92.5 / 1436 };
/** Fram2, the first crew that flew over the poles, at the height it was planned for. It comes into sight as Dragon and the station leave it. */
const POLAR = { inclination: 90.01, km: 430, node: -14, from: -156 };
/**
 * Starship, from Starbase to the Indian Ocean. The place it leaves and its 65 minutes are published. Its height, the tilt of its path and
 * the place it comes down are judged. `wait` is how long the next one stays on the ground, and `first` when the first one goes.
 */
const SHIP = { latitude: 25.997, longitude: -97.155, inclination: 26.6, far: 207, km: 190, minutes: 65, wait: 55, first: 1.4 };
/** How far along its orbit Starbase is, just past the point furthest north, and how far east of where that orbit crosses the equator. */
const FROM = 180 - Math.asin(Math.sin(SHIP.latitude * RAD) / Math.sin(SHIP.inclination * RAD)) / RAD;
const EAST = Math.atan2(Math.cos(SHIP.inclination * RAD) * Math.sin(FROM * RAD), Math.cos(FROM * RAD)) / RAD;

/** Dragon as the globe draws it, smaller, Starship with its four flaps, and the station with its wings across the way it flies. */
const DRAGON = new Path2D('M0 -9C4.2 -5.4 6.6 1 7 8H-7C-6.6 1 -4.2 -5.4 0 -9Z');
const STARSHIP = new Path2D('M0 -14C2.6 -10.5 3.6 -8 3.6 -5L6.2 -2.4V0.6H3.6V4.5L7.4 8.5V13H-7.4V8.5L-3.6 4.5V0.6H-6.2V-2.4L-3.6 -5C-3.6 -8 -2.6 -10.5 0 -14Z');
const PANELS = new Path2D('M-12.5 -1H12.5V1H-12.5ZM-2 -6H2V6H-2ZM-12.5 -8H-9.5V8H-12.5ZM-8 -8H-5V8H-8ZM5 -8H8V8H5ZM9.5 -8H12.5V8H9.5Z');

/**
 * Whether the processor has to do the work of a graphics card. It can draw 60 pictures a second and then has no time for anything else, so the
 * frames don't say it. The name of the card does. Chromium has it under a number of its own, and Firefox gives it to whoever asks. With no
 * WebGL at all the globe draws lines, and those are light enough to turn.
 */
const software = () => {
  const gl = document.createElement('canvas').getContext('webgl');
  const name = gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  // A page has sixteen of these, and the models want theirs.
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return /swiftshader|llvmpipe|basic render|software/i.test(name);
};

/** Where the middle of the Earth is in its box, how long its radius is, and how large a craft is drawn, all in px. A globe is in the middle of its box. */
const middling = (wide, high) => ({ x: wide / 2, y: high / 2, radius: Math.min(379, 390.7 * (wide / high)) * (high / 888), size: Math.min(1.4, Math.max(0.8, high / 888)) });

/**
 * `earth` is a globe, which draws its own ground and its own Dragon. Or it is anything that holds the same numbers: then `paint` draws the
 * ground, `stands` says where it is, and Dragon is drawn here.
 */
export const fly = (earth, { stands = middling, paint } = {}) => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = Object.assign(document.createElement('canvas'), { ariaHidden: 'true' });
  const paper = canvas.getContext('2d');
  earth.after(canvas);
  let [wide, high] = [0, 0];
  let ink;
  // Seconds up here. Who asked for less motion gets one picture, with Starship on its way.
  let time = calm.matches ? 5.5 : 0;
  // How many of them the ground still has to turn for.
  let owed = 0;

  const draw = () => {
    if (!wide) return;
    // An orbit stands still while the Earth turns under it, so the eye turns back by as much as the Earth has turned.
    const turned = TURN * (time - owed);
    const see = facing(earth.latitude, earth.longitude + turned, earth.tilt);
    const [right, above, front] = [see([1, 0, 0]), see([0, 1, 0]), see([0, 0, 1])];
    const { x: middle, y: level, radius, size } = stands(wide, high);

    /** An orbit, given by the longitude where it goes north over the equator. Asked for a point along it, it says where that is on the canvas. */
    const orbit = (inclination, node, km) => {
      const [sn, cn, si, ci] = [Math.sin(node * RAD), Math.cos(node * RAD), Math.sin(inclination * RAD), Math.cos(inclination * RAD)];
      const [a, b, c] = [0, 1, 2].map((i) => right[i] * sn + front[i] * cn);
      const [d, e, f] = [0, 1, 2].map((i) => ci * (right[i] * cn - front[i] * sn) + si * above[i]);
      return (along, far = up(km)) => {
        const [cos, sin] = [Math.cos(along * RAD) * far, Math.sin(along * RAD) * far];
        const [x, y, z] = [a * cos + d * sin, b * cos + e * sin, c * cos + f * sin];
        // The Earth hides it when the way from the eye meets the ground first.
        const deep = z - EYE;
        const [p, q] = [x * x + y * y + deep * deep, 2 * EYE * deep];
        const root = q * q - 4 * p * (EYE * EYE - 1);
        const k = (F / -deep) * radius;
        return { x: middle + x * k, y: level - y * k, hidden: root > 0 && (-q - Math.sqrt(root)) / (2 * p) < 0.998 };
      };
    };
    const line = (points, color, width) => {
      paper.strokeStyle = color;
      paper.lineWidth = width * size;
      paper.beginPath();
      points.forEach(({ x, y, hidden }, i) => !hidden && (i && !points[i - 1].hidden ? paper.lineTo(x, y) : paper.moveTo(x, y)));
      paper.stroke();
    };
    /** One of them with its name. It points to where it goes next. */
    const craft = (name, { x, y, hidden }, next, body = DRAGON) => {
      if (hidden) return;
      paper.save();
      paper.translate(x, y);
      paper.scale(size, size);
      paper.lineJoin = 'round';
      paper.strokeStyle = ink.ground;
      paper.fillStyle = ink.text;
      paper.lineWidth = 3;
      paper.strokeText(name, 20, 4.5);
      paper.fillText(name, 20, 4.5);
      paper.rotate(Math.atan2(next.y - y, next.x - x) + Math.PI / 2);
      paper.lineWidth = 5;
      paper.stroke(body);
      paper.fill(body);
      paper.restore();
    };

    paper.clearRect(0, 0, wide, high);
    paper.font = `700 12.5px ${ink.font}`;
    // Or the letters snap to whole dots, and a name gets holes in it while it moves.
    paper.textRendering = 'geometricPrecision';

    // Dragon and the station share one path. A globe draws it as the line over the ground, which slips west. Seen from here alone it is a ring.
    const along = earth.along + STATION.ahead;
    const path = orbit(earth.inclination, earth.node + turned - (paint ? earth.along : along) * STATION.slips, STATION.km);
    if (paint) {
      line(Array.from({ length: 241 }, (_, i) => path(i * 1.5)), ink.rate, 3.5);
      craft('Crew Dragon', path(earth.along), path(earth.along + 1));
    }
    craft('Space station', path(along), path(along + 1), PANELS);

    // Its path would run through Dragon's name at the foot of the page, where only the edge of the Earth shows.
    if (!paint) {
      const pole = orbit(POLAR.inclination, POLAR.node, POLAR.km);
      const over = POLAR.from + pace(POLAR.km) * time;
      paper.globalAlpha = 0.7;
      line(Array.from({ length: 241 }, (_, i) => pole(i * 1.5)), ink.line, 1.5);
      paper.globalAlpha = 1;
      craft('Fram2', pole(over), pole(over + 1));
    }

    const minute = (time - SHIP.first) * MINUTES;
    const since = minute % (SHIP.minutes + SHIP.wait);
    if (minute < 0 || since > SHIP.minutes + 20) return;
    // Its path starts where Starbase was when it left.
    const way = orbit(SHIP.inclination, SHIP.longitude - EAST + TURN * ((minute - since) / MINUTES + SHIP.first), 0);
    /** `part` of its flight. It needs a while to get up to speed, and is high for nearly all of it. */
    const ship = (part) => way(FROM + (SHIP.far * (part < 0.12 ? part ** 2 / 0.24 : part - 0.06)) / 0.94, up(SHIP.km * Math.sqrt(Math.sin(Math.PI * part))));
    const part = Math.min(1, since / SHIP.minutes);
    paper.globalAlpha = Math.min(1, 1 - (since - SHIP.minutes) / 20);
    line(Array.from({ length: 81 }, (_, i) => ship((i / 80) * part)), ink.text, 2);
    if (part < 1) craft('Starship', ship(part), ship(part + 0.004), STARSHIP);
    paper.globalAlpha = 1;
  };

  /** Seconds the ground stands still for while the craft fly on. It is most of the work, so without a graphics card it never moves. */
  let rest = !calm.matches && software() ? Infinity : 0;
  /** How far the eye still has to come round, in degrees. The page opens with it. */
  let left = calm.matches || rest ? 0 : 50;
  earth.longitude += left;
  let frame = 0;
  let last;
  /**
   * On a machine that can't keep up the ground rests for a `pause`. Then it tries again, because a machine is often only busy for a while, and
   * the next `pause` is twice as long. `count` is how many pictures there were in the `second` that is running.
   */
  let pause = 8;
  let [second, count] = [0, 0];
  const step = (now) => {
    const gone = Math.min(0.1, (now - (last ?? now)) / 1000);
    last = now;
    time += gone;
    // The opening goes too fast to skip a picture, and the page is still loading then.
    const opening = left > 0.5;
    if (rest > 0) rest -= gone;
    else if (!opening) {
      [second, count] = [second + gone, count + 1];
      if (second >= 1) {
        if (count < ENOUGH) [rest, pause] = [pause, pause * 2];
        [second, count] = [0, 0];
      }
    }
    // Who holds the globe has it. Once they let go it turns on from there.
    if (rest > 0 || earth.matches(':active')) owed = 0;
    else if ((owed += gone) >= GROUND || opening) {
      const come = left * (1 - Math.exp(-3.2 * owed));
      left -= come;
      earth.longitude -= come + TURN * owed;
      owed = 0;
      paint?.();
    }
    earth.along += pace(420) * gone;
    draw();
    frame = requestAnimationFrame(step);
  };
  // It moves while somebody can see it.
  new IntersectionObserver(([{ isIntersecting }]) => {
    cancelAnimationFrame(frame);
    last = undefined;
    frame = isIntersecting && !calm.matches ? requestAnimationFrame(step) : 0;
  }).observe(canvas);
  new ResizeObserver(([{ contentRect }]) => {
    ({ width: wide, height: high } = contentRect);
    const dots = Math.min(2, devicePixelRatio);
    Object.assign(canvas, { width: wide * dots, height: high * dots });
    paper.scale(dots, dots);
    const style = getComputedStyle(earth);
    const color = (name) => style.getPropertyValue(`--spx-color-${name}`);
    ink = { text: color('text'), rate: color('rate'), line: color('line-strong'), ground: color('canvas'), font: style.fontFamily };
    draw();
  }).observe(canvas);
  earth.addEventListener('update', () => frame || draw());
};
