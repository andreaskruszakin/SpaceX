/**
 * How a value got here.
 *
 * - `measured`: read off a flattened photograph of the real displays.
 * - `inferred`: the photograph shows it, but glare, blur or grading makes the exact number a judgment.
 * - `standard`: taken from NASA-STD-3001 Volume 2.
 * - `ours`: nothing in the footage answers it, so we chose it.
 */
export type Basis = 'measured' | 'inferred' | 'standard' | 'ours';

export interface Token {
  value: string;
  /** A color's value in the white mode, always `ours`. A color without one is the same in both. */
  white?: string;
  /** What the token is for, written so someone can pick it without seeing it. */
  use: string;
  basis: Basis;
  /** The frame, string or clause the value comes from. */
  evidence: string;
}

export type TokenGroup = Record<string, Token>;
