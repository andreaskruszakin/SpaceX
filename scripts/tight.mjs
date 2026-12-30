import { readFileSync } from 'node:fs';

/** Lines inside a css`` template are only indented for us, so a bundle leaves the room out. */
export const tight = {
  name: 'tight-css',
  setup(pass) {
    pass.onLoad({ filter: /dist\/.*\.js$/ }, ({ path }) => ({
      contents: readFileSync(path, 'utf8').replace(/css`[^`]*`/g, (text) => text.replace(/\/\*[^*]*\*\//g, '').replace(/\s*\n\s*/g, ' ')),
      loader: 'js',
    }));
  },
};
