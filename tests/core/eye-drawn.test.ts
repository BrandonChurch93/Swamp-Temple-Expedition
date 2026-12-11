// The count of an eye's drawn pixels (src/capture/eye-drawn.ts): a pixel is not drawn where it holds the
// colour of the layer's clear in both draws of the frame, and nowhere else.
import { describe, expect, it } from 'vitest';
import { EYE_MARK, eyeDrawn } from '../../src/capture/eye-drawn.ts';

const bytes = (...pixels: number[][]): Uint8Array => new Uint8Array(pixels.flatMap((p) => [...p, 255]));
const BLACK = [0, 0, 0];
const MARK = [...EYE_MARK];

describe('the count of an eye\'s drawn pixels', () => {
  it('counts a pixel that was drawn black: black over the black clear, and black over the mark too', () => {
    expect(eyeDrawn(bytes(BLACK), bytes(BLACK))).toBe(1);
  });

  it('does not count a pixel that nothing drew: black over the black clear, the mark over the mark', () => {
    expect(eyeDrawn(bytes(BLACK), bytes(MARK))).toBe(0);
  });

  it('counts a pixel drawn in the mark\'s own colour: it is that colour over the black clear too', () => {
    expect(eyeDrawn(bytes(MARK), bytes(MARK))).toBe(1);
  });

  it('counts a pixel a black shadow covers in part: black over the black clear, a darker mark over the mark', () => {
    expect(eyeDrawn(bytes(BLACK), bytes([128, 0, 128]))).toBe(1);
  });

  it('counts an eye drawn whole but for one black pixel as whole, and an eye drawn over its left half as half', () => {
    const grey = [210, 210, 210];
    expect(eyeDrawn(bytes(grey, BLACK, grey, grey), bytes(grey, BLACK, grey, grey))).toBe(4);
    expect(eyeDrawn(bytes(grey, BLACK, BLACK, BLACK), bytes(grey, BLACK, MARK, MARK))).toBe(2);
  });

  it('has a mark that is not black, of parts that are 0 or 255, and refuses two reads of different pixels', () => {
    expect(EYE_MARK.some((part) => part > 0)).toBe(true);
    expect(EYE_MARK.every((part) => part === 0 || part === 255)).toBe(true);
    expect(() => eyeDrawn(bytes(BLACK), bytes(BLACK, BLACK))).toThrow(/not of the same pixels/);
  });
});
