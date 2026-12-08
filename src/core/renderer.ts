// The renderer (kit/05-ARCHITECTURE.md, Stack and Determinism). One render path in every mode and on
// every machine: WebGL2 core through the SDK's three.js. A frame is drawn as the tier's samples
// (pixel, lens, shutter), accumulated in linear light in a half-float buffer, with the grade once after.
// Nothing here reads a clock: the time of a frame is handed in.
import * as THREE from 'three';
import { gatherSample, gatherShare, keptFrames, type Sample } from './sampler.ts';
import { BOXES_MOST, BOX_FURTHER, MOVED_MOST, type Ball, type Box } from './moved.ts';
import { seenThroughOrder, solidOrder } from './draw-order.ts';

/**
 * The height of the view in degrees, for a view `widthDegrees` wide in a picture `aspect` times as wide as it
 * is high. `formats.captureFovDegrees` in config/showcase.json is the WIDTH of the view (addendum 005, rule
 * 19: at 16:9, 70 wide is 43.0 high), and a camera of three.js is set by the height: every camera of the
 * engine takes its height from this one function, and none reads the key as the height. It stands in this
 * file because both scenes already share it: a new shared file would give its name to the built script
 * that holds three.js, which the tests of the site know by its name.
 */
export function viewHeightDegrees(widthDegrees: number, aspect: number): number {
  return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(widthDegrees) / 2) / aspect));
}

/** What one sample of a frame is drawn with. */
export interface SampleContext {
  frame: FrameRenderer;
  sample: Sample;
  /** The world's time of this sample, in seconds. */
  time: number;
  width: number;
  height: number;
  camera: THREE.PerspectiveCamera;
  /** The sample's linear picture: the scene draws itself here (colour and depth). */
  sceneTarget: THREE.WebGLRenderTarget;
  /** The name of the diagnostic view being drawn, or null for the clean picture. */
  diagnostic: string | null;
  /** For the view of the light: the light group shown alone (a name of `look.lightGroups`), or null where none was asked for. */
  lightGroup: string | null;
  /**
   * Adds this sample to the frame. With no material the scene target is added as it is;
   * with one (the scene's own last pass, such as the fog) that pass is drawn into the sum.
   * The material's `uWeight` uniform is set to the sample's share.
   */
  accumulate(material?: THREE.RawShaderMaterial): void;
  /**
   * Adds this sample to the frame with layers laid over it (the words that float). The last pass, or the scene
   * target where none is handed in, goes into the sum as `accumulate` puts it there; then, for each layer in the
   * order given and inside its rectangle alone, what the layer changes is added: its colour less what is under
   * it, by its cover. A pixel no layer covers keeps the bytes it has without the layers. A layer is in the air of
   * its own place: where the last pass reads the sample's picture and its depth through the uniforms `tColor`
   * and `tDepth`, the same pass is run once more over the layer alone, with the layer's own depth in the depth's
   * place, and that is the colour laid. A last pass without those two lays the layer as it is drawn. The
   * material's uniforms stand as `accumulate` leaves them when this returns.
   */
  accumulateUnder(material: THREE.RawShaderMaterial | undefined, layers: readonly SampleLayer[]): void;
}

/** One thing laid over a sample after the scene's last pass and before the sum: a line of the words that float. */
export interface SampleLayer {
  /** The part of the picture it can touch, in pixels from the lower left: x, y, width, height. */
  rect: readonly [number, number, number, number];
  /**
   * Draws it alone into the target that is bound and cleared: its plain colour (not multiplied by its cover), its
   * cover as alpha, and its own depth, the way the scene target's depth is written. What stands before it in
   * `sceneDepth` hides it. `below` is what lies under it in the picture, as the last pass leaves it at a weight
   * of one, with every layer further off laid over: the layer may read it and never writes it.
   */
  draw(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, sceneDepth: THREE.DepthTexture, below: THREE.Texture): void;
}

/** A scene the frame renderer can draw: the world, or until it stands the heavy test scene. */
export interface DrawableScene {
  readonly name: string;
  /** True for a scene that is a stand-in for the world. */
  readonly standIn: boolean;
  readonly camera: THREE.PerspectiveCamera;
  /** The lens for the film look: aperture radius and focus distance in metres. Radius 0 is a pinhole. */
  readonly lens: { apertureM: number; focusM: number };
  readonly grade: GradeNumbers;
  /** Puts everything that moves where it is at this time. A pure function of the time and the seed. */
  setTime(seconds: number): void;
  /**
   * Once a frame, before its samples: shadow maps and the like, at the middle of the open shutter.
   * `tier` is the name of the tier the frame is drawn at, as `tiers` of the config has it. `tierSamples` is the
   * count of samples this frame is drawn with, which is 1 for a diagnostic view at any tier: what is drawn
   * otherwise by tier is found by the name, never by the count.
   */
  beginFrame(frame: FrameRenderer, seconds: number, tierSamples: number, tier: string): void;
  /** Draws one sample and adds it to the frame through ctx.accumulate. */
  drawSample(ctx: SampleContext): void;
  /**
   * What moved by itself since this was asked last: a ball round each place where a thing stood before and each
   * place where it stands now, where the thing is not where it was (it moved, it bent, it came or it went). Null
   * where the scene cannot tell; a scene without the member cannot tell. The eyes are not among them: the frame
   * renderer sees by itself whether they moved. It is asked once a frame (`gather` of a draw reads it).
   */
  takeMoved?(): readonly (Ball | Box)[] | null;
}

/** The grade's numbers. They move to config/look.json when the quality team creates it (look). */
export interface GradeNumbers {
  exposure: number;
  /** Lift of the darks, the middle's tint and the gain of the lights, in linear light. */
  shadowTint: [number, number, number];
  highlightTint: [number, number, number];
  saturation: number;
  contrast: number;
  vignette: number;
}

const FULLSCREEN_VERT = /* glsl */ `
precision highp float;
in vec3 position;
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const ADD_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
uniform float uWeight;
out vec4 outColor;
void main() {
  vec3 c = texelFetch(tColor, ivec2(gl_FragCoord.xy), 0).rgb;
  outColor = vec4(c * uWeight, uWeight);
}
`;

/**
 * The filmic curve and the display's transfer, as the last pass applies them: `toSrgb(filmic(c))` on linear light.
 * One source. The last pass reads them here, and so do the drawers that write straight into the layer of a
 * session, where no last pass runs (src/core/standins.ts, src/core/words.ts).
 */
export const DISPLAY_GLSL = /* glsl */ `// A filmic curve (the fitted ACES curve of K. Narkowicz), on linear light.
vec3 filmic(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}
vec3 toSrgb(vec3 c) {
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055;
  return mix(lo, hi, step(vec3(0.0031308), c));
}`;

const GRADE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tAccum;
uniform vec2 uResolution;
uniform float uExposure;
uniform vec3 uShadowTint;
uniform vec3 uHighlightTint;
uniform float uSaturation;
uniform float uContrast;
uniform float uVignette;
uniform int uPlain;
out vec4 outColor;

${DISPLAY_GLSL}
// The contrast, about the middle of the curve's range: a power on each half. Nothing, the middle and the top stay
// where they are, the slope at the middle is the contrast, and at a contrast of 1 a colour is left as it is. No
// channel that holds light is cut to nothing: a straight line through the middle takes the same from every channel
// of a dark colour and leaves the highest alone, red over black (MEASURED Dec 3, 2026, at the start of the world).
vec3 contrastAbout(vec3 c, float contrast) {
  vec3 lo = 0.5 * pow(2.0 * c, vec3(contrast));
  vec3 hi = 1.0 - 0.5 * pow(2.0 * (1.0 - c), vec3(contrast));
  return mix(lo, hi, step(vec3(0.5), c));
}
// A fixed pattern of half a step, so that smooth ramps do not band at 8 bits.
float pattern(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))) - 0.5;
}
void main() {
  vec4 a = texelFetch(tAccum, ivec2(gl_FragCoord.xy), 0);
  vec3 c = a.rgb;
  if (uPlain == 1) { outColor = vec4(clamp(c, 0.0, 1.0), 1.0); return; }
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 q = uv - 0.5;
  float vig = 1.0 - uVignette * smoothstep(0.25, 0.95, dot(q, q) * 2.2);
  c *= uExposure * vig;
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(luma), c, uSaturation);
  float t = clamp(luma * 2.0, 0.0, 1.0);
  c *= mix(uShadowTint, uHighlightTint, t);
  c = filmic(c);
  c = contrastAbout(c, uContrast);
  c = pow(c, vec3(mix(1.0, 1.0 / uContrast, 0.5)));
  c = toSrgb(c);
  c += pattern(gl_FragCoord.xy) / 255.0;
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
`;

const COPY_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
out vec4 outColor;
void main() { outColor = vec4(texelFetch(tColor, ivec2(gl_FragCoord.xy), 0).rgb, 1.0); }
`;

