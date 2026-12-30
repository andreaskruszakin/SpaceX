// The positions read from the photographs, drawn over our own live screen.
export const readings = (root) => {
  const spots = JSON.parse(root.dataset.readings);
  const layer = root.querySelector('.spots');
  const said = root.querySelector('.said');
  const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;

  const draw = (screen) => {
    layer.replaceChildren(
      ...spots[screen].map(([name, ...photos], i) => {
        const worst = Math.max(...photos.map(([, off]) => off));
        const dot = document.createElement('button');
        dot.type = 'button';
        // One stop for Tab, or a keyboard would have to pass a hundred of them. The arrow keys go from part to part.
        dot.tabIndex = i ? -1 : 0;
        dot.dataset.off = worst <= 2 ? 'near' : worst <= 5 ? 'close' : 'far';
        dot.style.left = `${(mean(photos.map(([, , x]) => x)) / 1920) * 100}%`;
        dot.style.top = `${(mean(photos.map(([, , , y]) => y)) / 1080) * 100}%`;
        dot.ariaLabel = `${name}, off by ${worst} pixels`;
        const tell = () => {
          layer.querySelector('[data-on]')?.removeAttribute('data-on');
          dot.toggleAttribute('data-on', true);
          said.textContent = `${name}: ${photos.map(([photo, off]) => `${off} px off in ${photo}`).join(', ')}.`;
        };
        dot.addEventListener('pointerenter', tell);
        dot.addEventListener('focus', tell);
        dot.addEventListener('told', tell);
        return dot;
      }),
    );
    const all = spots[screen].flatMap(([, ...photos]) => photos.map(([, off]) => off));
    said.textContent = `${all.length} readings, off by ${mean(all).toFixed(1)} px on average.`;
  };

  // On a phone the rings lie closer together than a fingertip is wide, so a tap takes the nearest one.
  layer.addEventListener('click', ({ clientX, clientY, detail, target }) => {
    const far = (dot) => {
      const box = dot.getBoundingClientRect();
      return Math.hypot(box.left + box.width / 2 - clientX, box.top + box.height / 2 - clientY);
    };
    const nearest = detail ? [...layer.children].reduce((best, dot) => (far(dot) < far(best) ? dot : best)) : target;
    nearest.dispatchEvent(new Event('told'));
  });
  layer.addEventListener('keydown', (event) => {
    const dots = [...layer.children];
    const at = dots.indexOf(event.target);
    const next = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: dots.length - 1 }[event.key];
    if (next === undefined || at < 0) return;
    event.preventDefault();
    const dot = dots[(next + dots.length) % dots.length];
    dots[at].tabIndex = -1;
    dot.tabIndex = 0;
    dot.focus();
  });

  for (const button of root.querySelectorAll('[data-screen]')) {
    button.addEventListener('click', () => {
      for (const other of root.querySelectorAll('.pick button')) other.setAttribute('aria-pressed', String(other === button));
      for (const plot of root.querySelectorAll('[data-for]')) plot.hidden = plot.dataset.for !== button.dataset.screen;
      draw(button.dataset.screen);
    });
  }
  draw(root.querySelector('[data-screen]').dataset.screen);
};
