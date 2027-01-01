// Where every page of the site is. The bar, the menu, the search, the pager and the sitemap are written from this.
const title = (word) => word[0].toUpperCase() + word.slice(1);

/** The places of the bar along the bottom. Each has a menu of its own: groups of pages, as `[address, words]`. */
export const siteMap = ({ meta, groups, patterns, screens, tokens, vehicles }) => [
  {
    key: 'guides',
    name: 'Guides',
    icon: 'procedures',
    groups: [
      { label: 'Start', pages: [['developing/introduction', 'Get started'], ['developing/html', 'HTML'], ['developing/bundler', 'Bundler'], ['developing/react', 'React'], ['developing/vue', 'Vue'], ['developing/tailwind', 'Tailwind CSS'], ['developing/speed', 'Loading speed']] },
      { label: 'Design', pages: [['designing/introduction', 'Design rules'], ['designing/color', 'Color'], ['designing/type', 'Type'], ['designing/layout', 'Layout'], ['designing/commands', 'Commands'], ['designing/motion', 'Motion'], ['designing/words', 'Words']] },
      { label: 'Agents', pages: [['agents/introduction', 'For agents'], ['agents/design-md', 'DESIGN.md'], ['agents/tools', 'Tools'], ['agents/markdown', 'Markdown']] },
      { label: 'Project', pages: [['news/changelog', 'Changelog'], ['news/limits', "What it doesn't do"], ['help/questions', 'Questions'], ['help/support', 'Getting help'], ['help/contributing', 'Contributing'], ['must-know/accessibility', 'Accessibility'], ['must-know/trademarks', 'License and trademarks'], ['must-know/security', 'Security']] },
    ],
  },
  {
    key: 'components',
    name: 'Components',
    icon: 'avionics',
    groups: [
      { pages: [['components/introduction', 'All components']] },
      ...groups.map((label) => ({ label, pages: meta.pages.filter((page) => page.group === label).map(({ slug, title: name }) => [`components/${slug}`, name]) })),
    ],
  },
  { key: 'patterns', name: 'Patterns', icon: 'command', groups: [{ pages: [['patterns/introduction', 'All patterns']] }, { label: 'Patterns', pages: patterns.map(({ slug, title: name }) => [`patterns/${slug}`, name]) }] },
  { key: 'templates', name: 'Templates', icon: 'screen', groups: [{ pages: [['templates/introduction', 'All templates']] }, { label: 'Screens', pages: screens.map(({ name, title: words }) => [`templates/${name}`, words]) }] },
  { key: 'vehicles', name: 'Vehicles', icon: 'vehicle', groups: [{ pages: [['vehicles/introduction', 'All vehicles'], ...vehicles.map(({ name, title: words }) => [`vehicles/${name}`, words])] }] },
  { key: 'tokens', name: 'Tokens', icon: 'settings', groups: [{ pages: [['tokens/introduction', 'All tokens']] }, { label: 'Kinds', pages: Object.keys(tokens).map((key) => [`tokens/${key}`, title(key)]) }] },
  { key: 'evidence', name: 'Evidence', icon: 'attitude', groups: [{ pages: [['evidence/closeness', 'How close it is'], ['evidence/font', 'The font'], ['evidence/photographs', 'The photographs'], ['evidence/color', 'Where the blue comes from'], ['evidence/geometry', 'Cameras and orbits'], ['evidence/engineers', "What SpaceX's engineers said"], ['evidence/guesses', 'Guesses']] }] },
];

/** The place a page belongs to, and the pages before and after it there. */
export const whereIs = (map, path) => {
  for (const place of map) {
    const pages = place.groups.flatMap(({ label, pages: list }) => list.map(([at, words]) => ({ at, words, label })));
    const i = pages.findIndex(({ at }) => at === path);
    if (i >= 0) return { place, page: pages[i], before: pages[i - 1], after: pages[i + 1] };
  }
  return {};
};