/**
 * Gathers a frame into what the frames before it left (`gather` of a draw): each pixel's place in the world is
 * read from the frame's depth and looked up where the frame before saw it, so that a turn of the head moves what
 * was gathered with the picture. What comes from before is held inside the lowest and the highest of the new
 * frame's nine pixels round the place: a thing that moved, or a place that was hidden, leaves no trail. In linear
 * light, before the grade.
 * What rides with the eyes (a hand, the tool in it) does not stand in the world: while the head turns it stays at
 * its place of the picture. So beside the picture the depth of each pixel's thing before the eyes is kept (in the
 * fourth channel, which nothing after reads). A pixel whose thing was not where the world's way says, as deep as
 * that way says, but was at the pixel's own place as deep as now, takes what was gathered at its own place where
 * that lies within the new frame's nine pixels: a hand keeps its outline and a thin handle stays whole through a
 * turn. A pixel that was at neither (a creature that moves by itself, a place that came out from behind a thing,
 * one the frame before did not see at all) takes the new frame alone, and the gathering begins anew there: held
 * within nine pixels of one sample each, the past of another thing still showed as a second outline behind a leg
 * that moves.
 * What was gathered is read between its pixels by a curve through four of them each way (the Catmull-Rom spline,
 * in nine reads that each mix two pixels), not by a straight mix of two: read so, frame after frame while the
 * head moves, the picture keeps its edges, where the straight mix softens it a little more with every frame. At
 * rest a place is read at its own pixel and nothing is mixed.
 */
/** The rule of rest at a pixel, for the two passes that ask it: both read the same balls. */
const CALM_GLSL = /* glsl */ `
uniform vec3 uEyes;
uniform int uMovedCount;
uniform vec4 uMoved[${MOVED_MOST}];
uniform int uBoxCount;
uniform vec3 uBoxLow[${BOXES_MOST}];
uniform vec3 uBoxHigh[${BOXES_MOST}];
// Whether nothing that moved lies on the way from the eyes to a point of the world, the point itself counted.
bool calm(vec3 point) {
  vec3 way = point - uEyes;
  float whole = max(dot(way, way), 1e-12);
  for (int k = 0; k < ${MOVED_MOST}; k++) {
    if (k >= uMovedCount) break;
    vec3 to = uMoved[k].xyz - uEyes;
    vec3 off = to - way * clamp(dot(to, way) / whole, 0.0, 1.0);
    if (dot(off, off) < uMoved[k].w * uMoved[k].w) return false;
  }
  // A box (a sheet of water that moved, ./moved.ts): whether the way, a little further than the point, goes through it.
  vec3 along = vec3(abs(way.x) < 1e-9 ? 1e-9 : way.x, abs(way.y) < 1e-9 ? 1e-9 : way.y, abs(way.z) < 1e-9 ? 1e-9 : way.z);
  for (int k = 0; k < ${BOXES_MOST}; k++) {
    if (k >= uBoxCount) break;
    vec3 a = (uBoxLow[k] - uEyes) / along;
    vec3 b = (uBoxHigh[k] - uEyes) / along;
    vec3 first = min(a, b);
    vec3 last = max(a, b);
    if (max(max(first.x, first.y), max(first.z, 0.0)) <= min(min(last.x, last.y), min(last.z, ${(1 + BOX_FURTHER).toFixed(6)}))) return false;
  }
  return true;
}
`;

/** Whether the scene has told what moved by itself, in no more balls and boxes than the gathering's pass takes: without that no frame is at rest. */
function toldWithin(moved: readonly (Ball | Box)[] | null): moved is readonly (Ball | Box)[] {
  return moved !== null && moved.filter((m) => m.length === 4).length <= MOVED_MOST && moved.filter((m) => m.length === 6).length <= BOXES_MOST;
}

/**
 * A frame at rest, kept whole: its light as it was drawn, and beside it whether the pixel was at rest in it. One
 * layer of the kept frames takes it, the layer of the frame's place in the round.
 */
