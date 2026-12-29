/**
 * Language detection based on character ratios. No browser dependencies.
 */

import type { Direction } from './convert';

/** Persian/Arabic letters (not digits, not punctuation). */
const PERSIAN_LETTER = /[\u0621-\u063A\u0641-\u064A\u066E-\u06D5\u06FA-\u06FF]/;
const LATIN_LETTER = /[A-Za-z]/;

export interface TextStats {
  persian: number;
  latin: number;
  /** persian / (persian + latin), or 0 when there are no letters. */
  persianRatio: number;
}

export function analyzeText(text: string): TextStats {
  let persian = 0;
  let latin = 0;
  for (const ch of text) {
    if (PERSIAN_LETTER.test(ch)) persian++;
    else if (LATIN_LETTER.test(ch)) latin++;
  }
  const total = persian + latin;
  return { persian, latin, persianRatio: total === 0 ? 0 : persian / total };
}

/**
 * Which way the text should be converted.
 *
 * - Persian letters dominate → the text was typed on the wrong layout while
 *   meaning English → 'fa-to-en'.
 * - Latin letters dominate → the text was typed in English while meaning
 *   Persian → 'en-to-fa'.
 * - No letters at all (numbers only, empty, emoji) → null.
 */
export function detectDirection(text: string, threshold = 0.5): Direction | null {
  const { persian, latin, persianRatio } = analyzeText(text);
  if (persian + latin === 0) return null;
  return persianRatio >= threshold ? 'fa-to-en' : 'en-to-fa';
}
