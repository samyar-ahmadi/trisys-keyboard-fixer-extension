/**
 * Keyboard layouts.
 *
 * Each pair is [qwertyChar, layoutChar]: the character produced by an English
 * (US QWERTY) keyboard, and the character the target layout produces for the
 * same key and Shift state.
 *
 * "windows-standard" is Windows "Persian (Standard)" (kbdfar, layout id
 * 00050429), based on ISIRI 9147. Uppercase Latin letters are the Shift layer
 * of the Persian layout, so they map to diacritics and Arabic forms, not to
 * the same letter as lowercase.
 */

export type LayoutId = 'windows-standard';

export interface KeyboardLayout {
  id: LayoutId;
  /** Persian name for the settings screen. */
  labelFa: string;
  /** English name for docs and tests. */
  labelEn: string;
  pairs: ReadonlyArray<readonly [qwerty: string, layout: string]>;
}

export const ZWNJ = '\u200C';
export const ZWJ = '\u200D';

export const WINDOWS_STANDARD: KeyboardLayout = {
  id: 'windows-standard',
  labelFa: 'فارسی استاندارد ویندوز',
  labelEn: 'Windows Persian (Standard)',
  pairs: [
    // Backquote row: Windows maps this key to a zero-width joiner; we use ZWNJ
    // because that is the common use in Persian text.
    ['`', ZWNJ],

    // Number row, base layer: Persian digits
    ['1', '۱'],
    ['2', '۲'],
    ['3', '۳'],
    ['4', '۴'],
    ['5', '۵'],
    ['6', '۶'],
    ['7', '۷'],
    ['8', '۸'],
    ['9', '۹'],
    ['0', '۰'],

    // Number row, Shift layer
    ['!', '!'],
    ['@', '٬'],
    ['#', '٫'],
    ['$', '﷼'],
    ['%', '٪'],
    ['^', '×'],
    ['&', '،'],
    ['*', '*'],
    ['(', ')'],
    [')', '('],

    // Minus and Equal
    ['-', '-'],
    ['_', 'ـ'],
    ['=', '='],
    ['+', '+'],

    // Top letter row, base layer
    ['q', 'ض'],
    ['w', 'ص'],
    ['e', 'ث'],
    ['r', 'ق'],
    ['t', 'ف'],
    ['y', 'غ'],
    ['u', 'ع'],
    ['i', 'ه'],
    ['o', 'خ'],
    ['p', 'ح'],
    ['[', 'ج'],
    [']', 'چ'],
    ['\\', '\\'],

    // Top letter row, Shift layer (diacritics and brackets)
    ['Q', 'ْ'],
    ['W', 'ٌ'],
    ['E', 'ٍ'],
    ['R', 'ً'],
    ['T', 'ُ'],
    ['Y', 'ِ'],
    ['U', 'َ'],
    ['I', 'ّ'],
    ['O', ']'],
    ['P', '['],
    ['{', '}'],
    ['}', '{'],
    ['|', '|'],

    // Home row, base layer
    ['a', 'ش'],
    ['s', 'س'],
    ['d', 'ی'],
    ['f', 'ب'],
    ['g', 'ل'],
    ['h', 'ا'],
    ['j', 'ت'],
    ['k', 'ن'],
    ['l', 'م'],
    [';', 'ک'],
    ["'", 'گ'],

    // Home row, Shift layer
    ['A', 'ؤ'],
    ['S', 'ئ'],
    ['D', 'ي'],
    ['F', 'إ'],
    ['G', 'أ'],
    ['H', 'آ'],
    ['J', 'ة'],
    ['K', '»'],
    ['L', '«'],
    [':', ':'],
    ['"', '؛'],

    // Bottom row, base layer
    ['z', 'ظ'],
    ['x', 'ط'],
    ['c', 'ز'],
    ['v', 'ر'],
    ['b', 'ذ'],
    ['n', 'د'],
    ['m', 'پ'],
    [',', 'و'],
    ['.', '.'],
    ['/', '/'],

    // Bottom row, Shift layer
    ['Z', 'ك'],
    ['X', 'ط'],
    ['C', 'ژ'],
    ['V', 'ٰ'],
    ['B', ZWNJ],
    ['N', 'ٔ'],
    ['M', 'ء'],
    ['<', '>'],
    ['>', '<'],
    ['?', '؟'],
  ],
};

export const LAYOUTS: Record<LayoutId, KeyboardLayout> = {
  'windows-standard': WINDOWS_STANDARD,
};
