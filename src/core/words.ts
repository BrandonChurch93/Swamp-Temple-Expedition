// The words that float in the world, drawn (kit/03-METHOD.md, Words in the world; kit/04-LOOK.md, 13): plain
// serif letters in warm white with a soft dark shadow behind them, and nothing else. No panel, no card, no glow.
// Each line is one flat sheet at its own place in the world, turned to the walker about that place, so it is
// never fixed to the screen. What shows and where is the list's (`Words` of src/core/draw.ts); how it looks is
// here, from the numbers of `engine` in config/showcase.json. The letters come from src/core/letters.ts.
import * as THREE from 'three';
import type { Vec3, Words } from './draw.ts';
import { DISPLAY_GLSL, type SampleLayer } from './renderer.ts';
import { facing, letterPicture, lineSize, type LetterFont, type LetterNumbers, type LetterPicture } from './letters.ts';

/** The numbers of the words' look, each a key of `engine` in config/showcase.json. */
export interface WordsNumbers extends LetterNumbers {
  /** The colour of the letters, in linear light. */
  colour: Vec3;
  /** How dark the shadow is where it is darkest, 0 to 1. */
  shadowStrength01: number;
  /** How many times over the soft shadow is laid, so that it holds close to its letter. */
  shadowSpreadTimes: number;
  /** How far the stronger shadow comes in where what lies behind a line is as bright as the letters, 0 to 1; none of it where nothing lies behind. */
  strongerShare01: number;
  /**
   * At which ground the stronger shadow is in whole: the light behind a line as a share of the letters' own light,
   * over 0 and up to 1. At 1 it is whole only where the ground is as bright as the letters.
   */
  strongerWholeAtGround01: number;
  /** The stronger shadow of the named fallback: how dark, and how many times over it is laid. */
  strongerStrength01: number;
  strongerSpreadTimes: number;
  /** How many times over the wide, soft part of the stronger shadow is laid; it is never capped, it nears its darkest smoothly. */
  strongerSoftTimes: number;
  /** How many ticks a line takes to come, and to go, where the list says how long it has stood and when it goes; 0 is at once. */
  fadeInTicks: number;
  fadeOutTicks: number;
  /** An arm's length, in metres: a thing that stands no further than this before a line does not cut it. */
  overM: number;
  /**
   * How many sizes sharper the letters' sheet is read than the size the drawer would take by itself for a line that
   * is drawn small: 0 is the drawer's own choice, and the read is then the one that stood before this number.
   */
  sheetSharperSteps: number;
  /**
   * The least the near part of the stronger shadow reaches past a letter, in pixels of the screen, for a line that
   * is drawn small (`leastReachShortPx`). 0: never, and the shader is the one that stood before this number.
   */
  leastReachPx: number;
}

/** The keys of `engine` in config/showcase.json that hold the look of the words. */
export interface WordsKeys {
  wordsColourRed01: number;
  wordsColourGreen01: number;
  wordsColourBlue01: number;
  wordsShadowReachLetterHeights: number;
  wordsShadowDropLetterHeights: number;
  wordsShadowStrength01: number;
  wordsShadowSpreadTimes: number;
  wordsStrongerShadow01: number;
  wordsStrongerShadowWholeAtGround01: number;
  wordsStrongerShadowStrength01: number;
  wordsStrongerShadowSpreadTimes: number;
  wordsStrongerShadowReachLetterHeights: number;
  wordsStrongerShadowSoftTimes: number;
  wordsStrongerShadowLeastReachPx: number;
  wordsPictureLetterHeightPx: number;
  wordsPictureMaxWidthPx: number;
  wordsSheetSharperSteps: number;
  wordsFadeInSeconds: number;
  wordsFadeOutSeconds: number;
  /** The length of an arm, as the engine has it for the desktop's hand. */
  desktopHandFarM: number;
}

/**
 * The numbers of the words' look, from `engine`. The stronger shadow of the named fallback (messages.lookFallback:
 * the same letters with a stronger shadow, never a card) comes in by what lies behind a line (`strongerShareAt`):
 * one key says how far, and one at which ground it is in whole. `tickHz` is the fixed clock's.
 */
