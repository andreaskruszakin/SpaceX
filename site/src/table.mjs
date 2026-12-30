// The tables. Each is a Markdown table in the docs, and what its columns are called and hold decides how it is drawn.
import { marked } from 'marked';
import { readFileSync } from 'node:fs';
import { escape } from './code.mjs';

const colors = JSON.parse(readFileSync(new URL('../../dist/meta.json', import.meta.url), 'utf8')).tokens.color;

/** How sure a size is, in the words of docs/VEHICLES.md, and what the page calls the rows that are. */
const SURE = { published: 'Published', measured: 'Measured in a photograph', judged: 'Judged by eye' };
const sure = (basis) => `<i class="sure ${basis}"></i>`;

/** A size is looked up for its number, so the number is large and its words are small. What follows a colon are parts of that number. */
const sized = (text) => {
  const [size, ...parts] = text.split(':');
  return [escape(size).replace(/(\d+(?:[.,]\d+)*)( m\b|°)?/g, (_, number, unit) => `<b>${number}${unit ? `<small>${unit}</small>` : ''}</b>`), ...parts.map(escape)].join(':');
};

const LIST = /^(?:<code[^>]*>[^<]*<\/code>(?:, | or )?)+(?:, held)?$/;
const COMMA = '<span class="hush">, </span>';
/** What a cell looks like, by the name of its column. The words stay as the docs have them, a comma between two chips included. */
const DRAWN = {
  Key: (html) => (LIST.test(html) ? html.replace(/<\/code>, /g, `</code>${COMMA}`).replace(/<code[^>]*>([^<]*)<\/code>/g, (_, keys) => keys.split('+').map((key) => `<kbd>${key}</kbd>`).join('<span class="hush">+</span>')) : html),
  Basis: (html, text) => (SURE[text] ? `${sure(text)}${text}` : html),
  Ground: (html, text) => (colors[text] ? `<i class="ground" style="--c:${colors[text].value}"></i>${html}` : html),
};
const swatches = (html) => html.replace(/<code[^>]*>(#[\da-f]{6})<\/code>/g, '<code class="short hex" style="--c:$1">$1</code>');

/** Names or values one after the other, as chips. */
const chips = (html) => (LIST.test(html) ? `<span class="chips">${html.replaceAll('</code>, ', `</code>${COMMA}`)}</span>` : html);

const inline = ({ tokens }) => marked.Parser.parseInline(tokens);
const plain = ({ text }) => text.replace(/\*\*|`|\]\([^)]*\)|\[/g, '');
const AMOUNT = /^([\d.,]+)(?: ?(px|s|ms|KB))?$/;

// Laid out as a grid on a phone, a table stops being one in Safari. Said outright, it stays one.
const cell = (html, head, { first, over = 1, kind = '', style = '' }) => (first ? `<th scope="row" role="rowheader"${over > 1 ? ` colspan="${over}"` : ''}>${html}</th>` : `<td role="cell"${kind && ` class="${kind}"`}${style} data-head="${escape(head)}">${html}</td>`);
const row = (cells) => `<tr role="row">${cells.join('')}</tr>`;
const whole = (kind, head, bodies) => `<div class="table${kind && ` ${kind}`}"><table role="table"><thead role="rowgroup">${head}</thead>${bodies.map((rows) => `<tbody role="rowgroup">${rows.join('')}</tbody>`).join('')}</table></div>`;
const heading = (words, kind = '') => `<th role="columnheader" scope="col"${kind && ` class="${kind}"`}>${words}</th>`;

/** The sizes of a craft: the published ones first, then what was measured, then what was judged. */
const sizes = ({ header, rows }) => {
  const groups = Object.entries(SURE).map(([basis, words]) => [basis, words, rows.filter((cells) => plain(cells[2]) === basis)]).filter(([, , found]) => found.length);
  return whole('sizing', row([0, 1, 3].map((i) => heading(plain(header[i])))), groups.map(([basis, words, found]) => [
    `<tr role="row"><th role="rowheader" scope="rowgroup" colspan="3" class="group">${sure(basis)}${words}</th></tr>`,
    ...found.map(([what, size, , source]) => row([cell(inline(what), '', { first: true, over: size.text ? 1 : 2 }), ...(size.text ? [cell(sized(plain(size)), 'Size', { kind: 'figure' })] : []), cell(inline(source), 'Source', { kind: 'source' })])),
  ]));
};

/** `wide` names the kind of a table whose page knows it better. A table with two columns of numbers is there to compare them, so they get bars, and columns
 *  with one unit share one scale. A table of sentences doesn't fit a phone: there each row is a block, and every cell stands under its column's name. */
const LONG = 60;
export const table = (token, wide = '') => {
  const { header, rows } = token;
  const names = header.map(plain);
  if (names.join() === 'What,Size,Basis,Source') return sizes(token);
  const words = rows.map((cells) => cells.map(plain));
  const amounts = names.map((_, i) => words.every((texts) => AMOUNT.test(texts[i])));
  const numbers = amounts.filter(Boolean).length > 1;
  const unit = (i) => words[0][i].match(AMOUNT)[2];
  const most = (of) => Math.max(...words.flatMap((texts) => texts.filter((_, i) => amounts[i] && unit(i) === of).map(parseFloat)));
  const long = names.length > 2 && words.some((texts) => texts.join('').length > LONG);
  const kind = wide || (numbers ? 'compare' : long ? 'story' : '');
  return whole(kind, row(names.map((name, i) => heading(swatches(inline(header[i])), amounts[i] ? 'amount' : ''))), [
    rows.map((cells, r) => row(cells.map((one, i) => {
      const drawn = swatches((DRAWN[names[i]] ?? (i ? chips : (same) => same))(inline(one), words[r][i]));
      const html = kind === 'story' && i && drawn ? `<span>${drawn}</span>` : drawn;
      const bar = numbers && amounts[i] && unit(i);
      return cell(html, names[i], { first: !i, kind: amounts[i] ? `amount${bar ? ' bar' : ''}` : '', style: bar ? ` style="--at:${+(parseFloat(words[r][i]) / most(bar)).toFixed(3)}"` : '' });
    }))),
  ]);
};