const KEEP_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tNow;
uniform sampler2D tDepth;
uniform mat4 uBackToWorld;
uniform vec2 uSize;
${CALM_GLSL}
out vec4 outColor;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec2 uv = gl_FragCoord.xy / uSize;
  vec4 world = uBackToWorld * vec4(uv * 2.0 - 1.0, texelFetch(tDepth, p, 0).r * 2.0 - 1.0, 1.0);
  outColor = vec4(texelFetch(tNow, p, 0).rgb, calm(world.xyz / world.w) ? 1.0 : 0.0);
}
`;

/**
 * The numbers of the gathering's rules at the rim of a thing and in calm air while the eyes move, spliced into the
 * gathering's shader below. They stay here, named and commented, by the deputy's word of Dec 8 on ask Q; no key of
 * the config holds them. tests/core/gather-rim.test.ts pins them and the lines of the shader that use them.
 */
export const GATHER_RIM = {
  /** The rim of a thing: by how much of its depth one of a pixel's nine must lie before or behind the pixel itself. */
  deeper: 0.1,
  /** The least share of the new frame on the nearer side of such a rim while the eyes move. */
  share: 0.3,
  /** How far the light on a rim's two sides must stand apart, as a share of their sum, for the rim to count at all. */
  faint: 0.1,
  /** From how far apart the rim counts in full. */
  plain: 0.3,
  /** How many times the spread of the light inside the two sides is taken off what sets them apart. */
  grain: 2,
  /** By how much the new frame's share falls, while the eyes move, at a pixel that stood and has no rim in its nine. */
  calm: 0.5,
} as const;

/** A number as the shader's language writes a float: with its point. */
function asFloat(n: number): string {
  return Number.isInteger(n) ? n.toFixed(1) : String(n);
}

export const GATHER_FRAG = /* glsl */ `
precision highp float;
precision highp sampler2DArray;
uniform sampler2D tNow;
uniform sampler2D tBefore;
uniform sampler2D tDepth;
uniform sampler2DArray tKept;
uniform mat4 uBackToWorld;
uniform mat4 uWorldToBefore;
uniform vec2 uSize;
uniform float uShare;
uniform int uHas;
uniform int uRest;
uniform int uKept;
${CALM_GLSL}
out vec4 outColor;
vec3 before(vec2 at) {
  vec2 place = at * uSize;
  vec2 mid = floor(place - 0.5) + 0.5;
  vec2 f = place - mid;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2;
  vec2 t0 = (mid - 1.0) / uSize;
  vec2 t12 = (mid + w2 / w12) / uSize;
  vec2 t3 = (mid + 2.0) / uSize;
  vec3 c = texture(tBefore, vec2(t0.x, t0.y)).rgb * (w0.x * w0.y)
    + texture(tBefore, vec2(t12.x, t0.y)).rgb * (w12.x * w0.y)
    + texture(tBefore, vec2(t3.x, t0.y)).rgb * (w3.x * w0.y)
    + texture(tBefore, vec2(t0.x, t12.y)).rgb * (w0.x * w12.y)
    + texture(tBefore, vec2(t12.x, t12.y)).rgb * (w12.x * w12.y)
    + texture(tBefore, vec2(t3.x, t12.y)).rgb * (w3.x * w12.y)
    + texture(tBefore, vec2(t0.x, t3.y)).rgb * (w0.x * w3.y)
    + texture(tBefore, vec2(t12.x, t3.y)).rgb * (w12.x * w3.y)
    + texture(tBefore, vec2(t3.x, t3.y)).rgb * (w3.x * w3.y);
  return c;
}
// Whether what was gathered held a thing so deep before the eyes at a pixel: between the least and the most of the
// nine depths round it. The depths are kept as half floats, eleven bits of each: so much they may be off.
bool wasThere(ivec2 q, float deep) {
  ivec2 last = ivec2(uSize) - 1;
  float lo = deep;
  float hi = deep;
  bool first = true;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      float d = texelFetch(tBefore, clamp(q + ivec2(i, j), ivec2(0), last), 0).a;
      lo = first ? d : min(lo, d);
      hi = first ? d : max(hi, d);
      first = false;
    }
  }
  float off = hi / 1024.0;
  return deep >= lo - off && deep <= hi + off;
}
// The rim of a thing: by how much of its depth one of a pixel's nine must lie before or behind the pixel itself.
const float EDGE_DEEPER = ${asFloat(GATHER_RIM.deeper)};
// The least share of the new frame on the nearer side of such a rim while the eyes move.
const float EDGE_SHARE = ${asFloat(GATHER_RIM.share)};
// How far the light on the two sides of a rim must stand apart, as a share of their sum, for the rim to count: under
// EDGE_FAINT not at all (a thing lost behind a shaft of light: a new frame's grain alone tells its sides apart), from
// EDGE_PLAIN up in full.
const float EDGE_FAINT = ${asFloat(GATHER_RIM.faint)};
const float EDGE_PLAIN = ${asFloat(GATHER_RIM.plain)};
// While the eyes move, by how much the new frame's share falls at a pixel that stood and whose nine lie at one
// depth (lit air before a far thing, the inside of a broad thing): no rim is near to fade there, and the grain of
// one frame is gathered away over twice as many frames.
const float CALM_SHARE = ${asFloat(GATHER_RIM.calm)};
// How many times the spread of the light inside the two sides is taken off what sets them apart: the grain of one
// frame of lit air is no rim.
const float EDGE_GRAIN = ${asFloat(GATHER_RIM.grain)};
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy);
  vec4 now = texelFetch(tNow, p, 0);
  vec2 uv = gl_FragCoord.xy / uSize;
  vec4 world = uBackToWorld * vec4(uv * 2.0 - 1.0, texelFetch(tDepth, p, 0).r * 2.0 - 1.0, 1.0);
  // How deep before the eyes the pixel's thing stands: kept beside the picture for the frame after this one.
  float deep = 1.0 / world.w;
  outColor = vec4(now.rgb, deep);
  if (uHas == 0) return;
  // At rest: the eyes stand where they stood the frame before, and nothing that moved lies before the pixel's
  // thing or is it. What was gathered at the pixel is of the same thing, seen from another place inside the
  // pixel: it is taken as it is, the plain running mean, held within nothing.
  if (uRest == 1 && calm(world.xyz / world.w)) {
    // One whole round of frames is kept, and the pixel was at rest in each: the picture is their plain mean. Each
    // place in the pixel counts once and as much as every other, so where nothing changes the sum is the same sum
    // at every frame, to the last bit, and the picture stands; where a look moves something by the clock, the
    // mean is of as many frames as before.
    if (uKept > 0) {
      vec3 sum = vec3(0.0);
      float rested = 0.0;
      for (int k = 0; k < uKept; k++) {
        vec4 one = texelFetch(tKept, ivec3(p, k), 0);
        sum += one.rgb;
        rested += one.a;
      }
      if (rested > float(uKept) - 0.5 && !(any(isnan(sum)) || any(isinf(sum)))) {
        outColor = vec4(sum / float(uKept), deep);
        return;
      }
    }
    vec3 mean = texelFetch(tBefore, p, 0).rgb;
    if (!(any(isnan(mean)) || any(isinf(mean)))) {
      outColor = vec4(mix(mean, now.rgb, uShare), deep);
      return;
    }
  }
  vec3 lo = now.rgb;
  vec3 hi = now.rgb;
  vec3 loHere = now.rgb;
  vec3 hiHere = now.rgb;
  vec3 here = vec3(0.0);
  vec3 beyond = vec3(0.0);
  vec3 here2 = vec3(0.0);
  vec3 beyond2 = vec3(0.0);
  float heres = 0.0;
  float beyonds = 0.0;
  bool nearer = true;
  ivec2 last = ivec2(uSize) - 1;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      ivec2 q = clamp(p + ivec2(i, j), ivec2(0), last);
      vec3 c = texelFetch(tNow, q, 0).rgb;
      lo = min(lo, c);
      hi = max(hi, c);
      vec4 w = uBackToWorld * vec4((vec2(q) + 0.5) / uSize * 2.0 - 1.0, texelFetch(tDepth, q, 0).r * 2.0 - 1.0, 1.0);
      float d = 1.0 / w.w;
      if (abs(d - deep) > EDGE_DEEPER * min(d, deep)) {
        beyond += c;
        beyond2 += c * c;
        beyonds += 1.0;
        if (d < deep) nearer = false;
      } else {
        loHere = min(loHere, c);
        hiHere = max(hiHere, c);
        here += c;
        here2 += c * c;
        heres += 1.0;
      }
    }
  }
  // Behind the rim of a nearer thing what was gathered is held to the light of the pixels at this pixel's own
  // depth: the nearer thing's light does not bleed into what stands behind it.
  if (!nearer) { lo = loHere; hi = hiHere; }
  vec4 was = uWorldToBefore * (world / world.w);
  vec2 at = was.w > 0.0 ? was.xy / was.w * 0.5 + 0.5 : vec2(-1.0);
  bool seen = was.w > 0.0 && all(greaterThanEqual(at, vec2(0.0))) && all(lessThanEqual(at, vec2(1.0)));
  // What stands in the world stood, the frame before, where its depth says, and as deep as the way there says.
  bool stood = seen && wasThere(ivec2(at * uSize), was.w);
  // What rides with the eyes (a hand, the tool in it) stood at this same place of the picture, as deep as now, and
  // what was gathered of it there lies within the new frame's nine pixels (a floor keeps its depth at a pixel
  // through a turn too, but not what is drawn on it).
  vec3 own = stood ? now.rgb : before(uv);
  bool rode = !stood && wasThere(p, deep) && !(any(isnan(own)) || any(isinf(own))) && all(greaterThanEqual(own, lo)) && all(lessThanEqual(own, hi));
  // What was at neither place moved by itself in the world (a creature, a log on the water) or came out from
  // behind a thing: what was gathered where the world's way says is of another thing. The gathering begins anew
  // there with the new frame alone, so no second outline trails behind what moves.
  if (!stood && !rode) return;
  vec3 held = rode ? own : before(at);
  if (any(isnan(held)) || any(isinf(held))) return;
  // At the rim of a thing (some of the nine pixels lie more than EDGE_DEEPER of their depth before or behind this
  // one) what was gathered is read between pixels as it is carried, frame after frame, and a thin thing fades
  // into what stands behind it. On the rim's nearer side (no pixel of the nine lies before this one: the thin
  // thing itself) the new frame counts for EDGE_SHARE at least, by as much as the light on the rim's two sides
  // stands apart once EDGE_GRAIN times the spread inside the two sides is taken off it. The side behind keeps the
  // gathering's own share: lit air behind a strand is gathered as lit air is elsewhere.
  float share = uShare;
  if (beyonds > 0.5 && heres > 0.5 && nearer) {
    vec3 a = here / heres;
    vec3 b = beyond / beyonds;
    vec3 within = sqrt(max(here2 - heres * a * a + beyond2 - beyonds * b * b, vec3(0.0)) / max(heres + beyonds - 2.0, 1.0));
    vec3 apart = max(abs(a - b) - EDGE_GRAIN * within, vec3(0.0)) / max(a + b, vec3(1e-6));
    float plain = smoothstep(EDGE_FAINT, EDGE_PLAIN, max(apart.r, max(apart.g, apart.b)));
    share = mix(uShare, max(uShare, EDGE_SHARE), plain);
  }
  // Where no rim is near and the pixel stood, the eyes' own way carries what was gathered truly: the new frame
  // counts for less, and the grain of lit air that a rim's larger share lets through elsewhere is made up for.
  if (uRest == 0 && stood && beyonds < 0.5) share = uShare * CALM_SHARE;
  outColor = vec4(mix(clamp(held, lo, hi), now.rgb, share), deep);
}
`;

/** Lays a layer over what is under it: the layer's colour as the last pass left it, by the layer's cover. */
const LAY_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tCover;
out vec4 outColor;
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  float cover = texelFetch(tCover, px, 0).a;
  outColor = vec4(texelFetch(tColor, px, 0).rgb * cover, cover);
}
`;

/**
 * What a layer changes in the sum: its colour less what is under it, by its cover, at the sample's weight. Where
 * the layer does not cover, nothing is written at all.
 */