export function wordsNumbers(e: WordsKeys, tickHz: number): WordsNumbers {
  return {
    colour: [e.wordsColourRed01, e.wordsColourGreen01, e.wordsColourBlue01],
    shadowStrength01: e.wordsShadowStrength01,
    shadowSpreadTimes: e.wordsShadowSpreadTimes,
    strongerShare01: Math.min(1, Math.max(0, e.wordsStrongerShadow01)),
    strongerWholeAtGround01: Math.min(1, Math.max(LEAST_WHOLE_AT, e.wordsStrongerShadowWholeAtGround01)),
    strongerStrength01: e.wordsStrongerShadowStrength01,
    strongerSpreadTimes: e.wordsStrongerShadowSpreadTimes,
    strongerSoftTimes: Math.max(0, e.wordsStrongerShadowSoftTimes),
    strongerReachLetterHeights: e.wordsStrongerShadowReachLetterHeights,
    fadeInTicks: Math.max(0, e.wordsFadeInSeconds * tickHz),
    fadeOutTicks: Math.max(0, e.wordsFadeOutSeconds * tickHz),
    overM: Math.max(0, e.desktopHandFarM),
    sheetSharperSteps: Math.max(0, e.wordsSheetSharperSteps),
    leastReachPx: e.wordsStrongerShadowLeastReachPx > 0 ? e.wordsStrongerShadowLeastReachPx : 0,
    pixelsPerLetterHeight: e.wordsPictureLetterHeightPx,
    maxWidthPx: e.wordsPictureMaxWidthPx,
    shadowReachLetterHeights: e.wordsShadowReachLetterHeights,
    shadowDropLetterHeights: e.wordsShadowDropLetterHeights,
  };
}

/** A ground at which the stronger shadow is whole is a light, and so over nothing: a key at 0 or under is held to this. */
const LEAST_WHOLE_AT = 1 / 4096;

/** The eye's weights on the three colours of linear light. */
const WEIGHTS: Vec3 = [0.2126, 0.7152, 0.0722];

/** The light of a colour of linear light, as the eye weighs it: 0 for black, 1 for white. */
export function lightOf(c: Vec3): number {
  return WEIGHTS[0] * c[0] + WEIGHTS[1] * c[1] + WEIGHTS[2] * c[2];
}

/**
 * How far the stronger shadow is in at one place of a line: by the light of what lies behind it there, against
 * the light of the letters themselves. Nothing behind, none of it, and the shadow is the look's own; from the
 * ground at which it is whole (`strongerWholeAtGround01` of the letters' light) upward, all that the key allows;
 * between the two it grows evenly. The shader of a line laid over a sample does the same sum.
 */
export function strongerShareAt(behind: Vec3, n: Pick<WordsNumbers, 'colour' | 'strongerShare01' | 'strongerWholeAtGround01'>): number {
  const letters = lightOf(n.colour);
  if (!(letters > 0)) return 0;
  const whole = letters * n.strongerWholeAtGround01;
  if (!(whole > 0)) return 0;
  return n.strongerShare01 * Math.min(1, Math.max(0, lightOf(behind) / whole));
}

/**
 * How much of a line shows at a tick, 0 to 1: it comes over `fadeInTicks` from the tick it first stands, and
 * goes over `fadeOutTicks` before the tick it is gone, each by a soft step. A line that says neither how long it
 * has stood nor when it goes shows whole, as does one where the length is 0. It is the list's numbers alone, so
 * a tick is drawn the same however it was reached.
 */
export function fadeOf(words: Pick<Words, 'shownTicks' | 'goesInTicks'>, n: Pick<WordsNumbers, 'fadeInTicks' | 'fadeOutTicks'>): number {
  const soft = (share: number): number => {
    const t = Math.min(1, Math.max(0, share));
    return t * t * (3 - 2 * t);
  };
  const came = words.shownTicks === undefined || !(n.fadeInTicks > 0) ? 1 : soft(words.shownTicks / n.fadeInTicks);
  const goes = words.goesInTicks === undefined || !(n.fadeOutTicks > 0) ? 1 : soft(words.goesInTicks / n.fadeOutTicks);
  return came * goes;
}

