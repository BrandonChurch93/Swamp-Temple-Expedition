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
  wordsStrongerShadowStrength01: number;
  wordsStrongerShadowSpreadTimes: number;
  wordsPictureLetterHeightPx: number;
  wordsPictureMaxWidthPx: number;
}

/**
 * The numbers of the words' look, from `engine`. The stronger shadow of the named fallback (messages.lookFallback:
 * the same letters with a stronger shadow, never a card) is one key: 0 is the look's own shadow, 1 the stronger one.
 */
export function wordsNumbers(e: WordsKeys): WordsNumbers {
  const t = Math.min(1, Math.max(0, e.wordsStrongerShadow01));
  return {
    colour: [e.wordsColourRed01, e.wordsColourGreen01, e.wordsColourBlue01],
    shadowStrength01: e.wordsShadowStrength01 + (e.wordsStrongerShadowStrength01 - e.wordsShadowStrength01) * t,
    shadowSpreadTimes: e.wordsShadowSpreadTimes + (e.wordsStrongerShadowSpreadTimes - e.wordsShadowSpreadTimes) * t,
    pixelsPerLetterHeight: e.wordsPictureLetterHeightPx,
    maxWidthPx: e.wordsPictureMaxWidthPx,
    shadowReachLetterHeights: e.wordsShadowReachLetterHeights,
    shadowDropLetterHeights: e.wordsShadowDropLetterHeights,
  };
}

/** The shadow is black: the dark behind a letter has no colour of its own to set. */
const SHADOW: Vec3 = [0, 0, 0];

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

const FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uLetters;  // r: how much of the pixel a letter covers; g: its soft shadow
uniform vec3 uColour;
uniform vec3 uShadowColour;
uniform float uShadow;
uniform float uSpread;
uniform float uDisplay;  // 1: a session's draw, where no last pass runs: the flat view's curve and the display's transfer are applied here
in vec2 vUv;
out vec4 outColor;
${DISPLAY_GLSL}
void main() {
  vec2 t = texture(uLetters, vUv).rg;
  float shade = min(1.0, t.g * uSpread) * uShadow;
  // The letter lies over its shadow; the colour goes out already multiplied by how much of the pixel it covers.
  float cover = t.r + (1.0 - t.r) * shade;
  if (cover <= 0.0) discard;
  vec3 c = uColour * t.r + uShadowColour * (1.0 - t.r) * shade;
  // In a session the curve and the transfer go on the colour before its cover; the edges are then blended as the display shows them.
  if (uDisplay > 0.5) c = toSrgb(filmic(c / cover)) * cover;
  outColor = vec4(c, cover);
}
`;

/**
 * A line alone, for the sample that lays it over the scene's last pass (./renderer.ts, SampleLayer): the letter
 * over its shadow as one plain colour, not multiplied by its cover; the cover as alpha; and the sheet's own depth.
 * What stands before the sheet in the scene's depth hides it, as the depth test did when it was drawn among the things.
 */
const FRAG_ALONE = /* glsl */ `
precision highp float;
uniform sampler2D uLetters;
uniform highp sampler2D tSceneDepth;
uniform vec3 uColour;
uniform vec3 uShadowColour;
uniform float uShadow;
uniform float uSpread;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec2 t = texture(uLetters, vUv).rg;
  float shade = min(1.0, t.g * uSpread) * uShadow;
  float cover = t.r + (1.0 - t.r) * shade;
  if (cover <= 0.0) discard;
  if (gl_FragCoord.z > texelFetch(tSceneDepth, ivec2(gl_FragCoord.xy), 0).r) discard;
  outColor = vec4((uColour * t.r + uShadowColour * (1.0 - t.r) * shade) / cover, cover);
}
`;

interface Line {
  mesh: THREE.Mesh;
  texture: THREE.DataTexture;
  picture: LetterPicture;
  words: Words;
  out: Vec3;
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
      fragmentShader: FRAG_ALONE,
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
        uShadow: { value: numbers.shadowStrength01 },
        uSpread: { value: numbers.shadowSpreadTimes },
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
          draw: (renderer, cam, sceneDepth) => {
            this.aloneMaterial.uniforms.uLetters.value = line.texture;
            this.aloneMaterial.uniforms.tSceneDepth.value = sceneDepth;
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
    const texture = new THREE.DataTexture(picture.data, picture.widthPx, picture.heightPx, THREE.RGFormat, THREE.UnsignedByteType);
    texture.colorSpace = THREE.NoColorSpace;
    texture.unpackAlignment = 1;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    const material = new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERT,
      fragmentShader: FRAG,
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
      },
    });
    const mesh = new THREE.Mesh(this.geometry, material);
    mesh.renderOrder = 1;
    mesh.frustumCulled = false;
    this.group.add(mesh);
    return { mesh, texture, picture, words, out: [0, 0, 1] };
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
      };
    });
  }
}
