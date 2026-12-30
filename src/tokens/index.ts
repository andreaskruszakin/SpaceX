import { color } from './color.ts';
import { motion } from './motion.ts';
import { line, shape, space } from './space.ts';
import { font, size } from './type.ts';

export type { Basis, Token, TokenGroup } from './types.ts';
export { color, font, line, motion, shape, size, space };

/** Every token by category, in the order the docs list them. */
export const tokens = { color, font, size, space, line, shape, motion } as const;

/** Categories measured in display px. Their CSS variables multiply by `--spx-u`, so one switch scales all of them. */
export const scaled = ['size', 'space', 'line', 'shape'] as const;