/** The shadow is black: the dark behind a letter has no colour of its own to set. */
const SHADOW: Vec3 = [0, 0, 0];

/**
 * How a line's shader reads the letters' sheet. The sheet holds how much of a pixel a letter covers, and it is kept
 * in smaller copies too, each half the size of the one before; for a line drawn small the drawer blends the two
 * copies nearest to the line's size on the screen. A thin stroke then covers its pixel only in part and is blended
 * with the dark round it, so small letters stand greyer than large ones (MEASURED in the emulator's view, where a
 * capital is 11 to 12 rows high). With `sharperSteps` over 0 the read is taken that many sizes nearer to the full
 * sheet: whiter and crisper letters, with thinner strokes. At 0 the text of the read is the one that stood before:
 * no word of it changes, so the picture cannot.
 */
export function sheetRead(sharperSteps: number): { uniform: string; read: string } {
  if (!(sharperSteps > 0)) return { uniform: '', read: 'texture(uLetters, vUv)' };
  return { uniform: SHARPER_GLSL, read: 'sheetSharper(vUv)' };
}

/**
 * The sharper read of the sheet. One read a pixel of a sharper copy would miss parts of it: a thin stroke would gain
 * and lose light as it crosses a pixel, and the line would flicker as the head turns (MEASURED in the emulator's
 * view: the whole light of a line changed by 2.2% to 2.5% of itself from one frame to the next, against 0.8% to
 * 1.2% with the drawer's own read). So the sharper copy is read at four places spread over the pixel, each in a row
 * and a column of its own, and the mean is taken: the whole pixel is covered, and no more than the pixel.
 * The four places are a pattern of the reading and no number of the world: eighths of a pixel from its middle.
 */
const SHARPER_GLSL = /* glsl */ `uniform float uSharper;  // how many sizes sharper the sheet is read than the drawer would choose
vec4 sheetSharper(vec2 at) {
  vec2 across = dFdx(at);
  vec2 down = dFdy(at);
  float finer = exp2(-uSharper);
  vec2 one = 0.125 * across + 0.375 * down;
  vec2 other = 0.375 * across - 0.125 * down;
  return 0.25 * (textureGrad(uLetters, at + one, across * finer, down * finer) + textureGrad(uLetters, at - one, across * finer, down * finer)
    + textureGrad(uLetters, at + other, across * finer, down * finer) + textureGrad(uLetters, at - other, across * finer, down * finer));
}
`;

/**
 * How many pixels of the screen the near part of the stronger shadow lacks to the least it is to reach past a
 * letter (engine.wordsStrongerShadowLeastReachPx). Every reach of a shadow is a number of heights of a capital, so
 * for a line drawn small the near part reaches a pixel or two and is gone where the eye reads the ground beside a
 * stroke (MEASURED by hands in the headset emulator, Dec 9, 2026: the far words on the landing, about 9 pixels a
 * capital, read 3.36 to 1). `capitalPx`: how many pixels of the screen a capital is high as the line is drawn.
 * `reaches`: how far the near and the wide part reach in the line's picture, in heights of a capital. 0 where the
 * least is 0 or under, and where the near part already reaches the least: a line drawn large is not touched. It is
 * never more than the wide part reaches past the near one, so the widened shadow never lies where the wide part
 * could not: the same letters with a stronger shadow, never a card. The shader of a line alone does the same sum.
 */
export function leastReachShortPx(capitalPx: number, reaches: { near: number; wide: number }, leastPx: number): number {
  if (!(leastPx > 0) || !(capitalPx > 0)) return 0;
  return Math.max(0, Math.min(leastPx - reaches.near * capitalPx, (reaches.wide - reaches.near) * capitalPx));
}

/** Half the diagonal of a square of side one. */
const SLANT = Math.SQRT1_2;

