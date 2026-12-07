// The heavy test scene (kit/08-BUILD-ORDER.md, Phase 0, step 8): open black water with reflections,
// fog with light shafts through a canopy, and pieces placed by seed. A load test first, and a
// stand-in for the world until the world stands. Nothing here ships; the world's code never imports
// this folder (only src/main.ts does, to hand it to the frame interface).
import * as THREE from 'three';
import { Random } from '../core/random.ts';
import { passMaterial, viewHeightDegrees, type DrawableScene, type FrameRenderer, type GradeNumbers, type SampleContext } from '../core/renderer.ts';
import { PLACE, piecesDocument, placePieces, type Piece, type PieceKind } from './pieces.ts';
import { shapeOf } from './shapes.ts';

export interface TestSceneNumbers {
  /** Horizontal field of view in capture, degrees (formats.captureFovDegrees). */
  fovDegrees: number;
  eyeHeightM: number;
}

/** The diagnostic views this stand-in scene can draw. The others are the world's and are not built. */
export const TESTSCENE_DIAGNOSTICS = ['standins', 'ids', 'albedo', 'normals', 'depth', 'water'] as const;
const MODE: Record<string, number> = { standins: 0, ids: 1, albedo: 2, normals: 3, depth: 4, water: 5 };

/** Instances in one draw: the pieces of a kind are drawn in groups, so the scene has about the draw calls a built place has. */
const BATCH = 12;

const BASE: Record<PieceKind, { color: [number, number, number]; rough: number; twoSided?: boolean; skin: 'bark' | 'plain' }> = {
  trunk: { color: [0.30, 0.26, 0.2], rough: 0.95, skin: 'bark' },
  root: { color: [0.26, 0.22, 0.16], rough: 0.95, skin: 'bark' },
  plank: { color: [0.52, 0.44, 0.33], rough: 0.85, skin: 'bark' },
  beam: { color: [0.36, 0.3, 0.22], rough: 0.9, skin: 'bark' },
  post: { color: [0.3, 0.25, 0.18], rough: 0.9, skin: 'bark' },
  vine: { color: [0.2, 0.19, 0.1], rough: 0.9, skin: 'bark' },
  drape: { color: [0.2, 0.18, 0.1], rough: 0.9, skin: 'bark' },
  moss: { color: [0.2, 0.26, 0.1], rough: 1, twoSided: true, skin: 'plain' },
  leaves: { color: [0.1, 0.2, 0.04], rough: 0.8, twoSided: true, skin: 'plain' },
  log: { color: [0.42, 0.39, 0.32], rough: 0.9, skin: 'bark' },
  branch: { color: [0.3, 0.26, 0.2], rough: 0.95, skin: 'bark' },
  fungus: { color: [0.5, 0.36, 0.2], rough: 0.8, skin: 'plain' },
};

