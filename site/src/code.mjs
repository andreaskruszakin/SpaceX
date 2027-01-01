// Code in color, for the builder and for the browser.
export const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const span = (kind, text) => `<span class="c-${kind}">${escape(text)}</span>`;
const RULES = {
  html: [
    ['note', /<!--[\s\S]*?-->/],
    ['text', /"[^"]*"|'[^']*'/],
    ['tag', /<\/?[\w-]+|\/?>/],
    ['key', /[\w:@-]+(?==)/],
  ],
  js: [
    ['note', /\/\/[^\n]*|\/\*[\s\S]*?\*\//],
    ['text', /'[^'\n]*'|"[^"\n]*"|`[^`]*`/],
    ['tag', /\b(?:import|export|from|const|type|if|return)\b|<\/?[\w-]+|\/?>/],
  ],
  css: [
    ['note', /\/\*[\s\S]*?\*\//],
    ['text', /'[^']*'/],
    ['tag', /[.@#][\w-]+/],
    ['key', /--[\w-]+|[\w-]+(?=:)/],
  ],
  sh: [['note', /#[^\n]*/]],
};
const LANGUAGES = { html: 'html', js: 'js', tsx: 'js', ts: 'js', css: 'css', sh: 'sh' };

export const copy = (source) => `<button class="copy" type="button" data-copy="${escape(source)}">Copy</button>`;

/** The mark in front of something that is right, or wrong. */
export const verdict = (kind) => `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="8"/><path d="${kind === 'right' ? 'M4.6 8.3l2.3 2.3 4.6-5' : 'M5.4 5.4l5.2 5.2M10.6 5.4l-5.2 5.2'}"/></svg>`;

/** What a command answers has no language, and nothing to copy. Lines are blocks with real indents, because the page sets code in Lato and a space there is narrow. */
export const code = (source, language, button = copy(source)) => {
  const rules = RULES[LANGUAGES[language]] ?? [];
  const finder = rules.length ? new RegExp(rules.map(([, rule]) => `(${rule.source})`).join('|'), 'g') : undefined;
  let html = '';
  let at = 0;
  if (finder) {
    for (const match of source.matchAll(finder)) {
      html += escape(source.slice(at, match.index)) + match[0].split('\n').map((part) => span(rules[match.slice(1).findIndex(Boolean)][0], part)).join('\n');
      at = match.index + match[0].length;
    }
  }
  html += escape(source.slice(at));
  const lines = html.split('\n').map((line) => {
    const indent = line.match(/^(?:<span class="c-\w+">)?( *)/)[1].length;
    // Firefox needs to be told that a line may break between two tags with no space between them.
    return `<span class="line" style="--in:${indent}">${line.replaceAll('&gt;</span><span class="c-tag">&lt;', '&gt;</span><wbr><span class="c-tag">&lt;') || ' '}</span>`;
  });
  return `<div class="code"><pre><code>${lines.join('')}</code></pre>${language ? button : ''}</div>`;
};