/**
 * The twelve places about a pixel at which the near shadow is read again for a line drawn small, each times the
 * pixels that lack (`leastReachShortPx`): eight on a ring of radius 1, an eighth of a turn apart, and four on a
 * ring of radius one half, on the slanted ways. A pattern of the reading and no number of the world, as the four
 * places of the sharper read are. The shader's text is written from this list, so the page and the tests read one.
 */
export const LEAST_REACH_RING: readonly (readonly [number, number])[] = [
  [1, 0], [SLANT, SLANT], [0, 1], [-SLANT, SLANT], [-1, 0], [-SLANT, -SLANT], [0, -1], [SLANT, -SLANT],
  [SLANT / 2, SLANT / 2], [-SLANT / 2, SLANT / 2], [-SLANT / 2, -SLANT / 2], [SLANT / 2, -SLANT / 2],
];

/**
 * The near shadow as the stronger shadow reads it for a line drawn small: the darkest of the shadow at a place and
 * at the twelve places of LEAST_REACH_RING, each `shortPx` pixels times its place away. `read` gives the shadow at
 * a place of the screen, in pixels. With `shortPx` at 0 or under it is the shadow at the place itself.
 */
export function widestShadowAt(read: (x: number, y: number) => number, x: number, y: number, shortPx: number): number {
  let widest = read(x, y);
  if (!(shortPx > 0)) return widest;
  for (const [across, down] of LEAST_REACH_RING) widest = Math.max(widest, read(x + across * shortPx, y + down * shortPx));
  return widest;
}

/** A number as the shader's text holds it. */
const glslOf = (v: number): string => (Object.is(v, -0) ? 0 : v).toFixed(8);

/**
 * The words the least reach adds to the shader of a line alone. At 0 or under: none, and the near shadow is read
 * as before (`t.g`), so the text of the shader is the one that stood before the key, to the word. Over 0: three
 * numbers handed in, the size of one pixel of the screen on the sheet (taken at the top, before any pixel is left
 * out), and the widened read, which is entered only where the stronger shadow is in and the near part falls short.
 */
function leastReachRead(leastReachPx: number): { uniform: string; top: string; widen: string; shadow: string } {
  if (!(leastReachPx > 0)) return { uniform: '', top: '', widen: '', shadow: 't.g' };
  const places = LEAST_REACH_RING.map(([across, down]) => `    widest = max(widest, textureGrad(uLetters, vUv + shortPx * (${glslOf(across)} * pxAcross + ${glslOf(down)} * pxDown), pxAcross, pxDown).g);\n`).join('');
  return {
    uniform: /* glsl */ `uniform float uLeastReach;  // the least the near part of the stronger shadow reaches past a letter, in pixels of the screen
uniform vec2 uSheet;         // the sheet's width and height, in heights of a capital
uniform vec2 uReaches;       // how far the near and the wide shadow reach in the sheet's picture, in heights of a capital
`,
    top: /* glsl */ `  // One pixel of the screen across and one down, as they lie on the sheet.
  vec2 pxAcross = dFdx(vUv);
  vec2 pxDown = dFdy(vUv);
`,
    widen: /* glsl */ `  // A line drawn small: where the near shadow reaches fewer pixels of the screen than the least, it is read as the
  // darkest it is within the pixels that lack, and never past the wide part's own reach (leastReachShortPx).
  float perPixel = max(length(pxAcross * uSheet), length(pxDown * uSheet));
  float capitalPx = perPixel > 0.0 ? 1.0 / perPixel : 0.0;
  float shortPx = uLeastReach > 0.0 && capitalPx > 0.0 ? max(0.0, min(uLeastReach - uReaches.x * capitalPx, (uReaches.y - uReaches.x) * capitalPx)) : 0.0;
  float nearShadow = t.g;
  if (share > 0.0 && shortPx > 0.0) {
    float widest = t.g;
${places}    nearShadow = mix(t.g, widest, share);
  }
`,
    shadow: 'nearShadow',
  };
}

/**
 * The two fragment shaders of a line (among the things, and alone) as they are compiled for a number of sharper
 * sizes and for a least reach of the stronger shadow. The least reach changes the shader of a line alone and no
 * other; at 0, or left out, both texts are the ones that stood before it.
 */
