// The light scene of the page's tests (the lead's piece of Dec 2, 2026, 10:45 PM MT). A test of the page in a
// window needs a window and a picture, not the heavy test scene: a few boxes on a floor, one pass, no shadow
// map, no mirror, no fog. It stands in the place of src/testscene/index.ts in the test's own build of the
// site (tests/core/light-page/vite.config.ts) and answers with the same two names. Nothing here ships: the
// site built by `npm run build` never holds it, and tests/core/page.test.mjs checks that.
import * as THREE from 'three';
import { hash01 } from '../../../src/core/random.ts';
import type { Ball } from '../../../src/core/moved.ts';
import { viewHeightDegrees, type DrawableScene, type FrameRenderer, type GradeNumbers, type SampleContext } from '../../../src/core/renderer.ts';

export interface LightSceneNumbers {
  /** Horizontal field of view, degrees (formats.captureFovDegrees). */
  fovDegrees: number;
  eyeHeightM: number;
}

/** The light scene draws the clean picture only. */
export const TESTSCENE_DIAGNOSTICS: readonly string[] = [];

/** The boxes: the length of a side, in metres. */
const BOX_SIDE = 1.2;
/** The post that swings: how wide and deep, how tall, and how far before the eyes, in metres. */
const POST = { wide: 0.12, tall: 2.4, z: -3.5 };
/** The post as the gathering of frames is told it: so many balls up its height, each round its own part of it. */
const POST_BALLS = 8;
/**
 * The leaf: the length of its side and where it stands, in metres, and how much of a pixel it covers (0 to 1). A
 * frame of one sample is cut at the half and so draws it whole; a frame of more draws it in that share of its samples.
 */
const LEAF = { side: 0.3, at: [-2.3, 2.0, -3.5] as const, cover: 0.6 };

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
  /**
   * A strand that stands still beside the boxes, thinner than a pixel of the tests' windows, the lightest thing of
   * the scene and of one flat colour, a little aslant so that it crosses its pixels at every part of their width.
   * A frame of one sample meets it at some pixels and misses it at others; a test of what a page gathers has in it
   * a thing thinner than a pixel (tests/core/page.test.mjs). The post never swings before it and no box turns
   * behind it; it stands clear of the balls round the boxes too, as the eyes see it (the line of sight through it
   * passes the middle of the right box at about 1.3 m, and the ball round that box reaches 1.04 m), so every
   * place of it is at rest.
   */
  private readonly strand: THREE.Mesh;
  /**
   * A leaf that stands still above the boxes on the other side, black, the darkest thing of the scene, and of a
   * cover less than whole: each sample of a frame draws it or does not, by the sample's index and count, as the
   * world's cards are cut (`drawSample`). A frame of the film tier so shows it at its cover; a page at rest must
   * show it so too, and not whole as a frame of one sample does (tests/core/page.test.mjs). The post never swings
   * before it, and behind it stands the wall, where nothing is told as moved.
   */
  private readonly leaf: THREE.Mesh;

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
      const box = new THREE.Mesh(new THREE.BoxGeometry(BOX_SIDE, BOX_SIDE, BOX_SIDE), new THREE.MeshBasicMaterial({ map: speckle(seed + 2 + i, 64, tint) }));
      box.position.set((i - 1) * 2.4, 0.9, -6);
      this.boxes.push(box);
      this.scene.add(box);
    });
    this.post = new THREE.Mesh(new THREE.BoxGeometry(POST.wide, POST.tall, POST.wide), new THREE.MeshBasicMaterial({ map: speckle(seed + 2 + tints.length, 64, [0.95, 0.35, 0.8]) }));
    this.scene.add(this.post);
    this.strand = new THREE.Mesh(new THREE.BoxGeometry(0.003, 2.4, 0.003), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    this.strand.position.set(2.3, 1.2, -3.5);
    this.strand.rotation.z = 0.02;
    this.scene.add(this.strand);
    this.leaf = new THREE.Mesh(new THREE.PlaneGeometry(LEAF.side, LEAF.side), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    this.leaf.position.set(...LEAF.at);
    this.scene.add(this.leaf);
  }

  /** A pure function of the time and the seed. */
  setTime(seconds: number): void {
    this.camera.position.set(0, this.numbers.eyeHeightM, 0);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(0, 0.9, -6);
    this.boxes.forEach((box, i) => {
      box.rotation.y = seconds * 0.5 + i;
    });
    this.post.position.set(1.6 * Math.sin(seconds * 3), POST.tall / 2, POST.z);
  }

  /** Where the post stood and how the boxes were turned when it was asked last what moved. */
  private told: { post: number; turn: number } | null = null;

  /**
   * What moved by itself since this was asked last: the boxes, where they turned, each as the ball round it; the
   * post, where it swung, as balls up its height where it stood and where it stands. The strand and the leaf never move.
   */
  takeMoved(): readonly Ball[] | null {
    const now = { post: this.post.position.x, turn: this.boxes[0].rotation.y };
    const was = this.told;
    this.told = now;
    if (was === null) return null;
    const balls: Ball[] = [];
    if (was.turn !== now.turn) {
      for (const box of this.boxes) balls.push([box.position.x, box.position.y, box.position.z, (BOX_SIDE / 2) * Math.sqrt(3)]);
    }
    if (was.post !== now.post) {
      const part = POST.tall / POST_BALLS;
      const radius = Math.hypot(part / 2, POST.wide / 2, POST.wide / 2);
      for (const x of [was.post, now.post]) {
        for (let k = 0; k < POST_BALLS; k += 1) balls.push([x, (k + 0.5) * part, POST.z, radius]);
      }
    }
    return balls;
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
    // The leaf is cut by the sample: drawn where the sample's step of its frame lies under the leaf's cover.
    this.leaf.visible = (ctx.sample.index + 0.5) / ctx.sample.count < LEAF.cover;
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
