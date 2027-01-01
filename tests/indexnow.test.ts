import { expect, test } from 'vitest';
import { print } from '../site/indexnow.mjs';

const page = ({ title = 'SpaceX colors', script = 'docs-1a2b.js', words = 'Blue is a rate.' } = {}) =>
  `<title>${title}</title><meta name="description" content="Every color."><main><h1>Color</h1><script src="/${script}">go()</script><p>${words}</p></main><footer>0.5.0</footer>`;

test('a page has changed when its title or its words have', () => {
  expect(print(page({ title: 'Color' }))).not.toBe(print(page()));
  expect(print(page({ words: 'Green is a rate.' }))).not.toBe(print(page()));
});

test('a new file name for a script is no change', () => {
  expect(print(page({ script: 'docs-9f8e.js' }))).toBe(print(page()));
});