const CHANGE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tCover;
uniform sampler2D tBelow;
uniform float uWeight;
out vec4 outColor;
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  float cover = texelFetch(tCover, px, 0).a;
  if (cover <= 0.0) discard;
  outColor = vec4((texelFetch(tColor, px, 0).rgb - texelFetch(tBelow, px, 0).rgb) * (cover * uWeight), 0.0);
}
`;

/** The copy of a finished eye into its part of a session's layer: the part's lower left corner is `uCorner`, in the layer's pixels. */
const COPY_AT_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
uniform vec2 uCorner;
out vec4 outColor;
void main() { outColor = vec4(texelFetch(tColor, ivec2(gl_FragCoord.xy - uCorner), 0).rgb, 1.0); }
`;

function fullscreenTriangle(): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  return g;
}

/** A fullscreen pass in GLSL ES 3.0, with no blending unless asked. */
export function passMaterial(fragmentShader: string, uniforms: Record<string, THREE.IUniform>, additive = false): THREE.RawShaderMaterial {
  return new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: FULLSCREEN_VERT,
    fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
    blending: additive ? THREE.CustomBlending : THREE.NoBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.OneFactor,
    blendDstAlpha: THREE.OneFactor,
  });
}

/**
 * The WebGL extensions the render path may rest on. Phase 0, step 13, measured it: frame 45 at the preview
 * tier is the same pixels with either one alone, and the page cannot draw with neither. Both let a
 * half-float buffer be drawn into, which is where the samples are accumulated. Everything else is WebGL2 core.
 * An extension is added here only when a test proves it portable, and that is logged.
 */
export const RENDER_EXTENSIONS: readonly string[] = ['EXT_color_buffer_float', 'EXT_color_buffer_half_float'];
/** Given for reading what the graphics side is called; it changes no pixel. */
const READ_ONLY_EXTENSIONS: readonly string[] = ['WEBGL_debug_renderer_info'];

export class FrameRenderer {
  readonly renderer: THREE.WebGLRenderer;
  readonly canvas: HTMLCanvasElement;
  width = 0;
  height = 0;
  /** The WebGL extensions three.js asked the browser for and was given, in the order asked. */
  readonly extensionsGiven: string[] = [];
  /** Every extension name three.js asked for, given or not. */
  readonly extensionsAsked: string[] = [];
  readonly extensionsRefused: string[] = [];
  sceneTarget!: THREE.WebGLRenderTarget;
  private accum!: THREE.WebGLRenderTarget;
  private final!: THREE.WebGLRenderTarget;
  private readonly quad: THREE.Mesh;
  private readonly quadScene = new THREE.Scene();
  private readonly quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly addMaterial: THREE.RawShaderMaterial;
  private readonly gradeMaterial: THREE.RawShaderMaterial;
  private readonly copyMaterial: THREE.RawShaderMaterial;
  private readonly copyAtMaterial: THREE.RawShaderMaterial;
  private readonly gatherMaterial: THREE.RawShaderMaterial;
  private readonly keepMaterial: THREE.RawShaderMaterial;
  private readonly layMaterial: THREE.RawShaderMaterial;
  private readonly changeMaterial: THREE.RawShaderMaterial;
  /** The buffers the layers of a sample go through, by the size of the picture: made when a layer is first laid at that size. */
  private readonly under = new Map<string, { below: THREE.WebGLRenderTarget; layer: THREE.WebGLRenderTarget; aired: THREE.WebGLRenderTarget }>();
  /** The buffers of one eye of a session, made when an eye of that size is first drawn (drawEye). */
  private eye: { width: number; height: number; scene: THREE.WebGLRenderTarget; accum: THREE.WebGLRenderTarget; final: THREE.WebGLRenderTarget } | null = null;
  /**
   * What the frames of a page that draws by itself have gathered (`gather` of a draw): two buffers of the picture's
   * size, written in turn; which of them holds the newest; whether anything is gathered yet; how many frames went
   * in; and the way from the world into the frame before. A draw without `gather` and a new size forget it.
   * `shown` is made when a frame first has layers (the words that float): they are laid over a copy of what was
   * gathered and are never gathered themselves, so a line of words stands as sharp as in a frame drawn alone.
   */
  private gathered: { into: [THREE.WebGLRenderTarget, THREE.WebGLRenderTarget]; shown: THREE.WebGLRenderTarget | null; newest: 0 | 1; has: boolean; turn: number; rest: number; worldToBefore: THREE.Matrix4; kept: THREE.WebGLArrayRenderTarget | null; round: number; whole: number; refused: boolean } | null = null;
  /** The times the graphics side refused the buffer of the frames kept whole (`keptRefused`). */
  private refusals = 0;
  /** The times a lost graphics context was given back to this canvas, by the canvas's own word (`givenBacks`). */
  private backs = 0;
  /** Whether the deletes of this context are hushed (`hushDeletes`), and what was refused before one of them and is still owed to a frame's check. */
  private hushed = false;
  private readonly owed: number[] = [];
  /** Counts of the last frame drawn: draw calls and triangles over all its passes and samples. */
  lastFrame = { calls: 0, triangles: 0, samples: 0 };

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    // `depth: true`: the flat view draws into its own targets and needs no depth on the canvas, but the layer of a
    // session takes its depth from what the context was asked for (three's session manager), and the grey world
    // drawn straight into that layer needs one.
    const gl = canvas.getContext('webgl2', {
      antialias: false, alpha: false, depth: true, stencil: false, premultipliedAlpha: false,
      preserveDrawingBuffer: true, powerPreference: 'default', desynchronized: false,
    });
    if (!gl) throw new Error('This browser gives no WebGL2 context, and the world is drawn with WebGL2.');
    // One render path with only the extensions Phase 0 proved portable (kit/05-ARCHITECTURE.md, Stack):
    // three.js asks for more at its start, and every one that is not on the list is refused here, so nothing
    // the world draws can come to rest on it. What was asked, given and refused is kept for info().
    const ask = gl.getExtension.bind(gl);
    gl.getExtension = ((name: string) => {
      if (!this.extensionsAsked.includes(name)) this.extensionsAsked.push(name);
      if (!RENDER_EXTENSIONS.includes(name) && !READ_ONLY_EXTENSIONS.includes(name)) {
        if (!this.extensionsRefused.includes(name)) this.extensionsRefused.push(name);
        return null;
      }
      const got = ask(name);
      if (got && !this.extensionsGiven.includes(name)) this.extensionsGiven.push(name);
      return got;
    }) as typeof gl.getExtension;

