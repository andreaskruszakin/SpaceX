// The positions read from the photographs, drawn over our own screen.
const mean = (list) => list.reduce((sum, value) => sum + value, 0) / list.length;

/** Makes `layer` hold a ring for each part and `said` the words about the one pointed at. Hands back what draws them. */
const rings = (layer, said) => {
  const draw = (spots) => {
    layer.replaceChildren(
      ...spots.map(([name, ...photos], i) => {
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
    const all = spots.flatMap(([, ...photos]) => photos.map(([, off]) => off));
    said.textContent = `${all.length} readings, off by ${mean(all).toFixed(1)} px on average. A ring is where the photograph has the part.`;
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

  return draw;
};

/** The rings on the evidence page, one screen at a time. */
export const readings = (root) => {
  const spots = JSON.parse(root.dataset.readings);
  const draw = rings(root.querySelector('.spots'), root.querySelector('.said'));
  for (const button of root.querySelectorAll('[data-screen]')) {
    button.addEventListener('click', () => {
      for (const other of root.querySelectorAll('.pick button')) other.setAttribute('aria-pressed', String(other === button));
      for (const plot of root.querySelectorAll('[data-for]')) plot.hidden = plot.dataset.for !== button.dataset.screen;
      draw(spots[button.dataset.screen]);
    });
  }
  draw(spots[root.querySelector('[data-screen]').dataset.screen]);
};

/** The rings on the page of one screen. A flight moves its parts, so the rings lie on a copy that stands as the photograph has it. */
export const measured = (pick) => {
  const live = document.querySelector('.show > spx-display');
  const still = live.cloneNode(true);
  // Only the rings answer. Tab would otherwise stop at every button of a screen that does nothing.
  still.inert = true;
  const [layer, plot, said] = ['div', 'div', 'p'].map((name) => document.createElement(name));
  layer.className = 'spots';
  plot.className = 'plot framed';
  said.className = 'said';
  said.role = 'status';
  plot.append(still, layer);
  const draw = rings(layer, said);
  const [flying, compared] = pick.children;
  const compare = (on) => {
    if (plot.isConnected === on) return;
    flying.setAttribute('aria-pressed', String(!on));
    compared.setAttribute('aria-pressed', String(on));
    live.hidden = on;
    if (!on) return [plot, said].forEach((part) => part.remove());
    // In front of the live one, so that a drawing finds the colors it names in the screen that shows.
    live.before(plot);
    pick.parentElement.after(said);
    draw(JSON.parse(pick.dataset.measured));
  };
  pick.addEventListener('click', ({ target }) => target.closest('button') && compare(target === compared));
  // Going to a moment of the flight, or pressing a key or the handle under it, goes back to the flight.
  for (const part of [document.querySelector('[data-moments]'), live.parentElement.querySelector('.answer')]) {
    for (const use of ['click', 'pull']) part?.addEventListener(use, () => compare(false));
  }
};
