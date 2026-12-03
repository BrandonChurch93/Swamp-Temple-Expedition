// As much of opentype.js as src/core/words-font.ts reads: the package brings no types of its own.
declare module 'opentype.js' {
  export interface OpenTypeGlyph {
    index: number;
    advanceWidth: number;
    path: { commands: { type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number }[] };
  }
  export interface OpenTypeFont {
    unitsPerEm: number;
    ascender: number;
    descender: number;
    charToGlyphIndex(letter: string): number;
    charToGlyph(letter: string): OpenTypeGlyph;
  }
  export function parse(buffer: ArrayBuffer): OpenTypeFont;
}
