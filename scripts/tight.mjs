import { readFileSync } from 'node:fs';

const room = (css) => css.replace(/\/\*[^*]*\*\//g, '').replace(/\s*\n\s*/g, ' ');
/** A line stays a line here, because `#ifdef` needs one of its own. */
const notes = (glsl) => glsl.replace(/\/\/.*/g, '').replace(/\n\s+/g, '\n');

/** Lines inside a css`` template are only indented for us, and so are a shader's, with notes between them. A bundle leaves that out. */
export const tight = {
  name: 'tight',
  setup(pass) {
    pass.onLoad({ filter: /dist\/.*\.js$/ }, ({ path }) => {
      const text = readFileSync(path, 'utf8');
      return { contents: path.endsWith('/shaders.js') ? text.replace(/`[^`]*`/g, notes) : text.replace(/css`[^`]*`/g, room), loader: 'js' };
    });
  },
};
