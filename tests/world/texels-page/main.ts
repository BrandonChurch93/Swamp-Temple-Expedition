// The truth scenes of the `texels` view (the lead's ruling TX-1 of Dec 14, 2026, rule 10): walls and meshes of
// known sizes, each drawn by the view's own pass (src/world/texels.ts) and handed back as the bytes of its pixels.
// The scenes carry light, fog and a tone curve on purpose: the code in a pixel must come through them untouched.
// The test (tests/world/texels-truth.test.mjs) names every size; nothing is decided here.
import * as THREE from 'three';
import { TEXELS_KEY, TILE_KEY, TexelsPass, heldAtOf, noPatternMark, recipeMark, waterMark, TEXELS_SKY, TEXELS_STAND_IN, type TexelsMark } from '../../../src/world/texels.ts';

interface Wall {
  /** The wall's middle, and its turn about the upright axis, in degrees (0: it faces the eye at the origin, which looks down -z). */
  at: [number, number, number];
  yawDegrees: number;
  /** Its size, across and up, in metres. */
  sizeM: [number, number];
  /** A sheet: its size in points; `tileM` where the table would name one (the wall's mapping then repeats each tileM). */
  sheetPx?: [number, number];
  tileM?: [number, number];
  /** With no tileM: how many times the sheet lies across and up the whole wall (its own mapping), and whether the mapping is turned a quarter. */
  repeats?: [number, number];
  quarterTurn?: boolean;
  /** Which kind of sheet it is on the material: colour, normal or height. */
  as?: 'colour' | 'normal' | 'height';
  /** A second, coarser colour sheet beside a finer normal or height sheet. */
  colourPx?: [number, number];
  /** What the code that makes the material says of it; with none the material is one the look did not make. */
  /** `words`: a sheet as the words' own drawer makes one (src/core/words.ts): a raw program that reads its letters from `uLetters`, with no mark. */
  /** `water`: a water of one wave, 0.5 m long. `unnamed`: a measured mark whose maker names no kind. */
  mark?: 'recipe' | 'sky' | 'standIn' | 'noPattern' | 'none' | 'words' | 'water' | 'unnamed';
  fineM?: number;
  grainM?: [number, number];
  /** A card: cut by its sheet's alpha, which is 0 on the left half of the sheet and 1 on the right. */
  card?: boolean;
}

interface Scene {
  widthPx: number;
  heightPx: number;
  fovWidthDegrees: number;
  walls: Wall[];
  /** The set distance at which every wall is reckoned straight on, in metres (TX-2, point 7); with none each is reckoned where it stands. */
  heldAtM?: number;
  /** The view's word, as the page of the site hands it to the look (TEXELS_HELD and a distance, or TEXELS_KINDS): read by the view's own heldAtOf. */
  word?: string;
}

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const pass = new TexelsPass();

const sheet = (size: [number, number], card: boolean): THREE.DataTexture => {
  const data = new Uint8Array(size[0] * size[1] * 4);
  for (let y = 0; y < size[1]; y += 1) for (let x = 0; x < size[0]; x += 1) data.set([(x * 37) & 255, (y * 91) & 255, 128, card && x < size[0] / 2 ? 0 : 255], (y * size[0] + x) * 4);
  const made = new THREE.DataTexture(data, size[0], size[1]);
  made.wrapS = THREE.RepeatWrapping;
  made.wrapT = THREE.RepeatWrapping;
  made.needsUpdate = true;
  return made;
};

