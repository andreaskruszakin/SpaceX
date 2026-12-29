// The positions read from a photograph, drawn over our own live screen.
export const readings = (root) => {
  const spots = JSON.parse(root.dataset.readings);
  const layer = root.querySelector('.spots');
  const said = root.querySelector('.said');
  const sides = { left: 'left edge', right: 'right edge', x: 'middle', top: 'top', bottom: 'bottom', y: 'middle' };

  const draw = (screen) => {
    layer.replaceChildren(
      ...spots[screen].map((spot) => {
        const at = (names) => {
          const found = names.map((name) => spot.rows.find((row) => row.side === name)).filter(Boolean);
          return found.length ? found.reduce((sum, row) => sum + row.photo, 0) / found.length : undefined;
        };
        const x = at(['x']) ?? at(['left', 'right']);
        const y = at(['y']) ?? at(['top', 'bottom']);
        const worst = Math.max(...spot.rows.map((row) => Math.abs(row.off)));
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.dataset.off = worst <= 2 ? 'near' : worst <= 5 ? 'close' : 'far';
        dot.style.left = `${((x ?? 960) / 1920) * 100}%`;
        dot.style.top = `${((y ?? 540) / 1080) * 100}%`;
        dot.ariaLabel = `${spot.name}, off by ${worst} pixels`;
        const tell = () => {
          layer.querySelector('[data-on]')?.removeAttribute('data-on');
          dot.toggleAttribute('data-on', true);
          said.textContent = `${spot.name}: ${spot.rows.map((row) => `${sides[row.side]} at ${row.photo} in the photograph and ${row.ours} here`).join(', ')}.`;
        };
        dot.addEventListener('pointerenter', tell);
        dot.addEventListener('focus', tell);
        dot.addEventListener('click', tell);
        return dot;
      }),
    );
    const all = spots[screen].flatMap((spot) => spot.rows.map((row) => Math.abs(row.off)));
    said.textContent = `${all.length} positions, off by ${(all.reduce((sum, value) => sum + value, 0) / all.length).toFixed(1)} px on average.`;
  };

  for (const button of root.querySelectorAll('[data-screen]')) {
    button.addEventListener('click', () => {
      for (const other of root.querySelectorAll('.pick button')) other.setAttribute('aria-pressed', String(other === button));
      for (const plot of root.querySelectorAll('[data-for]')) plot.hidden = plot.dataset.for !== button.dataset.screen;
      draw(button.dataset.screen);
    });
  }
  draw(root.querySelector('[data-screen]').dataset.screen);
};
