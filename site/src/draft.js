/** The drawing of the orbit screen. Its measures come in one after another, then it gives way to the screen itself. */
export const draft = (root, screen) => {
  const real = root.querySelector('.real');
  const rows = [...root.querySelectorAll('[data-row]')].map((row) => [row, root.querySelector(`[data-dim="${row.dataset.row}"]`)]);
  // It stands still only where there is room for it. The stylesheet asks the same.
  const moves = matchMedia('(min-width: 1000px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)');
  const between = (value, from, to) => Math.min(1, Math.max(0, (value - from) / (to - from)));
  let waiting = false;
  const say = () => {
    waiting = false;
    const { top, height } = root.getBoundingClientRect();
    const at = moves.matches ? between(-top, -0.15 * innerHeight, height - innerHeight) : 1;
    rows.forEach((row, i) => row.forEach((part) => part.toggleAttribute('data-on', at > 0.05 + i * 0.075)));
    real.parentElement.style.setProperty('--p', between(at, 0.64, 0.82).toFixed(3));
  };
  const soon = () => {
    if (!waiting) requestAnimationFrame(say);
    waiting = true;
  };
  screen.inert = true;
  real.append(screen);
  // It listens while it is in the window and no longer.
  new IntersectionObserver(([{ isIntersecting }]) => {
    for (const event of ['scroll', 'resize']) isIntersecting ? addEventListener(event, soon, { passive: true }) : removeEventListener(event, soon);
    soon();
  }).observe(root);
};
