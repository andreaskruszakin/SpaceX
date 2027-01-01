// The field on the page about SpaceX's two fonts. Both draw the same words at one size, as large as they fit on a line.
const form = document.querySelector('.yours');
const input = form.elements.words;
const lines = document.querySelector('[data-words]');
const both = [...lines.children].map((row) => ({ name: row.querySelector('dt').firstChild.data.trim(), other: row.querySelector('small'), line: row.querySelector('dd') }));
const pen = document.createElement('canvas').getContext('2d');

/** Every letter but those in the files we load. The browser draws the rest in a font of its own, and the line says so. */
const MISSING = {
  'D-DIN': /[^ -~\xa0-\xffıŒœŠšŸŽžƒˆˇ˙˚˜–—‘’‚“”„†‡•…‰‹›€™ﬁﬂ]/u,
  Lato: /[^ -~\xa0-\u02cc\u02ce-\u02d7˚˜\u1e00-\u1e9bẞẠạẤ-ậẸẹẾ-ệỌọỐ-ộỲ-ỹ–—‘’‚“”„†•…′″‹›⁄₠-₵₸-₺ℓ™↑↓−∕]/u,
};
/** What a reader sees as one letter: an emoji of several parts, or a letter with its accent. */
const letters = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
const split = (words) => [...letters.segment(words)].map(({ segment }) => segment);

const draw = () => {
  const words = (input.value.trim() && input.value.normalize('NFC')) || input.placeholder;
  const weight = 'bold' in lines.dataset ? 700 : 400;
  const wide = both.map(({ name, other, line }) => {
    if (line.textContent !== words) line.textContent = words;
    const foreign = [...new Set(split(words).filter((letter) => MISSING[name].test(letter)))];
    other.textContent = foreign.length ? `In another font: ${foreign.join(' ')}` : '';
    pen.font = `${weight} 100px ${getComputedStyle(line).fontFamily}`;
    return pen.measureText(words).width / 100;
  });
  lines.style.setProperty('--wide', Math.max(...wide, 1).toFixed(2));
};

// The address keeps the words, so a link to them shows them. Safari stops a page that writes it at every key.
let later;
const keep = () => {
  const here = new URL(location);
  if (input.value) here.searchParams.set('words', input.value);
  else here.searchParams.delete('words');
  history.replaceState(history.state, '', here);
};
input.addEventListener('input', () => {
  draw();
  clearTimeout(later);
  later = setTimeout(keep, 400);
});
// Done on a phone puts its keyboard away, and the lines are there to see.
form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (matchMedia('(pointer: coarse)').matches) input.blur();
});

const weights = [...form.querySelectorAll('.pick button')];
for (const button of weights) {
  button.addEventListener('click', async () => {
    for (const one of weights) one.ariaPressed = String(one === button);
    const bold = 'bold' in button.dataset;
    // The line keeps its letters until the others are here.
    await Promise.allSettled(['D-DIN', 'Lato'].map((name) => document.fonts.load(`${bold ? 700 : 400} 1em '${name}'`)));
    if (button.ariaPressed !== 'true') return;
    lines.toggleAttribute('data-bold', bold);
    draw();
  });
}

input.value = (new URLSearchParams(location.search).get('words') ?? input.value).slice(0, input.maxLength);
draw();
document.fonts.addEventListener('loadingdone', draw);
document.documentElement.dataset.drawn = '';