const DIAG_VERT = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vViewPos;
varying vec3 vTint;
varying vec2 vUv;
flat varying float vInstance;
void main() {
  vec4 p = vec4(position, 1.0);
  vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
    n = mat3(instanceMatrix) * n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vTint = instanceColor;
  #else
    vTint = vec3(1.0);
  #endif
  vWorldNormal = normalize(mat3(modelMatrix) * n);
  vec4 mv = modelViewMatrix * p;
  vViewPos = mv.xyz;
  vUv = uv;
  vInstance = float(gl_InstanceID);
  gl_Position = projectionMatrix * mv;
}
`;

const DIAG_FRAG = /* glsl */ `
uniform int uMode;
uniform vec3 uBase;
uniform float uBatch;
uniform float uIsWater;
uniform float uWaterDepth;
uniform sampler2D map;
uniform float uUseMap;
varying vec3 vWorldNormal;
varying vec3 vViewPos;
varying vec3 vTint;
varying vec2 vUv;
flat varying float vInstance;
vec3 flatColour(float n) {
  // A colour of its own per piece, never near black.
  vec3 h = fract(vec3(0.6180339, 0.7548776, 0.5698403) * (n + 1.0));
  return 0.25 + 0.75 * h;
}
void main() {
  vec3 c = vec3(0.0);
  if (uMode == 0) c = vec3(1.0, 0.0, 0.6);
  else if (uMode == 1) c = flatColour(uBatch * 64.0 + vInstance);
  else if (uMode == 2) c = uBase * vTint * mix(vec3(1.0), texture2D(map, vUv).rgb, uUseMap);
  else if (uMode == 3) c = normalize(vWorldNormal) * (gl_FrontFacing ? 1.0 : -1.0) * 0.5 + 0.5;
  else if (uMode == 4) c = vec3(1.0 - exp(-length(vViewPos) / 18.0));
  else c = uIsWater > 0.5 ? mix(vec3(0.55, 0.85, 1.0), vec3(0.0, 0.15, 0.6), clamp(uWaterDepth / 3.0, 0.0, 1.0)) : vec3(0.12);
  gl_FragColor = vec4(c, 1.0);
}
`;

const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = normalize(mat3(modelMatrix) * position);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const SKY_FRAG = /* glsl */ `
uniform vec3 uSunDir;
uniform vec3 uSunColor;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float up = clamp(d.y, -1.0, 1.0);
  vec3 zenith = vec3(0.16, 0.22, 0.2);
  vec3 haze = vec3(0.62, 0.52, 0.34);
  vec3 c = mix(haze, zenith, smoothstep(0.0, 0.55, abs(up)));
  float s = max(dot(d, uSunDir), 0.0);
  c += uSunColor * (0.5 * pow(s, 6.0) + 2.2 * pow(s, 48.0) + 14.0 * pow(s, 900.0));
  gl_FragColor = vec4(c, 1.0);
}
`;

const WATER_VERT = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;
const WATER_FRAG = /* glsl */ `
precision highp sampler3D;
uniform sampler2D tMirror;
uniform sampler3D tNoise;
uniform sampler2DShadow tShadow;
uniform mat4 uShadowMatrix;
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uSkyColor;
uniform vec4 uWaves[6];
varying vec3 vWorld;
void main() {
  vec3 toEye = cameraPosition - vWorld;
  float dist = length(toEye);
  vec3 V = toEye / dist;
  // Ripples: a sum of slow waves, each a direction, a wavelength and a speed from the seed.
  vec2 g = vec2(0.0);
  vec2 dx = dFdx(vWorld.xz);
  vec2 dy = dFdy(vWorld.xz);
  for (int i = 0; i < 6; i++) {
    vec4 w = uWaves[i];
    float ph = dot(vWorld.xz, w.xy) + uTime * w.z;
    // A wave finer than the picture can hold goes out smoothly with distance, so far water lies calm
    // and two fine waves never beat against the pixels.
    float turn = abs(dot(dx, w.xy)) + abs(dot(dy, w.xy));
    g += w.xy * (w.w * cos(ph) * (1.0 - smoothstep(0.5, 1.9, turn)));
  }
  float calm = texture(tNoise, vec3(vWorld.xz * 0.021, 0.31) + vec3(uTime * 0.004, 0.0, 0.0)).r;
  g *= 0.35 + 1.1 * calm;
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  float cosV = max(dot(n, V), 0.0);
  float fres = 0.02 + 0.98 * pow(1.0 - cosV, 5.0);
  vec2 uv = gl_FragCoord.xy / uResolution + n.xz * (0.22 / (1.0 + dist * 0.12));
  vec3 refl = texture(tMirror, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
  vec4 sc = uShadowMatrix * vec4(vWorld, 1.0);
  float lit = 1.0;
  if (sc.x > 0.0 && sc.x < 1.0 && sc.y > 0.0 && sc.y < 1.0 && sc.z < 1.0) lit = texture(tShadow, vec3(sc.xy, sc.z - 0.0015));
  vec3 light = uSkyColor + uSunColor * lit * max(uSunDir.y, 0.0);
  // The black water: almost nothing comes back from under it.
  vec3 deep = vec3(0.012, 0.01, 0.006) * light;
  vec3 col = deep * (1.0 - fres) + refl * fres;
  // Duckweed and scum in drifts.
  float a = texture(tNoise, vec3(vWorld.xz * 0.043, 0.77)).r;
  float b = texture(tNoise, vec3(vWorld.xz * 0.31, 0.13)).r;
  float weed = smoothstep(0.56, 0.66, a * 0.8 + b * 0.25);
  float speck = smoothstep(0.62, 0.7, texture(tNoise, vec3(vWorld.xz * 1.7, 0.5)).r) * smoothstep(0.42, 0.56, a);
  weed = max(weed, speck * 0.8);
  vec3 weedCol = vec3(0.1, 0.13, 0.035) * (0.75 + 0.5 * b) * light * 0.3183;
  col = mix(col, weedCol + refl * 0.02, weed);
  gl_FragColor = vec4(col, 1.0);
}
`;

const FOG_FRAG = /* glsl */ `
precision highp float;
precision highp sampler3D;
precision highp sampler2DShadow;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform sampler2DShadow tShadow;
uniform sampler3D tNoise;
uniform mat4 uShadowMatrix;
uniform mat4 uInvViewProj;
uniform vec3 uCamPos;
uniform vec2 uResolution;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAmbient;
uniform float uDensity;
uniform float uFalloff;
uniform float uWaterY;
uniform float uTime;
uniform float uDither;
uniform float uMaxDist;
uniform float uWeight;
out vec4 outColor;
const int STEPS = 20;
float phaseHG(float c, float g) {
  float d = 1.0 + g * g - 2.0 * g * c;
  return (1.0 - g * g) / (12.566371 * d * sqrt(d));
}
void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec3 col = texelFetch(tColor, px, 0).rgb;
  float depth = texelFetch(tDepth, px, 0).r;
  vec2 ndc = gl_FragCoord.xy / uResolution * 2.0 - 1.0;
  vec4 wp = uInvViewProj * vec4(ndc, depth * 2.0 - 1.0, 1.0);
  vec3 ray = wp.xyz / wp.w - uCamPos;
  float dist = length(ray);
  vec3 dir = ray / dist;
  dist = min(dist, uMaxDist);
  // One fixed value a pixel from whole-number arithmetic, with no order in it across the picture,
  // so what is left of the march's steps reads as fine grain and never as stripes.
  uint hx = uint(px.x) * 1664525u + uint(px.y) * 1013904223u + 374761393u;
  hx ^= hx >> 15; hx *= 2246822519u; hx ^= hx >> 13; hx *= 3266489917u; hx ^= hx >> 16;
  float pattern = float(hx >> 8) / 16777216.0;
  float jitter = fract(pattern + uDither);
  float stepLen = dist / float(STEPS);
  float cosS = dot(dir, uSunDir);
  float phase = 0.55 * phaseHG(cosS, 0.82) + 0.3 * phaseHG(cosS, 0.35) + 0.15 * 0.0795775;
  float T = 1.0;
  vec3 L = vec3(0.0);
  for (int i = 0; i < STEPS; i++) {
    float t = (float(i) + jitter) * stepLen;
    vec3 p = uCamPos + dir * t;
    float h = max(p.y - uWaterY, 0.0);
    float n = texture(tNoise, p * vec3(0.035, 0.07, 0.035) + vec3(0.011, 0.002, 0.006) * uTime).r;
    float dens = uDensity * (0.82 * exp(-h / uFalloff) + 0.18) * (0.45 + 1.1 * n);
    vec4 sc = uShadowMatrix * vec4(p, 1.0);
    float lit = 1.0;
    if (sc.x > 0.0 && sc.x < 1.0 && sc.y > 0.0 && sc.y < 1.0 && sc.z < 1.0) lit = texture(tShadow, vec3(sc.xy, sc.z - 0.0008));
    vec3 S = uSunColor * (phase * lit) + uAmbient;
    float a = exp(-dens * stepLen);
    L += T * S * (1.0 - a);
    T *= a;
  }
  outColor = vec4((col * T + L) * uWeight, uWeight);
}
`;

function barkTexture(random: Random): THREE.DataTexture {
  const s = random.fresh('testscene.bark');
  const W = 256;
  const H = 256;
  const data = new Uint8Array(W * H * 4);
  const streak = new Float32Array(W);
  let v = 0.5;
  for (let x = 0; x < W; x += 1) {
    v = Math.min(1, Math.max(0, v + s.range(-0.22, 0.22)));
    streak[x] = v;
  }
  // Close the loop so the texture repeats without a seam.
  for (let x = 0; x < 24; x += 1) {
    const k = x / 24;
    streak[W - 24 + x] = streak[W - 24 + x] * (1 - k) + streak[0] * k;
  }
  const G = 16;
  const grid = new Float32Array(G * G);
  for (let i = 0; i < G * G; i += 1) grid[i] = s.next();
  const blotch = (x: number, y: number): number => {
    const fx = (x / W) * G;
    const fy = (y / H) * G;
    const x0 = Math.floor(fx) % G;
    const y0 = Math.floor(fy) % G;
    const x1 = (x0 + 1) % G;
    const y1 = (y0 + 1) % G;
    let tx = fx - Math.floor(fx);
    let ty = fy - Math.floor(fy);
    tx = tx * tx * (3 - 2 * tx);
    ty = ty * ty * (3 - 2 * ty);
    return (grid[y0 * G + x0] * (1 - tx) + grid[y0 * G + x1] * tx) * (1 - ty) + (grid[y1 * G + x0] * (1 - tx) + grid[y1 * G + x1] * tx) * ty;
  };
  for (let y = 0; y < H; y += 1) {
    for (let x = 0; x < W; x += 1) {
      const grain = s.range(0.86, 1.0);
      const wobble = streak[(x + Math.floor(6 * Math.sin(y * 0.049)) + W) % W];
      const b = (0.45 + 0.75 * wobble) * grain;
      const m = Math.min(1, Math.max(0, (blotch(x, y) - 0.52) * 5));
      const i = (y * W + x) * 4;
      data[i] = Math.round(255 * Math.min(1, (0.78 * b) * (1 - m) + 0.5 * m * grain));
      data[i + 1] = Math.round(255 * Math.min(1, (0.72 * b) * (1 - m) + 0.66 * m * grain));
      data[i + 2] = Math.round(255 * Math.min(1, (0.62 * b) * (1 - m) + 0.3 * m * grain));
      data[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

function noiseTexture(random: Random): THREE.Data3DTexture {
  const s = random.fresh('testscene.fognoise');
  const N = 32;
  const lattice = (g: number): Float32Array => {
    const a = new Float32Array(g * g * g);
    for (let i = 0; i < a.length; i += 1) a[i] = s.next();
    return a;
  };
  const sample = (a: Float32Array, g: number, x: number, y: number, z: number): number => {
    const f = (v: number) => v * v * (3 - 2 * v);
    const x0 = Math.floor(x) % g;
    const y0 = Math.floor(y) % g;
    const z0 = Math.floor(z) % g;
    const x1 = (x0 + 1) % g;
    const y1 = (y0 + 1) % g;
    const z1 = (z0 + 1) % g;
    const tx = f(x - Math.floor(x));
    const ty = f(y - Math.floor(y));
    const tz = f(z - Math.floor(z));
    const at = (i: number, j: number, k: number) => a[(k * g + j) * g + i];
    const c00 = at(x0, y0, z0) * (1 - tx) + at(x1, y0, z0) * tx;
    const c10 = at(x0, y1, z0) * (1 - tx) + at(x1, y1, z0) * tx;
    const c01 = at(x0, y0, z1) * (1 - tx) + at(x1, y0, z1) * tx;
    const c11 = at(x0, y1, z1) * (1 - tx) + at(x1, y1, z1) * tx;
    return (c00 * (1 - ty) + c10 * ty) * (1 - tz) + (c01 * (1 - ty) + c11 * ty) * tz;
  };
  const a4 = lattice(4);
  const a8 = lattice(8);
  const a16 = lattice(16);
  const data = new Uint8Array(N * N * N);
  for (let z = 0; z < N; z += 1) {
    for (let y = 0; y < N; y += 1) {
      for (let x = 0; x < N; x += 1) {
        const v = 0.55 * sample(a4, 4, x / 8, y / 8, z / 8) + 0.3 * sample(a8, 8, x / 4, y / 4, z / 4) + 0.15 * sample(a16, 16, x / 2, y / 2, z / 2);
        data[(z * N + y) * N + x] = Math.round(255 * Math.min(1, Math.max(0, (v - 0.2) / 0.6)));
      }
    }
  }
  const t = new THREE.Data3DTexture(data, N, N, N);
  t.format = THREE.RedFormat;
  t.type = THREE.UnsignedByteType;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.wrapR = THREE.RepeatWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

interface Batch {
  mesh: THREE.InstancedMesh;
  lit: THREE.Material;
  diag: THREE.ShaderMaterial;
  pieces: Piece[];
}

export class TestScene implements DrawableScene {
  readonly name = 'testscene';
  readonly standIn = true;
  readonly seed: number;
  readonly camera: THREE.PerspectiveCamera;
  readonly lens = { apertureM: 0.0035, focusM: 9 };
  readonly grade: GradeNumbers = {
    exposure: 1.15,
    shadowTint: [0.92, 1.0, 1.04],
    highlightTint: [1.06, 1.0, 0.9],
    saturation: 1.08,
    contrast: 1.06,
    vignette: 0.22,
  };
  readonly pieces: Piece[];
  readonly triangles: number;
  readonly drawCalls: number;
  private readonly numbers: TestSceneNumbers;
  private readonly scene = new THREE.Scene();
  private readonly world = new THREE.Group();
  private readonly batches: Batch[] = [];
  private readonly swaying: Batch[] = [];
  private readonly sun: THREE.DirectionalLight;
  private readonly sky: THREE.Mesh;
  private readonly water: THREE.Mesh;
  private readonly waterLit: THREE.ShaderMaterial;
  private readonly waterDiag: THREE.ShaderMaterial;
  private readonly fogMaterial: THREE.RawShaderMaterial;
  private readonly mirrorFog: THREE.FogExp2;
  // The view's own pass has no fog of three.js and cuts nothing. It is still given a fog of no density and a plane
  // that cuts nothing, so that a surface is drawn by one program in the mirror and in the view: a second program
  // for each surface is a second wait before the first frame. The pixels are the same (a fog of no density mixes
  // nothing in; a plane without a direction has every point on its kept side).
  private readonly noFog: THREE.FogExp2;
  private readonly noCut = [new THREE.Plane(new THREE.Vector3(0, 0, 0), 0)];
  // The mirror keeps what stands over the water, and a hand's width under it, so no gap opens at a waterline.
  private readonly clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), PLACE.waterY + 0.12);
  private readonly mirrorMatrix = new THREE.Matrix4();
  private readonly shadowMatrix = new THREE.Matrix4();
  private readonly invViewProj = new THREE.Matrix4();
  private mirror: THREE.WebGLRenderTarget | null = null;
  private readonly tiny: THREE.WebGLRenderTarget;
  private readonly sunDir = new THREE.Vector3(...PLACE.directionToSun).normalize();
  private readonly dummy = new THREE.Object3D();

  constructor(seed: number, numbers: TestSceneNumbers) {
    this.seed = seed;
    this.numbers = numbers;
    const random = new Random(seed);
    this.pieces = placePieces(seed);
    this.camera = new THREE.PerspectiveCamera(43, 16 / 9, 0.1, 400);
    this.scene.add(this.world);

    // Light: the low gold sun of the arrival (world/layout.json, sun) and the sky's fill.
    const sunColor = new THREE.Color(1.0, 0.74, 0.42);
    this.sun = new THREE.DirectionalLight(sunColor, 5.5);
    const centre = new THREE.Vector3(PLACE.deckX, 4, 30);
    this.sun.position.copy(centre).addScaledVector(this.sunDir, 90);
    this.sun.target.position.copy(centre);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(4096, 4096);
    const sc = this.sun.shadow.camera;
    sc.left = -62;
    sc.right = 62;
    sc.top = 40;
    sc.bottom = -40;
    sc.near = 1;
    sc.far = 190;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.03;
    const sky = new THREE.HemisphereLight(new THREE.Color(0.42, 0.5, 0.44), new THREE.Color(0.12, 0.1, 0.07), 1.5);
    this.world.add(this.sun, this.sun.target, sky);

    // The pieces, a kind at a time, in groups of BATCH instances.
    const bark = barkTexture(random);
    const leafStream = random.fresh('testscene.leafshape');
    const kinds = Object.keys(BASE) as PieceKind[];
    let triangles = 0;
    let batchNumber = 0;
    const m = new THREE.Matrix4();
    const colour = new THREE.Color();
    for (const kind of kinds) {
      const list = this.pieces.filter((p) => p.kind === kind);
      if (!list.length) continue;
      const geometry = shapeOf(kind, leafStream);
      const base = BASE[kind];
      const lit = new THREE.MeshStandardMaterial({
        color: new THREE.Color(...base.color), roughness: base.rough, metalness: 0,
        map: base.skin === 'bark' ? bark : null, side: base.twoSided ? THREE.DoubleSide : THREE.FrontSide,
      });
      if (base.twoSided) lit.shadowSide = THREE.DoubleSide;
      const perInstance = (geometry.index ? geometry.index.count : geometry.getAttribute('position').count) / 3;
      for (let start = 0; start < list.length; start += BATCH) {
        const part = list.slice(start, start + BATCH);
        const mesh = new THREE.InstancedMesh(geometry, lit, part.length);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        part.forEach((p, i) => {
          this.matrixOf(p, 0, m);
          mesh.setMatrixAt(i, m);
          mesh.setColorAt(i, colour.setRGB(p.tint[0], p.tint[1], p.tint[2]));
        });
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        const diag = new THREE.ShaderMaterial({
          vertexShader: DIAG_VERT, fragmentShader: DIAG_FRAG, side: lit.side,
          uniforms: {
            uMode: { value: 0 }, uBase: { value: new THREE.Vector3(...base.color) }, uBatch: { value: batchNumber }, uIsWater: { value: 0 },
            uWaterDepth: { value: 0 }, map: { value: bark }, uUseMap: { value: base.skin === 'bark' ? 1 : 0 },
          },
        });
        const batch: Batch = { mesh, lit, diag, pieces: part };
        this.batches.push(batch);
        if (kind === 'vine' || kind === 'moss') this.swaying.push(batch);
        this.world.add(mesh);
        triangles += perInstance * part.length;
        batchNumber += 1;
      }
    }

    // The sky: a dome that also stands in the water's mirror.
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
      vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { uSunDir: { value: this.sunDir.clone() }, uSunColor: { value: new THREE.Vector3(sunColor.r, sunColor.g, sunColor.b) } },
    }));
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.world.add(this.sky);

    // The open black water.
    const noise = noiseTexture(random);
    const ws = random.fresh('testscene.water');
    const waves: THREE.Vector4[] = [];
    for (let i = 0; i < 6; i += 1) {
      const a = ws.range(0, Math.PI * 2);
      const length = 0.35 * Math.pow(1.9, i) * ws.range(0.8, 1.2);
      const k = (Math.PI * 2) / length;
      waves.push(new THREE.Vector4(Math.cos(a) * k, Math.sin(a) * k, ws.range(0.5, 1.3) * (i % 2 ? -1 : 1), (0.02 / k) * ws.range(0.7, 1.3)));
    }
    this.waterLit = new THREE.ShaderMaterial({
      vertexShader: WATER_VERT, fragmentShader: WATER_FRAG, fog: false,
      uniforms: {
        tMirror: { value: null }, tNoise: { value: noise }, tShadow: { value: null }, uShadowMatrix: { value: new THREE.Matrix4() },
        uResolution: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 }, uSunDir: { value: this.sunDir.clone() },
        uSunColor: { value: new THREE.Vector3(sunColor.r, sunColor.g, sunColor.b).multiplyScalar(5.5) },
        uSkyColor: { value: new THREE.Vector3(0.42, 0.5, 0.44).multiplyScalar(1.5) }, uWaves: { value: waves },
      },
    });
    this.waterDiag = new THREE.ShaderMaterial({
      vertexShader: DIAG_VERT, fragmentShader: DIAG_FRAG,
      uniforms: {
        uMode: { value: 0 }, uBase: { value: new THREE.Vector3(0.012, 0.01, 0.006) }, uBatch: { value: batchNumber }, uIsWater: { value: 1 },
        uWaterDepth: { value: PLACE.waterY - PLACE.bedY }, map: { value: bark }, uUseMap: { value: 0 },
      },
    });
    const plane = new THREE.PlaneGeometry(640, 640, 1, 1);
    plane.rotateX(-Math.PI / 2);
    this.water = new THREE.Mesh(plane, this.waterLit);
    this.water.position.set(PLACE.deckX, PLACE.waterY, 30);
    this.water.frustumCulled = false;
    this.scene.add(this.water);

    // The fog with the sun's shafts: the scene's last pass, which also adds the sample to the frame.
    this.fogMaterial = passMaterial(FOG_FRAG, {
      tColor: { value: null }, tDepth: { value: null }, tShadow: { value: null }, tNoise: { value: noise },
      uShadowMatrix: { value: new THREE.Matrix4() }, uInvViewProj: { value: new THREE.Matrix4() }, uCamPos: { value: new THREE.Vector3() },
      uResolution: { value: new THREE.Vector2(1, 1) }, uSunDir: { value: this.sunDir.clone() },
      uSunColor: { value: new THREE.Vector3(sunColor.r, sunColor.g, sunColor.b).multiplyScalar(5.5 * 0.42) },
      uAmbient: { value: new THREE.Vector3(0.06, 0.068, 0.055) }, uDensity: { value: 0.03 }, uFalloff: { value: 6 },
      uWaterY: { value: PLACE.waterY }, uTime: { value: 0 }, uDither: { value: 0 }, uMaxDist: { value: 140 }, uWeight: { value: 1 },
    }, true);
    this.mirrorFog = new THREE.FogExp2(new THREE.Color(0.34, 0.29, 0.18), 0.022);
    this.noFog = new THREE.FogExp2(this.mirrorFog.color.clone(), 0);

    this.mirrorMatrix.makeScale(1, -1, 1).setPosition(0, 2 * PLACE.waterY, 0);
    this.tiny = new THREE.WebGLRenderTarget(16, 16, { depthBuffer: true });
    this.triangles = triangles + 2 + 48 * 24 * 2;
    this.drawCalls = this.batches.length + 2;
    this.setTime(0);
  }

  /** A piece's matrix at a time: a hanging piece swings a little about its top. */
  private matrixOf(p: Piece, seconds: number, out: THREE.Matrix4): THREE.Matrix4 {
    const d = this.dummy;
    d.position.set(p.position[0], p.position[1], p.position[2]);
    let rx = p.rotation[0];
    let rz = p.rotation[2];
    if (p.sway) {
      rx += p.sway[0] * Math.sin(seconds * 0.9 + p.sway[1]);
      rz += p.sway[0] * 0.7 * Math.sin(seconds * 0.63 + p.sway[1] * 1.7);
    }
    d.rotation.set(rx, p.rotation[1], rz, 'XYZ');
    d.scale.set(p.scale[0], p.scale[1], p.scale[2]);
    d.updateMatrix();
    return out.copy(d.matrix);
  }

  setTime(seconds: number): void {
    // The camera: eye height over the deck, walking slowly toward the broken end.
    const z = 51.5 - 0.6 * seconds;
    const cam = this.camera;
    cam.position.set(PLACE.deckX + 0.03 * Math.sin(seconds * 1.9), PLACE.deckY + this.numbers.eyeHeightM + 0.012 * Math.sin(seconds * 3.8), z);
    cam.up.set(0, 1, 0);
    cam.lookAt(PLACE.deckX + 0.9 + 0.05 * Math.sin(seconds * 0.5), 0.35, z - 14);
    const m = new THREE.Matrix4();
    for (const b of this.swaying) {
      b.pieces.forEach((p, i) => b.mesh.setMatrixAt(i, this.matrixOf(p, seconds, m)));
      b.mesh.instanceMatrix.needsUpdate = true;
    }
    this.waterLit.uniforms.uTime.value = seconds;
    this.fogMaterial.uniforms.uTime.value = seconds;
  }

  beginFrame(frame: FrameRenderer, _seconds: number, _tierSamples: number): void {
    const r = frame.renderer;
    // The field of view is given as the view's width in degrees: the height follows the picture's shape.
    const aspect = frame.width / frame.height;
    this.camera.aspect = aspect;
    this.camera.fov = viewHeightDegrees(this.numbers.fovDegrees, aspect);
    this.camera.updateProjectionMatrix();
    const mw = Math.max(8, Math.round(frame.width / 2));
    const mh = Math.max(8, Math.round(frame.height / 2));
    if (!this.mirror || this.mirror.width !== mw || this.mirror.height !== mh) {
      this.mirror?.dispose();
      this.mirror = new THREE.WebGLRenderTarget(mw, mh, {
        type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
        generateMipmaps: false, depthBuffer: true, stencilBuffer: false, colorSpace: THREE.NoColorSpace,
      });
    }
    // The sun's shadow map, once a frame, with everything where it is at the middle of the open shutter.
    // It is drawn through a small pass of the whole scene so that every moved piece is sent to the graphics side first.
    this.setLit();
    r.shadowMap.needsUpdate = true;
    // The water and the sky cast nothing and read maps that this pass has not made yet: they stay out of it.
    this.water.visible = false;
    this.sky.visible = false;
    r.setRenderTarget(this.tiny);
    r.clear();
    r.render(this.scene, this.camera);
    this.water.visible = true;
    this.sky.visible = true;
    this.shadowMatrix.copy(this.sun.shadow.matrix);
  }

  private setLit(): void {
    for (const b of this.batches) b.mesh.material = b.lit;
    this.water.material = this.waterLit;
    this.sky.visible = true;
    this.scene.fog = this.noFog;
  }

  drawSample(ctx: SampleContext): void {
    const r = ctx.frame.renderer;
    const camera = ctx.camera;
    if (ctx.diagnostic) {
      const mode = MODE[ctx.diagnostic];
      if (mode === undefined) throw new Error(`The test scene cannot draw the view "${ctx.diagnostic}".`);
      for (const b of this.batches) {
        b.diag.uniforms.uMode.value = mode;
        b.mesh.material = b.diag;
      }
      this.waterDiag.uniforms.uMode.value = mode;
      this.water.material = this.waterDiag;
      this.sky.visible = false;
      r.setRenderTarget(ctx.sceneTarget);
      r.setClearColor(0x000000, 1);
      r.clear();
      r.render(this.scene, camera);
      this.setLit();
      ctx.accumulate();
      return;
    }
    this.setLit();
    const shadowTexture = this.sun.shadow.map ? this.sun.shadow.map.depthTexture : null;

    // 1. The water's mirror: the scene turned over at the water line, at half size.
    this.world.matrixAutoUpdate = false;
    this.world.matrix.copy(this.mirrorMatrix);
    this.world.updateMatrixWorld(true);
    this.water.visible = false;
    this.scene.fog = this.mirrorFog;
    this.sun.shadow.matrix.copy(this.shadowMatrix).multiply(this.mirrorMatrix);
    r.clippingPlanes = [this.clip];
    r.setRenderTarget(this.mirror);
    r.setClearColor(0x000000, 1);
    r.clear();
    r.render(this.scene, camera);
    r.clippingPlanes = this.noCut;
    this.sun.shadow.matrix.copy(this.shadowMatrix);
    this.scene.fog = this.noFog;
    this.water.visible = true;
    this.world.matrix.identity();
    this.world.updateMatrixWorld(true);

    // 2. The scene itself, with the water reading the mirror.
    const wu = this.waterLit.uniforms;
    wu.tMirror.value = this.mirror!.texture;
    wu.tShadow.value = shadowTexture;
    wu.uShadowMatrix.value.copy(this.shadowMatrix);
    wu.uResolution.value.set(ctx.width, ctx.height);
    r.setRenderTarget(ctx.sceneTarget);
    r.clear();
    r.render(this.scene, camera);
    r.clippingPlanes = [];

    // 3. The fog and the sun's shafts, marched from the eye to what the pixel shows, added to the frame.
    const fu = this.fogMaterial.uniforms;
    fu.tColor.value = ctx.sceneTarget.texture;
    fu.tDepth.value = ctx.sceneTarget.depthTexture;
    fu.tShadow.value = shadowTexture;
    fu.uShadowMatrix.value.copy(this.shadowMatrix);
    this.invViewProj.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
    fu.uInvViewProj.value.copy(this.invViewProj);
    fu.uCamPos.value.setFromMatrixPosition(camera.matrixWorld);
    fu.uResolution.value.set(ctx.width, ctx.height);
    fu.uDither.value = ctx.sample.dither;
    ctx.accumulate(this.fogMaterial);
  }

  /** What the scene is, for info() and the budget's record. */
  describe(): Record<string, unknown> {
    const counts: Record<string, number> = {};
    for (const p of this.pieces) counts[p.kind] = (counts[p.kind] ?? 0) + 1;
    return {
      name: this.name, standIn: true, seed: this.seed, pieces: this.pieces.length, counts, triangles: this.triangles,
      drawCallsAPass: this.drawCalls, passesASample: ['mirror at half size', 'scene', 'fog and shafts'], shadowMap: 4096,
      diagnostics: [...TESTSCENE_DIAGNOSTICS],
    };
  }

  /** The placed pieces as the file the Blender light bake reads. */
  piecesDocument(): Record<string, unknown> {
    return piecesDocument(this.seed);
  }
}

export function createTestScene(seed: number, numbers: TestSceneNumbers): TestScene {
  return new TestScene(seed, numbers);
}