    this.renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: false, alpha: false, preserveDrawingBuffer: true });
    // After three.js's own listener, which makes its side anew: the times are counted by the canvas's word, since
    // a context that is lost and given back between two frames is never met lost by a frame (`givenBacks`).
    canvas.addEventListener('webglcontextrestored', () => {
      this.backs += 1;
    });
    this.renderer.setPixelRatio(1);
    // The shapes of a frame are drawn in an order that the list gives, not the moment a file was read (./draw-order.ts).
    this.renderer.setOpaqueSort(solidOrder);
    this.renderer.setTransparentSort(seenThroughOrder);
    this.renderer.autoClear = false;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.info.autoReset = false;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.debug.checkShaderErrors = true;
    if (!this.extensionsGiven.includes('EXT_color_buffer_float') && !this.extensionsGiven.includes('EXT_color_buffer_half_float')) {
      throw new Error('This browser cannot draw into a half-float buffer (EXT_color_buffer_float or EXT_color_buffer_half_float), and the samples are accumulated in one.');
    }

    this.quad = new THREE.Mesh(fullscreenTriangle());
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
    this.addMaterial = passMaterial(ADD_FRAG, { tColor: { value: null }, uWeight: { value: 1 } }, true);
    this.gradeMaterial = passMaterial(GRADE_FRAG, {
      tAccum: { value: null }, uResolution: { value: new THREE.Vector2(1, 1) }, uExposure: { value: 1 },
      uShadowTint: { value: new THREE.Vector3(1, 1, 1) }, uHighlightTint: { value: new THREE.Vector3(1, 1, 1) },
      uSaturation: { value: 1 }, uContrast: { value: 1 }, uVignette: { value: 0 }, uPlain: { value: 0 },
    });
    this.copyMaterial = passMaterial(COPY_FRAG, { tColor: { value: null } });
    this.gatherMaterial = passMaterial(GATHER_FRAG, {
      tNow: { value: null }, tBefore: { value: null }, tDepth: { value: null }, uBackToWorld: { value: new THREE.Matrix4() },
      uWorldToBefore: { value: new THREE.Matrix4() }, uSize: { value: new THREE.Vector2(1, 1) }, uShare: { value: 1 }, uHas: { value: 0 },
      uRest: { value: 0 }, tKept: { value: null }, uKept: { value: 0 }, uEyes: { value: new THREE.Vector3() }, uMovedCount: { value: 0 }, uMoved: { value: Array.from({ length: MOVED_MOST }, () => new THREE.Vector4()) }, uBoxCount: { value: 0 }, uBoxLow: { value: Array.from({ length: BOXES_MOST }, () => new THREE.Vector3()) }, uBoxHigh: { value: Array.from({ length: BOXES_MOST }, () => new THREE.Vector3()) },
    });
    // The pass that keeps a frame whole asks the rule of rest with the gathering's own numbers: the same uniforms.
    const g = this.gatherMaterial.uniforms;
    this.keepMaterial = passMaterial(KEEP_FRAG, { tNow: g.tNow, tDepth: g.tDepth, uBackToWorld: g.uBackToWorld, uSize: g.uSize, uEyes: g.uEyes, uMovedCount: g.uMovedCount, uMoved: g.uMoved, uBoxCount: g.uBoxCount, uBoxLow: g.uBoxLow, uBoxHigh: g.uBoxHigh });
    this.copyAtMaterial = passMaterial(COPY_AT_FRAG, { tColor: { value: null }, uCorner: { value: new THREE.Vector2(0, 0) } });
    // Over what is under it: the colour goes in multiplied by the cover, and what is under keeps the rest.
    this.layMaterial = passMaterial(LAY_FRAG, { tColor: { value: null }, tCover: { value: null } });
    this.layMaterial.blending = THREE.CustomBlending;
    this.layMaterial.blendEquation = THREE.AddEquation;
    this.layMaterial.blendSrc = THREE.OneFactor;
    this.layMaterial.blendDst = THREE.OneMinusSrcAlphaFactor;
    this.layMaterial.blendSrcAlpha = THREE.OneFactor;
    this.layMaterial.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
    // Into the sum, as every sample goes: added. What a layer takes away from under it goes in below nought.
    this.changeMaterial = passMaterial(CHANGE_FRAG, { tColor: { value: null }, tCover: { value: null }, tBelow: { value: null }, uWeight: { value: 1 } }, true);
    this.setSize(canvas.width || 1280, canvas.height || 720);
  }

  /** The drawing buffer and every buffer behind it, in real pixels: one device pixel to one picture pixel. */
  setSize(width: number, height: number): void {
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 16 || height < 16) throw new Error(`A picture size is two whole numbers of 16 or more; got ${width}x${height}.`);
    const max = this.renderer.capabilities.maxTextureSize;
    if (width > max || height > max) throw new Error(`${width}x${height} is over this machine's largest texture (${max}).`);
    if (width === this.width && height === this.height) return;
    this.width = width;
    this.height = height;
    // The buffer only. How large the canvas is shown is the page's business (src/capture/interface.ts).
    this.renderer.setSize(width, height, false);
    for (const t of [this.sceneTarget, this.accum, this.final]) t?.dispose();
    this.sceneTarget?.depthTexture?.dispose();
    this.dropUnder();
    this.dropGathered();
    const half = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, colorSpace: THREE.NoColorSpace };
    this.sceneTarget = new THREE.WebGLRenderTarget(width, height, { ...half, depthBuffer: true, stencilBuffer: false, samples: 0 });
    const depth = new THREE.DepthTexture(width, height, THREE.UnsignedIntType);
    depth.minFilter = THREE.NearestFilter;
    depth.magFilter = THREE.NearestFilter;
    this.sceneTarget.depthTexture = depth;
    this.accum = new THREE.WebGLRenderTarget(width, height, { ...half, depthBuffer: false, stencilBuffer: false, samples: 0 });
    this.final = new THREE.WebGLRenderTarget(width, height, {
      type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
      generateMipmaps: false, colorSpace: THREE.NoColorSpace, depthBuffer: false, stencilBuffer: false, samples: 0,
    });
  }

  /** How many frames stand in what was gathered (`gather` of a draw): none where the last draw did not gather. */
  get gatheredFrames(): number {
    return this.gathered?.turn ?? 0;
  }

  /**
   * How many frames in a row, up to the last one, were gathered at rest: the eyes stood as they stood the frame
   * before and the scene told what moved by itself (`takeMoved`). None where the last draw did not gather.
   */
  get gatheredAtRest(): number {
    return this.gathered?.rest ?? 0;
  }

  /**
   * How many frames in a row, up to the last one, are kept whole beside what was gathered: at most one round of
   * a frame's places in the pixel (`keptFrames`). Where a whole round is kept, a pixel that was at rest in each of
   * them shows their plain mean. None where the page keeps none.
   */
  get keptWhole(): number {
    return this.gathered?.whole ?? 0;
  }

  /**
   * How many times the graphics side refused the buffer of the frames kept whole (no memory left for it, or a
   * buffer of layers it cannot draw into). After a refusal the page keeps none at that size and shows what it
   * gathers, as it did before it kept any; a picture of another size asks once more.
   */
  get keptRefused(): number {
    return this.refusals;
  }

  /**
   * True while the graphics context is taken from the page (a driver that starts anew, a tab laid aside on a
   * phone or a headset): no call draws anything until it is given back.
   */
  get lost(): boolean {
    return this.renderer.getContext().isContextLost();
  }

  /**
   * How many times a lost graphics context was given back, counted by the canvas's own event. A frame that asks
   * `lost` learns of a loss only while it lasts: a tab laid aside draws no frame, and its context can be taken
   * and given back before the next one. Who draws by itself compares this count with the one it last saw.
   */
  get givenBacks(): number {
    return this.backs;
  }

  /**
   * After the graphics context was lost and given back: three.js makes every buffer anew at the next draw, and
   * what was gathered went with the old ones, so the gathering starts anew too. The old buffers are forgotten
   * and not deleted: three.js would delete them by the handles of the context that is gone, and the graphics
   * side refuses such a call (MEASURED in tests/core/page.test.mjs: WebGL error 0x502 at the next check). What
   * was refused of that kind since the context came back (a resize before the first frame drops buffers of the
   * old size) is read away here, so that the check of the first frame speaks of that frame alone; and from here
   * on what a delete is refused is laid to no frame (`hushDeletes`).
   */
  givenBack(): void {
    this.gathered = null;
    const gl = this.renderer.getContext();
    const most = 64;
    for (let n = 0; n < most && gl.getError() !== gl.NO_ERROR; n += 1);
    this.owed.length = 0;
    this.hushDeletes(gl);
  }

  /**
   * From the first time a context was given back, what a delete is refused is laid to no frame. Whatever three.js
   * made before the loss it deletes by the old context's handles whenever it is dropped later: a stand-in whose
   * model came in, a line of words that ended, buffers of an old size. The graphics side refuses each such call
   * (0x502), at any frame from then on, and such a refusal says nothing about what a frame shows. So each delete
   * first reads what was refused before it, which a frame's check still owes (`checkGraphics`), and then reads
   * away what the delete itself raised. The names are the context's own, read from it. A page that never lost
   * its context never comes here: its deletes are the browser's, and none of this is paid.
   */
  private hushDeletes(gl: WebGLRenderingContext | WebGL2RenderingContext): void {
    if (this.hushed) return;
    this.hushed = true;
    const most = 8;
    const all = gl as unknown as Record<string, unknown>;
    const names: string[] = [];
    for (const name in gl) if (name.startsWith('delete') && typeof all[name] === 'function') names.push(name);
    for (const name of names) {
      const drop = (all[name] as (...given: unknown[]) => void).bind(gl);
      all[name] = (...given: unknown[]): void => {
        for (let e = gl.getError(); e !== gl.NO_ERROR && this.owed.length < most; e = gl.getError()) this.owed.push(e);
        drop(...given);
        for (let n = 0; n < most && gl.getError() !== gl.NO_ERROR; n += 1);
      };
    }
  }

  /** Whether the eyes look as they looked in the frame gathered last, to the last bit: asked before a frame's sample is taken. */
  private eyesAsBefore(camera: THREE.PerspectiveCamera): boolean {
    const g = this.gathered;
    if (!g || !g.has) return false;
    camera.aspect = this.width / this.height;
    camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    return new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).equals(g.worldToBefore);
  }

  private dropGathered(): void {
    if (!this.gathered) return;
    for (const target of this.gathered.into) target.dispose();
    this.gathered.shown?.dispose();
    this.gathered.kept?.dispose();
    this.gathered = null;
  }

  /**
   * Lays the frame in `now` into what was gathered and gives the buffer that holds both. `camera` stands as the
   * frame's last sample left it, with no offset inside the pixel: at rest a place is looked up where it is.
   * `moved` is what the scene says moved by itself since the frame before (`takeMoved`), null where it cannot tell.
   * `round` is how many frames at rest are kept whole, the round the frame's place in the pixel goes (none: 0).
   */
  private gatherInto(now: THREE.WebGLRenderTarget, depth: THREE.DepthTexture, camera: THREE.PerspectiveCamera, share: number, moved: readonly (Ball | Box)[] | null, round: number): THREE.WebGLRenderTarget {
    const { width, height } = this;
    if (!this.gathered) {
      // Read between its pixels where the head has turned: these two alone are read by a place, not by a pixel.
      const soft = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, colorSpace: THREE.NoColorSpace, depthBuffer: false, stencilBuffer: false, samples: 0 };
      this.gathered = { into: [new THREE.WebGLRenderTarget(width, height, soft), new THREE.WebGLRenderTarget(width, height, soft)], shown: null, newest: 0, has: false, turn: 0, rest: 0, worldToBefore: new THREE.Matrix4(), kept: null, round: 0, whole: 0, refused: false };
    }
    const g = this.gathered;
    const u = this.gatherMaterial.uniforms;
    const next: 0 | 1 = g.newest === 0 ? 1 : 0;
    camera.updateMatrixWorld(true);
    u.tNow.value = now.texture;
    u.tBefore.value = g.into[g.newest].texture;
    u.tDepth.value = depth;
    (u.uWorldToBefore.value as THREE.Matrix4).copy(g.worldToBefore);
    g.worldToBefore.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    // At rest: the eyes look as they looked the frame before, to the last bit, and the scene has told what moved,
    // in no more balls and boxes than the pass takes.
    const balls = (moved ?? []).filter((m): m is Ball => m.length === 4);
    const boxes = (moved ?? []).filter((m): m is Box => m.length === 6);
    const rest = g.has && toldWithin(moved) && g.worldToBefore.equals(u.uWorldToBefore.value as THREE.Matrix4);
    u.uRest.value = rest ? 1 : 0;
    (u.uEyes.value as THREE.Vector3).setFromMatrixPosition(camera.matrixWorld);
    u.uMovedCount.value = rest ? balls.length : 0;
    u.uBoxCount.value = rest ? boxes.length : 0;
    if (rest) balls.forEach((ball, k) => (u.uMoved.value as THREE.Vector4[])[k].set(ball[0], ball[1], ball[2], ball[3]));
    if (rest) boxes.forEach((box, k) => {
      (u.uBoxLow.value as THREE.Vector3[])[k].set(box[0], box[1], box[2]);
      (u.uBoxHigh.value as THREE.Vector3[])[k].set(box[3], box[4], box[5]);
    });
    g.rest = rest ? g.rest + 1 : 0;
    (u.uBackToWorld.value as THREE.Matrix4).copy(g.worldToBefore).invert();
    u.uSize.value.set(width, height);
    u.uShare.value = share;
    u.uHas.value = g.has ? 1 : 0;
    // The frames kept whole: another round (a picture of another size comes with new buffers) begins them anew.
    if (g.round !== round) {
      g.kept?.dispose();
      g.kept = null;
      g.round = round;
      g.whole = 0;
      g.refused = false;
    }
    if (rest && round > 0 && !g.refused && !g.kept) {
      const whole = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, colorSpace: THREE.NoColorSpace, depthBuffer: false, stencilBuffer: false, samples: 0 };
      // The largest buffer the page asks for, and the one it can do without: the graphics side is asked whether
      // it holds, once, before anything is drawn into it. What was refused before is the frame's check's to tell
      // (`checkGraphics`); what this buffer raises is read here and told here.
      const gl = this.renderer.getContext();
      const most = 8;
      for (let e = gl.getError(); e !== gl.NO_ERROR && this.owed.length < most; e = gl.getError()) this.owed.push(e);
      const kept = new THREE.WebGLArrayRenderTarget(width, height, round, whole);
      this.renderer.setRenderTarget(kept, 0);
      const stands = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
      let raised = 0;
      for (let n = 0; n < most && gl.getError() !== gl.NO_ERROR; n += 1) raised += 1;
      if ((stands && raised === 0) || gl.isContextLost()) {
        g.kept = kept;
      } else {
        this.renderer.setRenderTarget(null);
        kept.dispose();
        for (let n = 0; n < most && gl.getError() !== gl.NO_ERROR; n += 1);
        g.refused = true;
        this.refusals += 1;
        console.warn(`The graphics side refused the buffer of the frames kept whole at rest (${width} x ${height}, ${round} frames): the page shows what it gathers, and keeps none at this size.`);
      }
    }
    const keeps = rest && round > 0 && g.kept !== null;
    g.whole = keeps ? Math.min(g.whole + 1, round) : 0;
    if (keeps && g.kept) {
      // The frame's place in the round is its layer: a round of frames in a row fills every layer once.
      this.quad.material = this.keepMaterial;
      this.renderer.setRenderTarget(g.kept, g.turn % round);
      this.renderer.render(this.quadScene, this.quadCamera);
    }
    u.tKept.value = g.kept?.texture ?? null;
    u.uKept.value = round > 0 && g.kept !== null && g.whole >= round ? round : 0;
    this.pass(this.gatherMaterial, g.into[next]);
    g.newest = next;
    g.has = true;
    g.turn += 1;
    return g.into[next];
  }

  private dropUnder(): void {
    for (const t of this.under.values()) {
      t.layer.depthTexture?.dispose();
      for (const target of [t.below, t.layer, t.aired]) target.dispose();
    }
    this.under.clear();
  }

  /** The buffers of a sample with layers, of the picture's own size: the last pass reads a pixel at its own place in them. */
  private underOf(width: number, height: number): { below: THREE.WebGLRenderTarget; layer: THREE.WebGLRenderTarget; aired: THREE.WebGLRenderTarget } {
    const key = `${width}x${height}`;
    let t = this.under.get(key);
    if (!t) {
      const half = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, colorSpace: THREE.NoColorSpace };
      const layer = new THREE.WebGLRenderTarget(width, height, { ...half, depthBuffer: true, stencilBuffer: false, samples: 0 });
      // The layer's depth is of the scene target's own kind: the last pass reads either the same way.
      const depth = new THREE.DepthTexture(width, height, THREE.UnsignedIntType);
      depth.minFilter = THREE.NearestFilter;
      depth.magFilter = THREE.NearestFilter;
      layer.depthTexture = depth;
      t = {
        below: new THREE.WebGLRenderTarget(width, height, { ...half, depthBuffer: false, stencilBuffer: false, samples: 0 }),
        layer,
        aired: new THREE.WebGLRenderTarget(width, height, { ...half, depthBuffer: false, stencilBuffer: false, samples: 0 }),
      };
      this.under.set(key, t);
    }
    return t;
  }

  /**
   * A sample with layers over it, into a sum (SampleContext.accumulateUnder). With `over`, the layers alone are
   * laid into the sum, which holds its picture already, and what is under them is read from `over` and not from
   * the sample: so the layers go over a picture that was gathered over frames (`gather` of a draw).
   */
  private sumUnder(material: THREE.RawShaderMaterial | undefined, layers: readonly SampleLayer[], o: { scene: THREE.WebGLRenderTarget; sum: THREE.WebGLRenderTarget; weight: number; width: number; height: number; camera: THREE.PerspectiveCamera; over?: THREE.WebGLRenderTarget }): void {
    const { renderer } = this;
    const last = material ?? this.addMaterial;
    if (last === this.addMaterial) this.addMaterial.uniforms.tColor.value = o.scene.texture;
    // The sample goes into the sum as it goes without layers: no byte of it hangs on a layer where none covers.
    last.uniforms.uWeight.value = o.weight;
    if (!o.over) this.pass(last, o.sum);
    if (layers.length === 0) return;
    const t = this.underOf(o.width, o.height);
    const targets = [t.below, t.layer, t.aired, o.sum];
    const was = { scissor: o.sum.scissor.clone(), test: o.sum.scissorTest };
    const cutTo = (rect: readonly [number, number, number, number]): void => {
      for (const target of targets) {
        target.scissor.set(rect[0], rect[1], rect[2], rect[3]);
        target.scissorTest = true;
      }
    };
    // The last pass reads the picture and its depth by these two names (src/core/look-hook.ts): a pass that has both lays its air over a layer.
    const air = material && material.uniforms.tColor && material.uniforms.tDepth ? material : null;
    last.uniforms.uWeight.value = 1;
    try {
      // What is under the layers, as the last pass leaves it at a weight of one, wherever a layer can touch.
      for (const layer of layers) {
        cutTo(layer.rect);
        renderer.setRenderTarget(t.below);
        renderer.setClearColor(0x000000, 0);
        renderer.clear(true, false, false);
        if (o.over) {
          this.copyMaterial.uniforms.tColor.value = o.over.texture;
          this.pass(this.copyMaterial, t.below);
        } else this.pass(last, t.below);
      }
      for (const layer of layers) {
        cutTo(layer.rect);
        // The layer alone: its colour, its cover, its own depth; a depth of one where it does not cover.
        renderer.setRenderTarget(t.layer);
        renderer.setClearColor(0x000000, 0);
        renderer.clear(true, true, false);
        layer.draw(renderer, o.camera, o.scene.depthTexture as THREE.DepthTexture, t.below.texture);
        let colour = t.layer.texture;
        if (air) {
          const borrowed = { colour: air.uniforms.tColor.value, depth: air.uniforms.tDepth.value };
          air.uniforms.tColor.value = t.layer.texture;
          air.uniforms.tDepth.value = t.layer.depthTexture;
          try {
            renderer.setRenderTarget(t.aired);
            renderer.setClearColor(0x000000, 0);
            renderer.clear(true, false, false);
            this.pass(air, t.aired);
          } finally {
            air.uniforms.tColor.value = borrowed.colour;
            air.uniforms.tDepth.value = borrowed.depth;
          }
          colour = t.aired.texture;
        }
        // Into the sum goes what the layer changes; and the layer is laid over what is under the next one.
        this.changeMaterial.uniforms.tColor.value = colour;
        this.changeMaterial.uniforms.tCover.value = t.layer.texture;
        this.changeMaterial.uniforms.tBelow.value = t.below.texture;
        this.changeMaterial.uniforms.uWeight.value = o.weight;
        this.pass(this.changeMaterial, o.sum);
        this.layMaterial.uniforms.tColor.value = colour;
        this.layMaterial.uniforms.tCover.value = t.layer.texture;
        this.pass(this.layMaterial, t.below);
      }
    } finally {
      last.uniforms.uWeight.value = o.weight;
      for (const target of [t.below, t.layer, t.aired]) {
        target.scissor.set(0, 0, o.width, o.height);
        target.scissorTest = false;
      }
      o.sum.scissor.copy(was.scissor);
      o.sum.scissorTest = was.test;
    }
  }

  /** Draws a fullscreen pass with a material into a target (null is the canvas). */
  pass(material: THREE.Material, target: THREE.WebGLRenderTarget | null): void {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quadScene, this.quadCamera);
  }

  /**
   * Draws one frame: every sample of the tier at its own pixel offset, lens point and shutter time,
   * summed in linear light, then the grade once. `shutter` is how long the shutter is open, in seconds.
   * `tier` is the tier's name, handed on to the scene before the samples.
   * A diagnostic view is one sample at the pixel's middle, with no grade.
   * `gather` is for the frames a page draws by itself, one after the other, and for no frame that is asked for:
   * the frame is laid into what the frames before it gathered, the new one at the share of a mean over `over`
   * frames (`gatherShare`), and a frame of one sample takes its place in the pixel and its noise from a frame of
   * `over` samples, going round, and stays the one sample of its frame as the eyes move; at rest, where a round
 * of frames is kept whole, it is cut as one of the round's samples (`gatherSample`). So what one sample leaves coarse (the grain of the air's march,
   * the edge of a cut sheet, a stair-stepped edge) evens out over the frames as it does over the samples of a
   * tier with more. A frame drawn without it is a function of its own tick alone, as ever, and forgets what was
   * gathered; so does a diagnostic view.
   */
  draw(scene: DrawableScene, opts: { time: number; samples: readonly Sample[]; shutter: number; tier: string; diagnostic?: string | null; lightGroup?: string | null; gather?: { over: number; least?: number; mostMb?: number } | null }): void {
    const { renderer, width, height } = this;
    const diagnostic = opts.diagnostic ?? null;
    // Frames of one sample gather, as the live page draws them: a frame of more samples has evened out by itself.
    const gather = diagnostic || opts.samples.length !== 1 ? null : opts.gather ?? null;
    if (!gather) this.dropGathered();
    // Asked at every frame, gathered or not: what moved before a frame that is not gathered is forgotten with it.
    const moved = scene.takeMoved?.() ?? null;
    let samples = diagnostic
      ? [{ index: 0, count: 1, pixel: [0, 0] as [number, number], lens: [0, 0] as [number, number], shutter: 0, dither: 0.5, weight: 1 }]
      : gather ? [gatherSample(this.gathered?.turn ?? 0, gather.over)] : opts.samples;
    // How many frames at rest the page keeps whole (`keptFrames`): none where the caller names no bounds for them.
    const round = gather && gather.least !== undefined && gather.mostMb !== undefined ? keptFrames(width, height, gather.over, gather.least, gather.mostMb) : 0;
    /** The layers of a frame that gathers, kept until the picture is gathered: they go over it after. */
    const kept: { material: THREE.RawShaderMaterial | undefined; layers: readonly SampleLayer[] }[] = [];
    renderer.info.reset();
    renderer.setRenderTarget(this.accum);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, false, false);

    scene.setTime(opts.time + 0.5 * opts.shutter * (samples.length > 1 ? 1 : 0));
    scene.beginFrame(this, opts.time, samples.length, opts.tier);
    // Where fewer frames are kept whole than the frames gather over, the eyes at rest go a round of just so many
    // places in the pixel, so that the kept frames are one whole round; as the eyes move, the longer round.
    // And there, where the scene has told what moved, the frame is one of the round's samples and is cut as that
    // one is (`gatherSample`): the plain mean of the kept round is then cut at every step, as a frame of so many
    // samples is. Where no frame is kept whole, or the eyes move, every frame is cut as a frame of one sample.
    if (gather && round > 0 && this.eyesAsBefore(scene.camera)) {
      const cuts = toldWithin(moved) && this.gathered?.refused !== true;
      if (cuts || round !== gather.over) samples = [gatherSample(this.gathered?.turn ?? 0, round, cuts)];
    }

    const right = new THREE.Vector3();
    const up = new THREE.Vector3();
    const forward = new THREE.Vector3();
    const focus = new THREE.Vector3();
    for (const sample of samples) {
      const time = opts.time + sample.shutter * opts.shutter;
      scene.setTime(time);
      const camera = scene.camera;
      camera.aspect = width / height;
      camera.updateMatrixWorld(true);
      const r = scene.lens.apertureM;
      if (r > 0 && (sample.lens[0] !== 0 || sample.lens[1] !== 0)) {
        right.setFromMatrixColumn(camera.matrixWorld, 0);
        up.setFromMatrixColumn(camera.matrixWorld, 1);
        forward.setFromMatrixColumn(camera.matrixWorld, 2).negate();
        focus.copy(camera.position).addScaledVector(forward, scene.lens.focusM);
        camera.position.addScaledVector(right, sample.lens[0] * r).addScaledVector(up, sample.lens[1] * r);
        camera.lookAt(focus);
      }
      if (sample.pixel[0] !== 0 || sample.pixel[1] !== 0) camera.setViewOffset(width, height, sample.pixel[0], sample.pixel[1], width, height);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      const ctx: SampleContext = {
        frame: this, sample, time, width, height, camera, sceneTarget: this.sceneTarget, diagnostic, lightGroup: opts.lightGroup ?? null,
        accumulate: (material?: THREE.RawShaderMaterial) => {
          const m = material ?? this.addMaterial;
          if (m === this.addMaterial) this.addMaterial.uniforms.tColor.value = this.sceneTarget.texture;
          m.uniforms.uWeight.value = sample.weight;
          this.pass(m, this.accum);
        },
        accumulateUnder: (material, layers) => {
          this.sumUnder(material, gather ? [] : layers, { scene: this.sceneTarget, sum: this.accum, weight: sample.weight, width, height, camera });
          if (gather && layers.length > 0) kept.push({ material, layers });
        },
      };
      scene.drawSample(ctx);
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    }

    let sum = this.accum;
    if (gather) {
      sum = this.gatherInto(this.accum, this.sceneTarget.depthTexture as THREE.DepthTexture, scene.camera, gatherShare(gather.over), moved, round);
      if (kept.length > 0 && this.gathered) {
        const half = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, colorSpace: THREE.NoColorSpace };
        const shown = (this.gathered.shown ??= new THREE.WebGLRenderTarget(width, height, { ...half, depthBuffer: false, stencilBuffer: false, samples: 0 }));
        this.copyMaterial.uniforms.tColor.value = sum.texture;
        this.pass(this.copyMaterial, shown);
        // Over what was gathered, at the camera as it stands with no offset inside the pixel: the words of a frame drawn alone.
        for (const { material, layers } of kept) this.sumUnder(material, layers, { scene: this.sceneTarget, sum: shown, weight: 1, width, height, camera: scene.camera, over: sum });
        sum = shown;
      }
    }
    this.gradeInto(this.final, sum, width, height, scene.grade, scene.grade.vignette, diagnostic !== null);
    this.copyMaterial.uniforms.tColor.value = this.final.texture;
    this.pass(this.copyMaterial, null);
    renderer.setRenderTarget(null);
    this.lastFrame = { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, samples: samples.length };
  }

  /** The last pass: the sum of the samples through the grade, the filmic curve and the display's transfer, into 8 bits. */
  private gradeInto(into: THREE.WebGLRenderTarget, sum: THREE.WebGLRenderTarget, width: number, height: number, g: GradeNumbers, vignette: number, plain: boolean): void {
    const u = this.gradeMaterial.uniforms;
    u.tAccum.value = sum.texture;
    u.uResolution.value.set(width, height);
    u.uExposure.value = g.exposure;
    u.uShadowTint.value.set(...g.shadowTint);
    u.uHighlightTint.value.set(...g.highlightTint);
    u.uSaturation.value = g.saturation;
    u.uContrast.value = g.contrast;
    u.uVignette.value = vignette;
    u.uPlain.value = plain ? 1 : 0;
    this.pass(this.gradeMaterial, into);
  }

  /**
   * Draws one eye of a session through a scene's own sample and the frame's last pass, into the eye's part of
   * the session's layer: the same passes as a frame of the flat view, with one sample through the middle of
   * each pixel, in buffers of the eye's own size. The camera is handed in whole, as the device gives the eye:
   * its place in the world and its projection, which no width of view and no shape of a picture make. The
   * grade is the scene's, without the vignette: that belongs to the edge of a frame, and an eye has none.
   * It is called only inside a frame of the session, while three's session manager lays no eye under a draw
   * (`xr.enabled` off): every pass here has its one camera.
   */
  drawEye(scene: Pick<DrawableScene, 'drawSample' | 'grade'>, o: { time: number; camera: THREE.PerspectiveCamera; layer: THREE.WebGLRenderTarget; part: readonly [number, number, number, number] }): void {
    const [x, y, width, height] = o.part;
    // An eye is no frame of the flat view: what that view gathered is of a time before the session.
    this.dropGathered();
    if (!this.eye || this.eye.width !== width || this.eye.height !== height) {
      if (this.eye) {
        for (const t of [this.eye.scene, this.eye.accum, this.eye.final]) t.dispose();
        this.eye.scene.depthTexture?.dispose();
      }
      const half = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false, colorSpace: THREE.NoColorSpace };
      const sceneTarget = new THREE.WebGLRenderTarget(width, height, { ...half, depthBuffer: true, stencilBuffer: false, samples: 0 });
      const depth = new THREE.DepthTexture(width, height, THREE.UnsignedIntType);
      depth.minFilter = THREE.NearestFilter;
      depth.magFilter = THREE.NearestFilter;
      sceneTarget.depthTexture = depth;
      this.eye = {
        width, height, scene: sceneTarget,
        accum: new THREE.WebGLRenderTarget(width, height, { ...half, depthBuffer: false, stencilBuffer: false, samples: 0 }),
        final: new THREE.WebGLRenderTarget(width, height, {
          type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
          generateMipmaps: false, colorSpace: THREE.NoColorSpace, depthBuffer: false, stencilBuffer: false, samples: 0,
        }),
      };
    }
    const eye = this.eye;
    const { renderer } = this;
    renderer.setRenderTarget(eye.accum);
    renderer.setClearColor(0x000000, 0);
    renderer.clear(true, false, false);
    const sample: Sample = { index: 0, count: 1, pixel: [0, 0], lens: [0, 0], shutter: 0, dither: 0.5, weight: 1 };
    scene.drawSample({
      frame: this, sample, time: o.time, width, height, camera: o.camera, sceneTarget: eye.scene, diagnostic: null, lightGroup: null,
      accumulate: (material?: THREE.RawShaderMaterial) => {
        const m = material ?? this.addMaterial;
        if (m === this.addMaterial) this.addMaterial.uniforms.tColor.value = eye.scene.texture;
        m.uniforms.uWeight.value = sample.weight;
        this.pass(m, eye.accum);
      },
      accumulateUnder: (material, layers) => this.sumUnder(material, layers, { scene: eye.scene, sum: eye.accum, weight: sample.weight, width, height, camera: o.camera }),
    });
    this.gradeInto(eye.final, eye.accum, width, height, scene.grade, 0, false);
    // Into the layer, the eye's part alone: the layer's own view is put back after.
    const was = { viewport: o.layer.viewport.clone(), scissor: o.layer.scissor.clone(), scissorTest: o.layer.scissorTest };
    o.layer.viewport.set(x, y, width, height);
    o.layer.scissor.set(x, y, width, height);
    o.layer.scissorTest = true;
    try {
      this.copyAtMaterial.uniforms.tColor.value = eye.final.texture;
      this.copyAtMaterial.uniforms.uCorner.value.set(x, y);
      this.pass(this.copyAtMaterial, o.layer);
    } finally {
      o.layer.viewport.copy(was.viewport);
      o.layer.scissor.copy(was.scissor);
      o.layer.scissorTest = was.scissorTest;
    }
  }

  /** A frame is trusted only if the graphics side took every call of it: one refused draw is one thing missing. Throws if not. */
  checkGraphics(): void {
    const gl = this.renderer.getContext();
    if (gl.isContextLost()) throw new Error('The graphics context was lost while this frame was drawn: the frame is not trusted. Reload the page and draw it again.');
    // What was refused before a hushed delete (`hushDeletes`) is this check's to tell as well.
    const refused: string[] = this.owed.splice(0).map((e) => `0x${e.toString(16)}`);
    for (let e = gl.getError(); e !== gl.NO_ERROR && refused.length < 8; e = gl.getError()) refused.push(`0x${e.toString(16)}`);
    if (refused.length) throw new Error(`The graphics side refused a call while this frame was drawn (WebGL error ${refused.join(', ')}): the frame is not trusted.`);
  }

  /** The largest side a buffer may have on this machine. */
  get maxSide(): number {
    return this.renderer.capabilities.maxTextureSize;
  }

  /** The finished frame as 8-bit RGB, rows from the top down. */
  readRgb(): Uint8Array {
    const { width, height } = this;
    const rgba = new Uint8Array(width * height * 4);
    this.renderer.readRenderTargetPixels(this.final, 0, 0, width, height, rgba);
    this.checkGraphics();
    const rgb = new Uint8Array(width * height * 3);
    for (let y = 0; y < height; y += 1) {
      let src = (height - 1 - y) * width * 4;
      let dst = y * width * 3;
      for (let x = 0; x < width; x += 1) {
        rgb[dst] = rgba[src];
        rgb[dst + 1] = rgba[src + 1];
        rgb[dst + 2] = rgba[src + 2];
        src += 4;
        dst += 3;
      }
    }
    return rgb;
  }

  /** What the graphics side is, for info() and the caps record. */
  describe(): { renderer: string; vendor: string; version: string; maxTextureSize: number; maxSamples: number; extensionsUsed: string[]; extensionsAsked: string[]; extensionsRefused: string[] } {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    return {
      renderer: String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)),
      vendor: String(dbg ? gl.getParameter(dbg.UNMASKED_VENDOR_WEBGL) : gl.getParameter(gl.VENDOR)),
      version: String(gl.getParameter(gl.VERSION)),
      maxTextureSize: this.renderer.capabilities.maxTextureSize,
      maxSamples: gl.getParameter(gl.MAX_SAMPLES) as number,
      extensionsUsed: this.extensionsGiven.filter((n) => n !== 'WEBGL_debug_renderer_info'),
      extensionsAsked: this.extensionsAsked.filter((n) => n !== 'WEBGL_debug_renderer_info'),
      extensionsRefused: [...this.extensionsRefused],
    };
  }
}
