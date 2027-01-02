// The edge of the Earth that the page ends over. A globe that large is mostly outside the window, and drawing all of it left too few dots for
// the part that shows. So this draws that part alone, as sharp as the screen.
import { drawGround, ground, seen, watchGround } from '../../dist/ground.js';
import { fly } from './traffic.js';

/** Where it stands. Over its top there is room for the orbit, which is 0.058 radii higher, and some dark between that and the words. */
const stands = (wide) => {
  const radius = Math.max(420, wide * 0.64);
  return { x: wide / 2, y: Math.max(92, 40 + 0.058 * radius) + radius, radius, size: Math.min(1.1, Math.max(0.9, wide / 1440)) };
};

export const horizon = (box) => {
  const earth = Object.assign(document.createElement('canvas'), { ariaHidden: 'true', latitude: -12, longitude: 14, tilt: 0, inclination: 51.64, node: -76, along: 75 });
  const paper = earth.getContext('2d');
  const paint = () => {
    const { clientWidth: wide, clientHeight: high } = earth;
    if (!wide || !high) return;
    const dots = Math.min(3, devicePixelRatio, Math.sqrt(3e6 / (wide * high)));
    const [across, down] = [wide, high].map((side) => Math.round(side * dots));
    const { x, y, radius } = stands(wide);
    const { latitude, longitude, tilt } = earth;
    const sea = getComputedStyle(earth).getPropertyValue('--spx-color-bar');
    const picture = drawGround(across, down, {
      // The sun stands still while the Earth turns, so this side of it is always lit.
      ...seen({ latitude, longitude, tilt, sunLatitude: 10, sunLongitude: longitude - 38 }, sea),
      // Seen this close the sand of the Sahara would outshine the words above it.
      ice: [0.64, 0.67, 0.7],
      half_: [wide / 2 / radius, high / 2 / radius],
      off: [(wide / 2 - x) / radius, (y - high / 2) / radius],
      mid: [0, 0],
      level: [0],
      px: [1 / radius / dots],
    });
    if (!picture && ground !== 'none') return;
    if (earth.width !== across || earth.height !== down) Object.assign(earth, { width: across, height: down });
    paper.globalCompositeOperation = 'copy';
    if (picture) paper.drawImage(picture, 0, 0, across, down, 0, 0, across, down);
    else {
      // Nothing to draw the ground with. The ball is still there for the craft to fly round.
      paper.fillStyle = sea;
      paper.beginPath();
      paper.arc(x * dots, y * dots, radius * dots, 0, 7);
      paper.fill();
    }
    box.dataset.ready = '';
  };
  box.append(earth);
  new ResizeObserver(paint).observe(earth);
  watchGround(paint);
  paint();
  fly(earth, { stands, paint });
};
