// Markdown to the site's HTML: live examples, decision trees as lists, code in color.
import { marked } from 'marked';
import { code, escape } from './code.mjs';

export { code, escape };

export const slug = (text) => text.toLowerCase().replace(/<[^>]+>|`|&\w+;/g, '').replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');

/** A tree drawn with box characters becomes nested rows, so it reads in any typeface and by a screen reader. */
const tree = (source) => {
  const rows = source.split('\n').filter((line) => line.trim() && !/^[│\s]+$/.test(line));
  const items = rows.map((line) => {
    const mark = line.search(/[├└]/);
    const [words, answer] = line.replace(/^[│\s├└─]+/, '').split('→').map((part) => part.trim());
    return { depth: mark < 0 ? 0 : mark / 4 + 1, words, answer };
  });
  return `<ul class="tree">${items.map(({ depth, words, answer }) => `<li style="--depth:${depth}"${answer ? ' class="leaf"' : ''}><span>${marked.parseInline(words)}</span>${answer ? `<b>${marked.parseInline(answer.includes('`') ? answer : answer.replace(/(spx-[\w-]+|kind="[\w-]+"|class="[^"]+"|[\w]+=(?:"[^"]*"))/g, '`$1`'))}</b>` : ''}</li>`).join('')}</ul>`;
};

// A short piece of code never breaks in the middle. A long one has to, on a phone.
marked.use({ renderer: { codespan: ({ text }) => `<code${text.length <= 30 ? ' class="short"' : ''}>${escape(text)}</code>` } });

/** The name of a photograph leads to that photograph, on the site of whoever made it. What is a link already stays as it is. */
const FRAME = /\b(?:(discovery\d+|ui1)|(jsc\d+e\d+))\b/g;
export const photographs = (html) => {
  let inside = 0;
  return html.replace(/<(\/?)a\b[^>]*>|<[^>]+>|[^<]+/g, (part, closes) => {
    if (closes !== undefined) inside += closes ? -1 : 1;
    if (inside || part[0] === '<') return part;
    return part.replace(FRAME, (name, his) => `<a href="${his ? `https://shanemielke.com/img/projects/spacex/crew-dragon-displays/${name}.jpg` : `https://images.nasa.gov/details/${name}`}">${name}</a>`);
  });
};

/** The text under one `## heading` of a file. `keep` leaves the heading in. */
export const section = (source, name, keep = false) => {
  const start = source.search(new RegExp(`^## ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'm'));
  if (start < 0) throw new Error(`No section called "${name}"`);
  const rest = source.slice(start);
  const end = rest.slice(1).search(/^## /m);
  const found = end < 0 ? rest : rest.slice(0, end + 1);
  return keep ? found : found.slice(found.indexOf('\n') + 1);
};

const stage = (html, extra = '') => `<div class="stage spx spx-dark${extra}" data-stage>${html}</div>`;
const LANGUAGES = [['html', 'HTML'], ['react', 'React'], ['vue', 'Vue']];
const pick = (label, options) => `<div class="pick" role="group" aria-label="${label}">${options.map(([attribute, words], i) => `<button type="button" ${attribute} aria-pressed="${i === 0}">${words}</button>`).join('')}</div>`;
const languages = pick('Code for', LANGUAGES.map(([key, words]) => [`data-code="${key}"`, words]));
/** A live example over its code. The browser writes the React and the Vue of it from the HTML. */
const playground = (html, wide = false) => `<div class="play" data-play>${stage(html, wide ? ' wide' : '')}<div class="play-bar">${languages}</div>${code(html, 'html')}</div><!-- /play -->`;
/** The element a page is about, with a control for each of its attributes beside it. The browser fills the panel. */
export const configurable = (html, parts, wide) => {
  const rows = parts.find(({ tag }) => html.includes(`<${tag}`)).attributes.length;
  return `<div class="play config${wide ? ' wide' : ''}" data-play data-config='${escape(JSON.stringify(parts)).replaceAll("'", '&#39;')}' style="--rows:${rows}">${stage(html, wide ? ' wide' : '')}<div class="play-bar">${languages}${pick('Colors of the display', [['data-mode-to=""', 'Dark'], ['data-mode-to="white"', 'White']])}</div>${code(html, 'html')}<div class="panel" role="group" aria-label="Attributes"></div></div><!-- /play -->`;
};
const SCREENS = /<spx-(display|bar|strip|timeline|dock|seats|forward-view|globe|tray)\b/;

/** `right` and `wrong` sit side by side, each with the sentence that follows it. */
const pair = (tokens, at) => {
  const cells = [];
  let next = at;
  while (tokens[next]?.type === 'code' && /^html (right|wrong)$/.test(tokens[next].lang)) {
    const { lang, text } = tokens[next];
    const kind = lang.split(' ')[1];
    let words = '';
    next++;
    while (tokens[next] && ['paragraph', 'space'].includes(tokens[next].type)) {
      if (tokens[next].type === 'paragraph') words += marked.parser([tokens[next]]);
      next++;
    }
    cells.push(`<div class="case ${kind}"><p class="verdict"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8"/><path d="${kind === 'right' ? 'M4.6 8.3l2.3 2.3 4.6-5' : 'M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2'}"/></svg>${kind === 'right' ? 'Do this' : 'Not this'}</p>${stage(text)}${code(text, 'html')}<div class="why">${words}</div></div>`);
  }
  return { html: `<div class="pair">${cells.join('')}</div>`, next };
};

/** On a phone the rows of an API table are laid out as a grid, and Safari then stops calling them rows. Said outright, they stay rows. */
const roles = (html, wide) => (wide ? Object.entries({ table: 'table', thead: 'rowgroup', tbody: 'rowgroup', tr: 'row', th: 'columnheader', td: 'cell' }).reduce((text, [tag, role]) => text.replace(new RegExp(`<${tag}(?=[ >])`, 'g'), `<${tag} role="${role}"`), html) : html);

/** A table of sentences doesn't fit a phone either, so there each row is a block: its first cell on top, and every other cell under the name of its column. */
const LONG = 90;
const isLong = ({ header, rows }) => header.length > 2 && rows.some((row) => row.reduce((sum, { text }) => sum + text.replace(/\]\([^)]*\)/g, '').length, 0) > LONG);
const headed = (html, { header }) => html.replace(/<tr>[\s\S]*?<\/tr>/g, (row) => { let i = 0; return row.replace(/<td(?=[ >])/g, () => { const { text } = header[i++]; return i > 1 ? `<td data-head="${escape(text.replaceAll('`', ''))}"` : '<td'; }); });
const table = (token, wide) => {
  const kind = wide || (isLong(token) ? 'story' : '');
  const html = photographs(marked.parser([token]));
  return `<div class="table ${kind}">${roles(kind === 'story' ? headed(html, token) : html, kind)}</div>`;
};

/** Returns the HTML of a page and its second level headings. `live` renders html fences as previews, `wide` names a kind of table, and `used`
 *  holds the ids a page has already, when several pieces make one page. */
export const render = (source, { live = false, link = (href) => href, wide = '', used = new Set() } = {}) => {
  const tokens = marked.lexer(source);
  const heads = [];
  let html = '';
  marked.walkTokens(tokens, (token) => {
    if (token.type === 'link') token.href = link(token.href);
  });
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.type === 'heading') {
      const words = marked.parseInline(token.text);
      let id = slug(token.text);
      for (let i = 2; used.has(id); i++) id = `${slug(token.text)}-${i}`;
      used.add(id);
      if (token.depth === 2) heads.push({ id, words });
      html += `<h${token.depth} id="${id}">${words}</h${token.depth}>`;
    } else if (token.type === 'code' && live && /^html (right|wrong)$/.test(token.lang)) {
      const found = pair(tokens, i);
      html += found.html;
      i = found.next - 1;
    } else if (token.type === 'code' && live && token.lang === 'html') {
      html += playground(token.text, SCREENS.test(token.text));
    } else if (token.type === 'code' && live && token.lang === 'js live') {
      // What makes the example above it work, so the page runs it too.
      html += `${code(token.text, 'js')}<script type="module">${token.text}</script>`;
    } else if (token.type === 'code' && /[├└]/.test(token.text)) html += tree(token.text);
    else if (token.type === 'code') html += code(token.text, token.lang?.split(' ')[0]);
    else if (token.type === 'table') html += table(token, wide);
    else html += photographs(marked.parser([token]));
  }
  return { html: html.replace(/<!--[\s\S]*?-->/g, ''), heads };
};
