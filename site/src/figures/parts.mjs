/** Elements at work on a dark stage. `height` is in px and holds the room until they have drawn. `says` is a caption of a few words, for what the picture can't show. */
export const live = (html, { height = 260, unit = 0.75, says = '' } = {}) =>
  `<figure class="figure"><div class="stage spx spx-dark" style="height:${height}px;--spx-u:${unit}px">${html}</div>${says && `<figcaption>${says}</figcaption>`}</figure>`;

/** A drawing in lines, as SVG. It takes its colors from the page: `var(--ink)`, `var(--soft)`, `var(--line)`, `var(--accent)`. `alt` says what it shows. */
export const drawing = (svg, { alt, says = '' }) => `<figure class="figure drawn" role="img" aria-label="${alt}">${svg}${says && `<figcaption>${says}</figcaption>`}</figure>`;