export function wordsFragments(sharperSteps: number, leastReachPx = 0): { among: string; alone: string } {
  const sheet = sheetRead(sharperSteps);
  return { among: fragAmong(sheet), alone: fragAlone(sheet, leastReachRead(leastReachPx)) };
}

const VERT = /* glsl */ `
precision highp float;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
in vec3 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}
`;

const fragAmong = (sheet: { uniform: string; read: string }): string => /* glsl */ `
precision highp float;
uniform sampler2D uLetters;  // r: how much of the pixel a letter covers; g: its soft shadow
uniform vec3 uColour;
uniform vec3 uShadowColour;
uniform float uShadow;
uniform float uSpread;
uniform float uDisplay;  // 1: a session's draw, where no last pass runs: the flat view's curve and the display's transfer are applied here
uniform float uFade;     // how much of the line shows at this tick, 0 to 1
${sheet.uniform}in vec2 vUv;
out vec4 outColor;
${DISPLAY_GLSL}
void main() {
  vec2 t = ${sheet.read}.rg;
  float shade = min(1.0, t.g * uSpread) * uShadow;
  // The letter lies over its shadow; the colour goes out already multiplied by how much of the pixel it covers.
  float cover = t.r + (1.0 - t.r) * shade;
  if (cover <= 0.0) discard;
  vec3 c = uColour * t.r + uShadowColour * (1.0 - t.r) * shade;
  // In a session the curve and the transfer go on the colour before its cover; the edges are then blended as the display shows them.
  if (uDisplay > 0.5) c = toSrgb(filmic(c / cover)) * cover;
  outColor = vec4(c, cover) * uFade;
}
`;

/**
 * A line alone, for the sample that lays it over the scene's last pass (./renderer.ts, SampleLayer): the letter
 * over its shadow as one plain colour, not multiplied by its cover; the cover as alpha; and the sheet's own depth.
 * The shadow is the look's own before the dark and grows to the stronger one by the light of what lies under the
 * line at each place (`strongerShareAt`). What stands before the sheet in the scene's depth hides it, as the depth
 * test did when it was drawn among the things, but for a thing no further than an arm before it: the line is laid
 * over that, and a wall further off still hides it.
 */
const fragAlone = (sheet: { uniform: string; read: string }, least: { uniform: string; top: string; widen: string; shadow: string }): string => /* glsl */ `
precision highp float;
uniform mat4 projectionMatrix;
uniform sampler2D uLetters;
uniform highp sampler2D tSceneDepth;
uniform sampler2D tBelow;     // what is under the line, as the last pass leaves it, in linear light
uniform vec3 uColour;
uniform vec3 uShadowColour;
uniform float uShadow;
uniform float uSpread;
uniform float uStronger;      // how far the stronger shadow comes in where it is in whole
uniform float uStrongerWholeAt; // the ground at which it is whole, as a share of the letters' light
uniform float uShadowStrong;
uniform float uSpreadStrong;
uniform float uSoftStrong;    // how many times over the wide part of the stronger shadow is laid
uniform float uFade;
uniform float uOverM;
${sheet.uniform}${least.uniform}in vec2 vUv;
out vec4 outColor;
// How far before the eye a depth of the picture lies, in metres along the view.
float metres(float depth) {
  return projectionMatrix[3][2] / (depth * 2.0 - 1.0 + projectionMatrix[2][2]);
}
void main() {
  vec3 t = ${sheet.read}.rgb;
${least.top}  ivec2 px = ivec2(gl_FragCoord.xy);
  float before = texelFetch(tSceneDepth, px, 0).r;
  if (gl_FragCoord.z > before && (uOverM <= 0.0 || metres(gl_FragCoord.z) - metres(before) > uOverM)) discard;
  const vec3 weights = vec3(0.2126, 0.7152, 0.0722);
  float letters = dot(uColour, weights);
  float whole = letters * uStrongerWholeAt;
  float share = whole > 0.0 ? uStronger * clamp(dot(texelFetch(tBelow, px, 0).rgb, weights) / whole, 0.0, 1.0) : 0.0;
${least.widen}  float near = min(1.0, ${least.shadow} * mix(uSpread, uSpreadStrong, share)) * mix(uShadow, uShadowStrong, share);
  // The wide part: the letters softened further. It nears its darkest smoothly and is cut by no cap, so that it
  // falls off outward as a shadow that lies under the letters, and not as a line drawn round them.
  float wide = share * uShadowStrong * (1.0 - exp(-t.b * uSoftStrong));
  float shade = 1.0 - (1.0 - near) * (1.0 - wide);
  float cover = t.r + (1.0 - t.r) * shade;
  if (cover <= 0.0) discard;
  outColor = vec4((uColour * t.r + uShadowColour * (1.0 - t.r) * shade) / cover, cover * uFade);
}
`;

