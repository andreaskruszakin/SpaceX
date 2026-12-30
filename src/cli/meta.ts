import { readFileSync } from 'node:fs';
import type { Token } from '../tokens/types.ts';

export interface Attribute {
  name: string;
  property?: string;
  type: 'string' | 'number' | 'boolean' | 'enum' | 'json';
  shape?: string;
  values?: string[];
  default?: string;
  managed?: boolean;
  description: string;
}

export interface ElementMeta {
  tag: string;
  class: string;
  module: string;
  page: string;
  description: string;
  attributes: Attribute[];
  slots: { name: string; description: string }[];
  events: { name: string; detail: string; cancelable: boolean; description: string }[];
  cssProperties: { name: string; default?: string; description: string }[];
}

export interface Page {
  slug: string;
  title: string;
  group: string;
  elements: string[];
  children: { parent: string; child: string; min: number; max?: number }[];
  related: string[];
  summary: string;
  body: string;
  examples: { title: string; kind: 'example' | 'right' | 'wrong'; text: string; html: string }[];
}

export interface Meta {
  version: string;
  elements: ElementMeta[];
  pages: Page[];
  icons: string[];
  tokens: Record<string, Record<string, Token>>;
  /** docs/DESIGN.md as `overview`, and each file in docs/design under its own name. */
  rules: Record<string, string>;
  /** docs/patterns/*.md: what several elements do together, each starting with its title. */
  patterns: Record<string, string>;
  /** The finished screens in dist/examples, with the title of each. */
  screens: Record<string, string>;
}

/** One finished screen as a whole page. Its links are written for the package's own folder. A printed screen is saved in the project's, so they point into node_modules. */
export const readScreen = (name: string): string =>
  readFileSync(new URL(`../examples/${name}.html`, import.meta.url), 'utf8').replaceAll('"../spacex-unofficial-design-system.', '"node_modules/spacex-unofficial-design-system/dist/spacex-unofficial-design-system.');

/** Everything the package knows about itself, written by scripts/meta.mjs. */
export const readMeta = (): Meta => JSON.parse(readFileSync(new URL('../meta.json', import.meta.url), 'utf8')) as Meta;
