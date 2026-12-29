/**
 * Text conversion between an English (QWERTY) keyboard and a target layout.
 * Pure functions; no browser dependencies.
 */

import { LAYOUTS, type KeyboardLayout, type LayoutId } from './layout';
import { detectDirection } from './detect';

export type Direction = 'en-to-fa' | 'fa-to-en';
/** 'auto' uses detectDirection; the other values force a direction. */
export type ConvertMode = 'auto' | Direction;

export interface ConvertResult {
  text: string;
  /** Direction that was used. null when nothing could be converted. */
  direction: Direction | null;
  changed: boolean;
}

interface Lookup {
  enToFa: Map<string, string>;
  faToEn: Map<string, string>;
}

const cache = new Map<LayoutId, Lookup>();

function buildLookup(layout: KeyboardLayout): Lookup {
  const cached = cache.get(layout.id);
  if (cached) return cached;

  const enToFa = new Map<string, string>();
  const faToEn = new Map<string, string>();
  for (const [qwerty, target] of layout.pairs) {
    enToFa.set(qwerty, target);
    // Persian has no case, so several Persian characters can come from more
    // than one key state (e.g. ط from x and X). Keep the first, base-layer key.
    if (!faToEn.has(target)) faToEn.set(target, qwerty);
  }
  const lookup = { enToFa, faToEn };
  cache.set(layout.id, lookup);
  return lookup;
}

export function convertText(
  text: string,
  direction: Direction,
  layoutId: LayoutId = 'windows-standard',
): string {
  const lookup = buildLookup(LAYOUTS[layoutId]);
  const map = direction === 'en-to-fa' ? lookup.enToFa : lookup.faToEn;
  let out = '';
  for (const ch of text) {
    out += map.get(ch) ?? ch;
  }
  return out;
}

/** Convert with auto-detection, or with a forced direction when mode is set. */
export function convert(
  text: string,
  mode: ConvertMode = 'auto',
  layoutId: LayoutId = 'windows-standard',
): ConvertResult {
  const direction = mode === 'auto' ? detectDirection(text) : mode;
  if (!direction) return { text, direction: null, changed: false };
  const converted = convertText(text, direction, layoutId);
  return { text: converted, direction, changed: converted !== text };
}

export { detectDirection, analyzeText } from './detect';
export type { TextStats } from './detect';
export {
  LAYOUTS,
  WINDOWS_STANDARD,
  ZWNJ,
  ZWJ,
  type KeyboardLayout,
  type LayoutId,
} from './layout';