interface Line {
  mesh: THREE.Mesh;
  texture: THREE.DataTexture;
  picture: LetterPicture;
  words: Words;
  out: Vec3;
  /** How much of the line shows at the tick it was last handed in: this line's own number, read by its material. */
  fade: { value: number };
}

/** One line as it is drawn: where, how large, and which way it faces. For `info()` and the tests. */
export interface DrawnWords {
  id: string;
  text: string;
  at: Vec3;
  /** The width of the line of letters alone, in metres. */
  lineM: number;
  /** The size of the sheet the letters and their shadow lie on, in metres. */
  sheetM: [number, number];
  /** The way the sheet faces: from the words to the eyes, of length one. */
  faces: Vec3;
  /** The pixels of its picture, and how many a capital is high in it. */
  picturePx: [number, number];
  pixelsPerLetterHeight: number;
  /** How much of it shows at this tick, 0 to 1 (`fadeOf`). */
  shows01: number;
}

/** Draws the words of a list. What it has built for a line is kept until the line's text or size changes. */
export class WordsDrawer {
  readonly group = new THREE.Group();
  private readonly lines = new Map<string, Line>();
  private readonly geometry = new THREE.BufferGeometry();
  private readonly font: () => LetterFont;
  private readonly numbers: WordsNumbers;
  /** One for every line: 1 only while a session's draw runs (set by the drawer of stand-ins), 0 for every draw of the flat view. */
  readonly display = { value: 0 };
  /** How many pictures of letters were filled since the start: a line that only moves fills none. */
  filled = 0;
  /** One line alone: the one sheet with the line's letters and its place, in a scene of its own. */
  private readonly aloneScene = new THREE.Scene();
  private readonly aloneMesh: THREE.Mesh;
  private readonly aloneMaterial: THREE.RawShaderMaterial;

