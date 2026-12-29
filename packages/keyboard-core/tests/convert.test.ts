import { describe, expect, it } from 'vitest';
import {
  WINDOWS_STANDARD,
  ZWNJ,
  analyzeText,
  convert,
  convertText,
  detectDirection,
} from '../src/index';

describe('convertText: en-to-fa', () => {
  it('turns sghl into سلام', () => {
    expect(convertText('sghl', 'en-to-fa')).toBe('سلام');
  });

  it('converts a full word row by row', () => {
    // a s d f g h j k l ; ' -> ش س ی ب ل ا ت ن م ک گ
    expect(convertText("asdfghjkl;'", 'en-to-fa')).toBe('شسیبلاتنمکگ');
  });

  it('converts the whole bottom letter row', () => {
    // z x c v b n m , . / -> ظ ط ز ر ذ د پ و . /
    expect(convertText('zxcvbnm,./', 'en-to-fa')).toBe('ظطزرذدپو./');
  });

  it('maps Persian-specific letters پ چ ژ گ ک', () => {
    expect(convertText('m]C;', 'en-to-fa')).toBe('پچژک');
  });

  it('maps digits to Persian digits', () => {
    expect(convertText('1234567890', 'en-to-fa')).toBe('۱۲۳۴۵۶۷۸۹۰');
  });

  it('maps the shifted number row symbols', () => {
    expect(convertText('@#$%^&', 'en-to-fa')).toBe('٬٫﷼٪×،');
  });

  it('maps punctuation keys', () => {
    expect(convertText("?;'", 'en-to-fa')).toBe('؟کگ');
    expect(convertText('["]', 'en-to-fa')).toBe('ج؛چ');
  });

  it('swaps parentheses and angle brackets like the layout', () => {
    expect(convertText('()', 'en-to-fa')).toBe(')(');
    expect(convertText('<>', 'en-to-fa')).toBe('><');
  });

  it('maps quotes and guillemets', () => {
    expect(convertText('"', 'en-to-fa')).toBe('؛');
    expect(convertText('KL', 'en-to-fa')).toBe('»«');
  });

  it('uses the Shift layer for uppercase letters', () => {
    expect(convertText('H', 'en-to-fa')).toBe('آ');
    expect(convertText('D', 'en-to-fa')).toBe('ي');
    expect(convertText('Z', 'en-to-fa')).toBe('ك');
    expect(convertText('B', 'en-to-fa')).toBe(ZWNJ);
  });

  it('maps backtick to ZWNJ', () => {
    expect(convertText('s`l', 'en-to-fa')).toBe(`س${ZWNJ}م`);
  });

  it('keeps spaces and newlines', () => {
    expect(convertText('sghl\nsghl', 'en-to-fa')).toBe('سلام\nسلام');
  });

  it('keeps characters outside the layout', () => {
    expect(convertText('sghl 🙂', 'en-to-fa')).toBe('سلام 🙂');
    expect(convertText('sghl 中', 'en-to-fa')).toBe('سلام 中');
  });

  it('converts mixed text and symbols together', () => {
    expect(convertText('sghl 123!', 'en-to-fa')).toBe('سلام ۱۲۳!');
  });
});

describe('convertText: fa-to-en', () => {
  it('turns سلام into sghl', () => {
    expect(convertText('سلام', 'fa-to-en')).toBe('sghl');
  });

  it('turns Persian digits into English digits', () => {
    expect(convertText('۱۲۳۴۵۶۷۸۹۰', 'fa-to-en')).toBe('1234567890');
  });

  it('returns the key for letters that need Shift', () => {
    expect(convertText('آ', 'fa-to-en')).toBe('H');
    expect(convertText('ژ', 'fa-to-en')).toBe('C');
    expect(convertText('ك', 'fa-to-en')).toBe('Z');
    expect(convertText('ي', 'fa-to-en')).toBe('D');
  });

  it('maps Persian punctuation back', () => {
    expect(convertText('؟ ، ؛ ٪ ×', 'fa-to-en')).toBe('? & " % ^');
  });

  it('maps ZWNJ back to backtick', () => {
    expect(convertText(`س${ZWNJ}م`, 'fa-to-en')).toBe('s`l');
  });

  it('keeps spaces, newlines and emoji', () => {
    expect(convertText('سلام دنیا 🙂', 'fa-to-en')).toBe('sghl nkdh 🙂');
  });
});

describe('round trips for every key in the Windows standard layout', () => {
  const seenTargets = new Set<string>();
  for (const [qwerty, target] of WINDOWS_STANDARD.pairs) {
    const duplicateTarget = seenTargets.has(target);
    seenTargets.add(target);

    if (!duplicateTarget) {
      it(`fa -> en -> fa keeps ${JSON.stringify(target)}`, () => {
        const en = convertText(target, 'fa-to-en');
        expect(en).toBe(qwerty);
        expect(convertText(en, 'en-to-fa')).toBe(target);
      });
    }

    if (!duplicateTarget) {
      it(`en -> fa -> en keeps ${JSON.stringify(qwerty)}`, () => {
        const fa = convertText(qwerty, 'en-to-fa');
        expect(fa).toBe(target);
        expect(convertText(fa, 'fa-to-en')).toBe(qwerty);
      });
    }
  }
});

describe('detectDirection', () => {
  it('detects wrong-layout English as en-to-fa', () => {
    expect(detectDirection('sghl')).toBe('en-to-fa');
    expect(detectDirection('hello world')).toBe('en-to-fa');
  });

  it('detects wrong-layout Persian as fa-to-en', () => {
    expect(detectDirection('سلام')).toBe('fa-to-en');
    expect(detectDirection('اثممخ')).toBe('fa-to-en');
  });

  it('returns null when there are no letters', () => {
    expect(detectDirection('')).toBeNull();
    expect(detectDirection('12345')).toBeNull();
    expect(detectDirection('۱۲۳۴۵')).toBeNull();
    expect(detectDirection('... !؟ 🙂')).toBeNull();
  });

  it('uses the ratio for mixed text', () => {
    expect(analyzeText('hello سلام')).toEqual({ persian: 4, latin: 5, persianRatio: 4 / 9 });
    expect(detectDirection('hello سلام')).toBe('en-to-fa');
    expect(detectDirection('سلامی hello')).toBe('fa-to-en');
  });

  it('respects a custom threshold', () => {
    expect(detectDirection('hello سلام', 0.4)).toBe('fa-to-en');
  });

  it('ignores digits and punctuation in the ratio', () => {
    expect(detectDirection('sghl 12345 !@#')).toBe('en-to-fa');
    expect(detectDirection('سلام 12345 !@#')).toBe('fa-to-en');
  });
});

describe('convert with mode', () => {
  it('auto-detects and converts', () => {
    expect(convert('sghl')).toEqual({ text: 'سلام', direction: 'en-to-fa', changed: true });
    expect(convert('سلام')).toEqual({ text: 'sghl', direction: 'fa-to-en', changed: true });
  });

  it('returns the text unchanged when there is nothing to detect', () => {
    expect(convert('12345')).toEqual({ text: '12345', direction: null, changed: false });
  });

  it('forces the given direction instead of detecting', () => {
    const result = convert('sghl', 'fa-to-en');
    expect(result.direction).toBe('fa-to-en');
    expect(result.changed).toBe(false);
    expect(result.text).toBe('sghl');
  });

  it('reports changed: false when no character is mapped', () => {
    expect(convert('🙂')).toEqual({
      text: '🙂',
      direction: null,
      changed: false,
    });
  });
});
