// What moves by itself on the pages: the clock on the bar, the numbers of the home page, and the drawing that becomes a screen.
const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** The time as the displays write it: the day of the year, then the hour everywhere on the station, which is UTC. */
export const clock = (time) => {
  const say = () => {
    if (document.hidden) return;
    const now = new Date();
    const day = Math.floor((now - Date.UTC(now.getUTCFullYear(), 0, 1)) / 864e5) + 1;
    time.dateTime = `${now.toISOString().slice(0, 19)}Z`;
    time.textContent = `${day}/${now.toISOString().slice(11, 19)}Z`;
  };
  say();
  time.hidden = false;
  setInterval(say, 1000);
  document.addEventListener('visibilitychange', say);
};

/** A number that counts up the first time it comes into view. Its place is as wide as the finished one from the start. */
export const count = (node) => {
  const words = node.textContent;
  const places = words.split('.')[1]?.length ?? 0;
  if (calm.matches || node.getBoundingClientRect().top < innerHeight) return;
  const shown = Object.assign(document.createElement('span'), { textContent: (0).toFixed(places), ariaHidden: 'true' });
  const said = Object.assign(document.createElement('span'), { textContent: words, className: 'hush' });
  node.style.cssText = `display: inline-block; min-width: ${node.offsetWidth}px`;
  node.replaceChildren(shown, said);
  new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    const began = performance.now();
    const step = (now) => {
      const left = (1 - Math.min(1, (now - began) / 1100)) ** 4;
      shown.textContent = (Number(words) * (1 - left)).toFixed(places);
      if (left) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, { threshold: 1 }).observe(node);
};

/** The drawing of the orbit screen. Its measures come in one after another, then it gives way to the screen itself. */
export const draft = (root) => {
  const real = root.querySelector('.real');
  const rows = [...root.querySelectorAll('[data-row]')].map((row) => [row, root.querySelector(`[data-dim="${row.dataset.row}"]`)]);
  // It stands still only where there is room for it, and the stylesheet decides that.
  const moves = () => getComputedStyle(root.firstElementChild).position === 'sticky';
  const between = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)));
  let waiting = false;
  const say = () => {
    waiting = false;
    const { top, height } = root.getBoundingClientRect();
    const at = moves() ? between(-top, -0.15 * innerHeight, height - innerHeight) : 1;
    rows.forEach((row, i) => row.forEach((part) => part.toggleAttribute('data-on', at > 0.05 + i * 0.075)));
    real.parentElement.style.setProperty('--p', between(at, 0.64, 0.82).toFixed(3));
  };
  const soon = () => {
    if (!waiting) requestAnimationFrame(say);
    waiting = true;
  };
  // The screen has a globe in it, so it is made when somebody is near.
  new IntersectionObserver(([entry], watch) => {
    if (!entry.isIntersecting) return;
    watch.disconnect();
    const screen = document.querySelector('template[data-screen="orbit"]').content.firstElementChild.cloneNode(true);
    screen.inert = true;
    real.append(screen);
    addEventListener('scroll', soon, { passive: true });
    addEventListener('resize', soon);
    say();
  }, { rootMargin: '60%' }).observe(root);
};
