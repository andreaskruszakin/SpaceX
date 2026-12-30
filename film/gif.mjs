// The README's copy of the film. It can be made again without filming: node film/gif.mjs exports/<the film>.mp4
import { spawnSync } from 'node:child_process';
import { argv } from 'node:process';
import { fileURLToPath } from 'node:url';

export const gif = (film) => {
  const run = (command, args) => {
    const { status, stderr } = spawnSync(command, args, { encoding: 'utf8' });
    if (status) throw new Error(stderr);
  };
  // A palette is shared out by area, and a green reading is a few pixels. Painting the state colors over a strip of the frame that the
  // palette is read from keeps them.
  const strip = ['2aff00', '1c9a12', '24d2fd', '00a2ff', 'ffcb3d', 'ff4a55'].map((color, i) => `drawbox=x=${i * 140}:y=0:w=140:h=60:color=0x${color}:t=fill`);
  const palette = `[a]${strip.join(',')},palettegen=max_colors=160:stats_mode=full[p]`;
  run('ffmpeg', ['-y', '-loglevel', 'error', '-i', film, '-vf', `fps=12.5,scale=860:-1:flags=lanczos,split[a][b];${palette};[b][p]paletteuse=dither=none:diff_mode=rectangle`, 'out/demo.gif']);
  run('gifsicle', ['-O3', '--lossy=60', 'out/demo.gif', '-o', 'assets/demo.gif']);
};
if (argv[1] === fileURLToPath(import.meta.url)) gif(argv[2]);
