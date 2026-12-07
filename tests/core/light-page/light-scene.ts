// The light scene of the page's tests (the lead's piece of Dec 2, 2026, 10:45 PM MT). A test of the page in a
// window needs a window and a picture, not the heavy test scene: a few boxes on a floor, one pass, no shadow
// map, no mirror, no fog. It stands in the place of src/testscene/index.ts in the test's own build of the
// site (tests/core/light-page/vite.config.ts) and answers with the same two names. Nothing here ships: the
// site built by `npm run build` never holds it, and tests/core/page.test.mjs checks that.
import * as THREE from 'three';
import { hash01 } from '../../../src/core/random.ts';
import { viewHeightDegrees, type DrawableScene, type FrameRenderer, type GradeNumbers, type SampleContext } from '../../../src/core/renderer.ts';

export interface LightSceneNumbers {
  /** Horizontal field of view, degrees (formats.captureFovDegrees). */
  fovDegrees: number;
  eyeHeightM: number;
}

/** The light scene draws the clean picture only. */
export const TESTSCENE_DIAGNOSTICS: readonly string[] = [];

/** Speckled colours, from the seed alone: a shown picture of them is a picture and no flat field. */
function speckle(seed: number, side: number, tint: [number, number, number]): THREE.DataTexture {
  const data = new Uint8Array(side * side * 4);
  for (let y = 0; y < side; y += 1) {
    for (let x = 0; x < side; x += 1) {
      const i = (y * side + x) * 4;
      for (let c = 0; c < 3; c += 1) data[i + c] = Math.round(255 * tint[c] * (0.25 + 0.75 * hash01(seed, x, y, c)));
      data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, side, side, THREE.RGBAFormat);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.needsUpdate = true;
  return texture;
}

export class LightScene implements DrawableScene {
  readonly name = 'lightscene';
  readonly standIn = true;
  readonly seed: number;
  readonly camera = new THREE.PerspectiveCamera(43, 16 / 9, 0.1, 100);
  readonly lens = { apertureM: 0, focusM: 6 };
  readonly grade: GradeNumbers = { exposure: 1, shadowTint: [1, 1, 1], highlightTint: [1, 1, 1], saturation: 1, contrast: 1, vignette: 0 };
  private readonly numbers: LightSceneNumbers;
  private readonly scene = new THREE.Scene();
  private readonly boxes: THREE.Mesh[] = [];
  /**
   * A post that swings from side to side before the boxes, by itself and fast: from one frame of the display to
   * the next it stands more than its own width aside. A test of what a page gathers has in it a thing that moves
   * by itself in the world (tests/core/page.test.mjs).
   */
  private readonly post: THREE.Mesh;

  constructor(seed: number, numbers: LightSceneNumbers) {
    this.seed = seed;
    this.numbers = numbers;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ map: speckle(seed, 128, [0.5, 0.6, 0.4]) }));
    floor.rotation.x = -Math.PI / 2;
    this.scene.add(floor);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: speckle(seed + 1, 128, [0.4, 0.5, 0.7]) }));
    back.position.set(0, 10, -14);
    this.scene.add(back);
    const tints: [number, number, number][] = [[0.9, 0.5, 0.3], [0.3, 0.7, 0.9], [0.9, 0.85, 0.4]];
    tints.forEach((tint, i) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), new THREE.MeshBasicMaterial({ map: speckle(seed + 2 + i, 64, tint) }));
      box.position.set((i - 1) * 2.4, 0.9, -6);
      this.boxes.push(box);
      this.scene.add(box);
    });
    this.post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.12), new THREE.MeshBasicMaterial({ map: speckle(seed + 2 + tints.length, 64, [0.95, 0.35, 0.8]) }));
    this.scene.add(this.post);
  }

  /** A pure function of the time and the seed. */
  setTime(seconds: number): void {
    this.camera.position.set(0, this.numbers.eyeHeightM, 0);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(0, 0.9, -6);
    this.boxes.forEach((box, i) => {
      box.rotation.y = seconds * 0.5 + i;
    });
    this.post.position.set(1.6 * Math.sin(seconds * 3), 1.2, -3.5);
  }

  beginFrame(frame: FrameRenderer, _seconds: number, _tierSamples: number): void {
    // The field of view is given as the view's width in degrees: the height follows the picture's shape.
    const aspect = frame.width / frame.height;
    this.camera.aspect = aspect;
    this.camera.fov = viewHeightDegrees(this.numbers.fovDegrees, aspect);
    this.camera.updateProjectionMatrix();
  }

  drawSample(ctx: SampleContext): void {
    if (ctx.diagnostic) throw new Error(`The light scene cannot draw the view "${ctx.diagnostic}".`);
    const r = ctx.frame.renderer;
    r.setRenderTarget(ctx.sceneTarget);
    r.setClearColor(0x000000, 1);
    r.clear();
    r.render(this.scene, ctx.camera);
    ctx.accumulate();
  }

  describe(): Record<string, unknown> {
    return { name: this.name, standIn: true, seed: this.seed, pieces: this.boxes.length, passesASample: ['scene'], diagnostics: [] };
  }

  piecesDocument(): Record<string, unknown> {
    return { name: this.name, standIn: true, seed: this.seed, pieces: [] };
  }
}

/** The same name as the heavy test scene's maker: the test's build hands this module over in its place. */
export function createTestScene(seed: number, numbers: LightSceneNumbers): LightScene {
  return new LightScene(seed, numbers);
}
