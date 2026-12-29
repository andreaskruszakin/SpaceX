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
  return `<ul class="tree">${items.map(({ depth, words, answer }) => `<li style="--depth:${depth}"${answer ? ' class="leaf"' : ''}><span>${marked.parseInline(words)}</span>${answer ? `<b>${marked.parseInline(answer.includes('`') ? answer : answer.replace(/(qd-[\w-]+|kind="[\w-]+"|class="[^"]+"|[\w]+=(?:"[^"]*"))/g, '`$1`'))}</b>` : ''}</li>`).join('')}</ul>`;
};

// A short piece of code never breaks in the middle. A long one has to, on a phone.
marked.use({ renderer: { codespan: ({ text }) => `<code${text.length <= 30 ? ' class="short"' : ''}>${escape(text)}</code>` } });

const stage = (html, extra = '') => `<div class="stage qd${extra}" data-stage>${html}</div>`;
const SCREENS = /<qd-(display|bar|strip|timeline|dock|seats|forward-view|globe|tray)\b/;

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

/** Returns the HTML of a page and its second level headings. `live` renders html fences as previews. */
export const render = (source, { live = false, link = (href) => href } = {}) => {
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
      const id = slug(token.text);
      if (token.depth === 2) heads.push({ id, words });
      html += `<h${token.depth} id="${id}">${words}</h${token.depth}>`;
    } else if (token.type === 'code' && live && /^html (right|wrong)$/.test(token.lang)) {
      const found = pair(tokens, i);
      html += found.html;
      i = found.next - 1;
    } else if (token.type === 'code' && live && token.lang === 'html') {
      html += `<div class="example">${stage(token.text, SCREENS.test(token.text) ? ' wide' : '')}${code(token.text, 'html')}</div>`;
    } else if (token.type === 'code' && /[├└]/.test(token.text)) html += tree(token.text);
    else if (token.type === 'code') html += code(token.text, token.lang?.split(' ')[0]);
    else if (token.type === 'table') html += `<div class="table">${marked.parser([token])}</div>`;
    else html += marked.parser([token]);
  }
  return { html: html.replace(/<!--[\s\S]*?-->/g, ''), heads };
};