function wallOf(wall: Wall): THREE.Mesh {
  const [w, h] = wall.sizeM;
  const shape = new THREE.PlaneGeometry(w, h);
  const uv = shape.getAttribute('uv') as THREE.BufferAttribute;
  const times: [number, number] = wall.tileM ? [w / wall.tileM[0], h / wall.tileM[1]] : wall.repeats ?? [1, 1];
  for (let i = 0; i < uv.count; i += 1) {
    const u = uv.getX(i) * times[0];
    const v = uv.getY(i) * times[1];
    if (wall.quarterTurn) uv.setXY(i, v, u);
    else uv.setXY(i, u, v);
  }
  if (wall.mark === 'words') {
    const words = new THREE.Mesh(shape, new THREE.RawShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { uLetters: { value: sheet([64, 16], false) } } }));
    words.position.set(...wall.at);
    words.rotation.y = (wall.yawDegrees * Math.PI) / 180;
    return words;
  }
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide });
  material.name = `wall ${wall.mark ?? 'recipe'}`;
  const marks: Record<string, TexelsMark | null> = {
    recipe: recipeMark('wall', wall.fineM ?? 0.03, wall.grainM ?? [1, 1]),
    sky: TEXELS_SKY,
    standIn: TEXELS_STAND_IN,
    noPattern: noPatternMark('water that flies'),
    none: null,
    words: null,
    water: waterMark([{ lengthM: 0.5, strength: 1, from: 'a wave of the truth page' }], 'the truth page'),
    unnamed: { is: 'measured', pointM: 0.02, from: 'a mark of the truth page that names no kind' },
  };
  const mark = marks[wall.mark ?? 'recipe'];
  if (mark) material.userData[TEXELS_KEY] = mark;
  if (wall.sheetPx) {
    const made = sheet(wall.sheetPx, wall.card === true);
    if ((wall.as ?? 'colour') === 'colour') material.map = made;
    else if (wall.as === 'normal') material.normalMap = made;
    else material.bumpMap = made;
    if (wall.colourPx) material.map = sheet(wall.colourPx, false);
    if (wall.tileM) material.userData[TILE_KEY] = wall.tileM;
    if (wall.card) material.alphaTest = 0.5;
  }
  const mesh = new THREE.Mesh(shape, material);
  mesh.position.set(...wall.at);
  mesh.rotation.y = (wall.yawDegrees * Math.PI) / 180;
  return mesh;
}

function draw(scene: Scene): { width: number; height: number; base64: string; drawn: unknown } {
  const { widthPx: width, heightPx: height } = scene;
  renderer.setSize(width, height, false);
  const target = new THREE.WebGLRenderTarget(width, height, { type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
  const heightDegrees = (2 * Math.atan((Math.tan((scene.fovWidthDegrees * Math.PI) / 360) * height) / width) * 180) / Math.PI;
  const camera = new THREE.PerspectiveCamera(heightDegrees, width / height, 0.05, 500);
  camera.updateMatrixWorld(true);
  const root = new THREE.Scene();
  root.fog = new THREE.FogExp2(0x8899aa, 0.3);
  root.add(new THREE.DirectionalLight(0xffeecc, 3), new THREE.AmbientLight(0x334455, 2));
  for (const wall of scene.walls) root.add(wallOf(wall));
  root.updateMatrixWorld(true);
  pass.draw({ frame: { renderer }, camera, height, sceneTarget: target }, root, scene.word !== undefined ? heldAtOf(scene.word) : scene.heldAtM ?? null);
  const rgba = new Uint8Array(width * height * 4);
  renderer.readRenderTargetPixels(target, 0, 0, width, height, rgba);
  // Rows from the top, three bytes a pixel, as the page's own `pixels()` hands a picture on.
  const rgb = new Uint8Array(width * height * 3);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const from = ((height - 1 - y) * width + x) * 4;
      rgb.set([rgba[from], rgba[from + 1], rgba[from + 2]], (y * width + x) * 3);
    }
  }
  let text = '';
  for (let i = 0; i < rgb.length; i += 0x8000) text += String.fromCharCode(...rgb.subarray(i, i + 0x8000));
  target.dispose();
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh) mesh.geometry.dispose();
  });
  return { width, height, base64: btoa(text), drawn: pass.drawn };
}

(window as unknown as { texelsTruth: { draw: typeof draw } }).texelsTruth = { draw };