  constructor(numbers: WordsNumbers, font: () => LetterFont) {
    this.numbers = numbers;
    this.font = font;
    // One sheet, one metre wide and high about its middle; a line stretches it to its own size. The picture's first row is its top.
    this.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0]), 2));
    // The words lie over what stands behind them and are drawn after it.
    this.group.renderOrder = 1;
    // A line alone writes its own depth over a cleared one and tests against the scene's by itself.
    this.aloneMaterial = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERT,
      fragmentShader: wordsFragments(numbers.sheetSharperSteps, numbers.leastReachPx).alone,
      side: THREE.DoubleSide,
      transparent: false,
      blending: THREE.NoBlending,
      depthTest: true,
      depthFunc: THREE.AlwaysDepth,
      depthWrite: true,
      uniforms: {
        uLetters: { value: null },
        tSceneDepth: { value: null },
        uColour: { value: new THREE.Vector3(numbers.colour[0], numbers.colour[1], numbers.colour[2]) },
        uShadowColour: { value: new THREE.Vector3(SHADOW[0], SHADOW[1], SHADOW[2]) },
        tBelow: { value: null },
        uShadow: { value: numbers.shadowStrength01 },
        uSpread: { value: numbers.shadowSpreadTimes },
        uStronger: { value: numbers.strongerShare01 },
        uStrongerWholeAt: { value: numbers.strongerWholeAtGround01 },
        uShadowStrong: { value: numbers.strongerStrength01 },
        uSpreadStrong: { value: numbers.strongerSpreadTimes },
        uSoftStrong: { value: numbers.strongerSoftTimes },
        uFade: { value: 1 },
        uOverM: { value: numbers.overM },
        uSharper: { value: numbers.sheetSharperSteps },
        uLeastReach: { value: numbers.leastReachPx },
        uSheet: { value: new THREE.Vector2(1, 1) },
        uReaches: { value: new THREE.Vector2(0, 0) },
      },
    });
    this.aloneMesh = new THREE.Mesh(this.geometry, this.aloneMaterial);
    this.aloneMesh.frustumCulled = false;
    this.aloneMesh.matrixAutoUpdate = false;
    this.aloneScene.add(this.aloneMesh);
  }

  /**
   * The lines as layers of a sample (./renderer.ts, SampleContext.accumulateUnder), each drawn alone: from the
   * farthest from the camera to the nearest, by the distance of the line's place, and by its id where two are
   * as far, so that the order is the data's and never the list's. A line whose sheet lies wholly outside the
   * picture is left out; one that reaches behind the camera may touch the whole picture.
   */
  layers(camera: THREE.PerspectiveCamera, width: number, height: number): SampleLayer[] {
    const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
    const toPicture = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const corner = new THREE.Vector4();
    const out: { layer: SampleLayer; away: number; id: string }[] = [];
    for (const line of this.lines.values()) {
      // A line of which nothing shows at this tick touches no pixel.
      if (!(line.fade.value > 0)) continue;
      let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
      let behind = false;
      for (const [cx, cy] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) {
        corner.set(cx, cy, 0, 1).applyMatrix4(line.mesh.matrix).applyMatrix4(toPicture);
        if (corner.w <= 0) { behind = true; break; }
        const px = (corner.x / corner.w * 0.5 + 0.5) * width;
        const py = (corner.y / corner.w * 0.5 + 0.5) * height;
        [x0, y0, x1, y1] = [Math.min(x0, px), Math.min(y0, py), Math.max(x1, px), Math.max(y1, py)];
      }
      // A pixel beyond each side: a pixel is touched where the sheet covers its middle.
      const left = behind ? 0 : Math.max(0, Math.floor(x0) - 1);
      const low = behind ? 0 : Math.max(0, Math.floor(y0) - 1);
      const right = behind ? width : Math.min(width, Math.ceil(x1) + 1);
      const high = behind ? height : Math.min(height, Math.ceil(y1) + 1);
      if (right <= left || high <= low) continue;
      const at = line.words.at;
      out.push({
        away: Math.hypot(at[0] - eye.x, at[1] - eye.y, at[2] - eye.z),
        id: line.words.id,
        layer: {
          rect: [left, low, right - left, high - low],
          draw: (renderer, cam, sceneDepth, below) => {
            this.aloneMaterial.uniforms.uLetters.value = line.texture;
            this.aloneMaterial.uniforms.tSceneDepth.value = sceneDepth;
            this.aloneMaterial.uniforms.tBelow.value = below;
            this.aloneMaterial.uniforms.uFade.value = line.fade.value;
            // The line's own sheet and the two reaches of its picture, in heights of a capital: for the least reach.
            this.aloneMaterial.uniforms.uSheet.value.set(line.picture.widthLetterHeights, line.picture.heightLetterHeights);
            this.aloneMaterial.uniforms.uReaches.value.set(line.picture.reachLetterHeights, line.picture.wideLetterHeights);
            this.aloneMesh.matrix.copy(line.mesh.matrix);
            this.aloneMesh.matrixWorldNeedsUpdate = true;
            renderer.render(this.aloneScene, cam);
          },
        },
      });
    }
    out.sort((a, b) => b.away - a.away || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return out.map((o) => o.layer);
  }

  /** The size of a line in the world without drawing it: the letters alone and the sheet, in metres. */
  sizeOf(words: Words): { lineM: number; sheetM: [number, number] } {
    const s = lineSize(this.font(), words.text, this.numbers);
    return { lineM: s.lineLetterHeights * words.letterHeightM, sheetM: [s.widthLetterHeights * words.letterHeightM, s.heightLetterHeights * words.letterHeightM] };
  }

  private build(words: Words): Line {
    const n = this.numbers;
    const picture = letterPicture(this.font(), words.text, n);
    this.filled += 1;
    // Four bytes a pixel: the letter, its shadow, the stronger shadow's wide picture, and one that is not read.
    const bytes = new Uint8Array(4 * picture.wide.length);
    for (let i = 0; i < picture.wide.length; i += 1) {
      bytes[4 * i] = picture.data[2 * i];
      bytes[4 * i + 1] = picture.data[2 * i + 1];
      bytes[4 * i + 2] = picture.wide[i];
      bytes[4 * i + 3] = 255;
    }
    const texture = new THREE.DataTexture(bytes, picture.widthPx, picture.heightPx, THREE.RGBAFormat, THREE.UnsignedByteType);
    texture.colorSpace = THREE.NoColorSpace;
    texture.unpackAlignment = 1;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    const fade = { value: 1 };
    const material = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERT,
      fragmentShader: wordsFragments(n.sheetSharperSteps).among,
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.OneFactor,
      blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      uniforms: {
        uLetters: { value: texture },
        uColour: { value: new THREE.Vector3(n.colour[0], n.colour[1], n.colour[2]) },
        uShadowColour: { value: new THREE.Vector3(SHADOW[0], SHADOW[1], SHADOW[2]) },
        uShadow: { value: n.shadowStrength01 },
        uSpread: { value: n.shadowSpreadTimes },
        uDisplay: this.display,
        uFade: fade,
        uSharper: { value: n.sheetSharperSteps },
      },
    });
    const mesh = new THREE.Mesh(this.geometry, material);
    mesh.renderOrder = 1;
    mesh.frustumCulled = false;
    this.group.add(mesh);
    return { mesh, texture, picture, words, out: [0, 0, 1], fade };
  }

  private drop(line: Line): void {
    this.group.remove(line.mesh);
    line.texture.dispose();
    (line.mesh.material as THREE.Material).dispose();
  }

  /** Hands the drawer the words that show at a tick and where the walker's eyes are. A line that is not in the list is not drawn. */
  show(list: readonly Words[], eyes: Vec3): void {
    const seen = new Set<string>();
    for (const words of list) {
      seen.add(words.id);
      let line = this.lines.get(words.id);
      if (line && line.words.text !== words.text) {
        this.drop(line);
        line = undefined;
      }
      if (!line) {
        line = this.build(words);
        this.lines.set(words.id, line);
      }
      line.words = words;
      line.fade.value = fadeOf(words, this.numbers);
      line.mesh.visible = line.fade.value > 0;
      const { right, up, out } = facing(words.at, eyes);
      line.out = out;
      const h = words.letterHeightM;
      const [w, t] = [line.picture.widthLetterHeights * h, line.picture.heightLetterHeights * h];
      line.mesh.matrixAutoUpdate = false;
      line.mesh.matrix.set(
        right[0] * w, up[0] * t, out[0], words.at[0],
        right[1] * w, up[1] * t, out[1], words.at[1],
        right[2] * w, up[2] * t, out[2], words.at[2],
        0, 0, 0, 1,
      );
      line.mesh.matrixWorldNeedsUpdate = true;
    }
    for (const [id, line] of this.lines) {
      if (seen.has(id)) continue;
      this.drop(line);
      this.lines.delete(id);
    }
  }

  /** The lines as they are drawn now, in the order of the list. */
  drawn(): DrawnWords[] {
    return [...this.lines.values()].map((line) => {
      const h = line.words.letterHeightM;
      return {
        id: line.words.id,
        text: line.words.text,
        at: [line.words.at[0], line.words.at[1], line.words.at[2]],
        lineM: line.picture.lineLetterHeights * h,
        sheetM: [line.picture.widthLetterHeights * h, line.picture.heightLetterHeights * h],
        faces: [line.out[0], line.out[1], line.out[2]],
        picturePx: [line.picture.widthPx, line.picture.heightPx],
        pixelsPerLetterHeight: line.picture.pixelsPerLetterHeight,
        shows01: line.fade.value,
      };
    });
  }
}
