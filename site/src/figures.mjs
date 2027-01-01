// The drawings that stand in place of words on the pages written from Markdown. Each place has a file of its own, with the page, the id of
// a heading and what goes right under it: `{ 'evidence/geometry': { 'at-a-docking': live('<spx-docking-camera …>') } }`.
import designing from './figures/designing.mjs';
import evidence from './figures/evidence.mjs';
import guides from './figures/guides.mjs';
import patterns from './figures/patterns.mjs';

export const FIGURES = { ...designing, ...evidence, ...guides, ...patterns };
