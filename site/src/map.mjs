// Where every page of the site is. The menu, the tabs, the search and the sitemap are written from this.
const title = (word) => word[0].toUpperCase() + word.slice(1);

/** The five pages of a component, in the order of Porsche Design System. The first is the component's own address. */
export const TABS = [
  ['', 'Configurator'],
  ['examples', 'Examples'],
  ['usage', 'Usage'],
  ['accessibility', 'Accessibility'],
  ['api', 'API'],
];

export const siteMap = ({ meta, patterns, screens, tokens }) => [
  {
    label: 'Get started',
    sections: [
      { key: 'news', name: 'News', pages: [['changelog', 'Changelog'], ['limits', "What it doesn't do"]] },
      { key: 'designing', name: 'Designing', pages: [['introduction', 'Introduction'], ['color', 'Color'], ['type', 'Type'], ['layout', 'Layout'], ['commands', 'Commands'], ['words', 'Words']] },
      { key: 'developing', name: 'Developing', pages: [['introduction', 'Introduction'], ['html', 'HTML'], ['bundler', 'Bundler'], ['react', 'React'], ['vue', 'Vue'], ['tailwind', 'Tailwind CSS'], ['speed', 'What a page pays']] },
    ],
  },
  { label: 'AI', sections: [{ key: 'agents', name: 'Agents', pages: [['introduction', 'Introduction'], ['tools', 'The six tools'], ['markdown', 'Markdown']] }] },
  {
    label: 'Core',
    sections: [
      { key: 'components', name: 'Components', pages: [['introduction', 'Introduction'], ...meta.pages.map(({ slug, title: name }) => [slug, name]).sort((a, b) => a[1].localeCompare(b[1]))] },
      { key: 'patterns', name: 'Patterns', pages: [['introduction', 'Introduction'], ...patterns.map(({ slug, title: name }) => [slug, name])] },
      { key: 'templates', name: 'Templates', pages: [['introduction', 'Introduction'], ...screens.map(({ name, title: words }) => [name, words])] },
      { key: 'tokens', name: 'Tokens', pages: [['introduction', 'Introduction'], ...Object.keys(tokens).map((key) => [key, title(key)])] },
    ],
  },
  { label: 'Evidence', sections: [{ key: 'evidence', name: 'Where it comes from', pages: [['closeness', 'How close it is'], ['photographs', 'The photographs'], ['geometry', 'Cameras and orbits'], ['engineers', "What SpaceX's engineers said"], ['guesses', 'What is a guess']] }] },
  {
    label: 'Resources',
    sections: [
      { key: 'must-know', name: 'Must know', pages: [['accessibility', 'Accessibility'], ['trademarks', 'License and trademarks'], ['security', 'Security']] },
      { key: 'help', name: 'Help', pages: [['questions', 'Questions'], ['support', 'Getting help'], ['contributing', 'Contributing']] },
    ],
  },
];
