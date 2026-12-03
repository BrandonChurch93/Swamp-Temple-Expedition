// The drawer of built models (the lead's ruling of 7:54 AM MT, Dec 3, 2026): a thing handed in as a `BuiltModel`
// (./draw.ts) is a `.glb` under the site's public folder, written by headless Blender (kit/06-ASSETS.md, Built
// assets). It is loaded with the maps it names and drawn in the one scene of the world, beside the stand-ins,
// at every tier and in every mode: the same list, the same frame for the same tick. A thing's file and its
// place come from what the scene hands in. The light comes from the look, by group (./draw.ts, Lights).
//
// A first version. It draws a model with the material its file gives it (colour, normal and the other maps
// of glTF) under the lights of the kinds `far` and `dome`. Not built here: KTX2 maps, meshopt, skeletons and
// actions, the two sets by tier, a material of the look's own, and the flat view's curve in a session.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { BuiltModel, GroupLight, Lights, Pose, Vec3 } from './draw.ts';

/** The folder of the repo whose files the site serves from its own root: vite's `publicDir`, by the name vite gives it, which vite.config.ts keeps. */
export const PUBLIC_DIR = 'public';
/** The ending of a model's file: binary glTF (kit/06-ASSETS.md, Sizes and formats). */
export const MODEL_ENDING = '.glb';

/** The names of a path: plain, with a slash between, no step up and no address of another place. */
const PLAIN_PATH = /^[A-Za-z0-9_-][A-Za-z0-9._-]*(\/[A-Za-z0-9_-][A-Za-z0-9._-]*)*$/;

/**
 * Where the site serves a model's file, from the path the scene names (from the root of the repo): the path
 * under the public folder. Null where the file is no `.glb` under that folder, with plain names.
 */
export function addressOfModel(file: string): string | null {
  if (typeof file !== 'string' || !file.startsWith(`${PUBLIC_DIR}/`) || !file.endsWith(MODEL_ENDING)) return null;
  const under = file.slice(PUBLIC_DIR.length + 1);
  return PLAIN_PATH.test(under) ? under : null;
}

/** What is known of a model's file. */
interface Loaded {
  state: 'loading' | 'loaded' | 'failed';
  scene: THREE.Object3D | null;
  why: string | null;
  done: Promise<void>;
}

interface Placed {
  file: string;
  thing: BuiltModel;
  root: THREE.Object3D;
  /** The material each mesh came with, to put back after a flat draw. */
  own: Map<THREE.Mesh, THREE.Material | THREE.Material[]>;
  flat: THREE.MeshBasicMaterial;
}

const keyOf = (thing: BuiltModel): string => `${thing.part}\u0000${thing.piece ?? ''}`;

/** Reads the bytes of a model's file from its address under the site's root. */
export type ModelReader = (address: string) => Promise<ArrayBuffer>;

export class ModelsDrawer {
  /** What the scene of the world draws: the models, and the lights they stand under. */
  readonly group = new THREE.Group();
  private readonly lights = new THREE.Group();
  private readonly files = new Map<string, Loaded>();
  private readonly placed = new Map<string, Placed>();
  private models: readonly BuiltModel[] = [];
  private lightsKey = '';
  private readonly loader = new GLTFLoader();
  private readonly read: ModelReader;
  private readonly base: string;

  /**
   * `base` is the address the site's files are taken from (the page's own folder); `read` fetches a file's
   * bytes from an address under it. Both are handed in: the drawer names no place of its own.
   */
  constructor(base: string, read: ModelReader) {
    this.base = base;
    this.read = read;
    this.group.add(this.lights);
  }

  private load(file: string): Loaded {
    const have = this.files.get(file);
    if (have) return have;
    const entry: Loaded = { state: 'loading', scene: null, why: null, done: Promise.resolve() };
    const address = addressOfModel(file);
    const fail = (why: string): void => {
      entry.state = 'failed';
      entry.why = why;
    };
    if (address === null) {
      fail(`it is no ${MODEL_ENDING} file under ${PUBLIC_DIR}/ with plain names`);
    } else {
      const from = new URL(address, this.base).href;
      entry.done = this.read(from)
        // The maps a file names beside itself are taken from its own folder.
        .then((bytes) => this.loader.parseAsync(bytes, from.slice(0, from.lastIndexOf('/') + 1)))
        .then((gltf) => {
          entry.scene = gltf.scene;
          entry.state = 'loaded';
        })
        .catch((e: unknown) => fail(String((e as Error)?.message ?? e).split('\n')[0]));
    }
    this.files.set(file, entry);
    return entry;
  }

  private static place(root: THREE.Object3D, pose: Pose): void {
    // A model's sizes are in its file, in metres: the pose turns and places and never scales.
    root.position.set(pose.p[0], pose.p[1], pose.p[2]);
    root.quaternion.set(pose.q[0], pose.q[1], pose.q[2], pose.q[3]);
  }

  private drop(key: string): void {
    const was = this.placed.get(key);
    if (!was) return;
    this.group.remove(was.root);
    was.flat.dispose();
    this.placed.delete(key);
  }

  /** Lays the models of a list where the list has them. A model whose file is not loaded yet is asked for and drawn once it is. */
  show(models: readonly BuiltModel[], lights: Lights | undefined): void {
    this.models = models;
    const seen = new Set<string>();
    for (const thing of models) {
      const key = keyOf(thing);
      seen.add(key);
      const file = this.load(thing.file);
      let placed = this.placed.get(key);
      if (placed && placed.file !== thing.file) {
        this.drop(key);
        placed = undefined;
      }
      if (!placed && file.state === 'loaded') {
        // The shapes and the maps are the file's own, shared by every thing that names it; each thing has its own place.
        const root = file.scene!.clone(true);
        const own = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
        root.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) own.set(o as THREE.Mesh, (o as THREE.Mesh).material);
        });
        placed = { file: thing.file, thing, root, own, flat: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }) };
        this.placed.set(key, placed);
        this.group.add(root);
      }
      if (placed) {
        placed.thing = thing;
        ModelsDrawer.place(placed.root, thing.pose);
      }
    }
    for (const key of [...this.placed.keys()]) if (!seen.has(key)) this.drop(key);
    this.light(lights);
  }

  /** The lights of the picture, by group: made again only where they changed. */
  private light(lights: Lights | undefined): void {
    const key = JSON.stringify(lights ?? null);
    if (key === this.lightsKey) return;
    this.lightsKey = key;
    for (const child of [...this.lights.children]) {
      this.lights.remove(child);
      (child as THREE.Light).dispose?.();
    }
    for (const [group, light] of Object.entries(lights ?? {})) {
      const made = ModelsDrawer.lightOf(light);
      made.name = group;
      this.lights.add(made);
      if ((made as THREE.DirectionalLight).isDirectionalLight) this.lights.add((made as THREE.DirectionalLight).target);
    }
  }

  private static lightOf(light: GroupLight): THREE.Light {
    const colour = (c: Vec3) => new THREE.Color().setRGB(c[0], c[1], c[2], THREE.LinearSRGBColorSpace);
    if (light.kind === 'far') {
      // Light from far off: it falls along one line everywhere. `to` points from the world at the light.
      const far = new THREE.DirectionalLight(colour(light.colour), light.strength);
      far.position.set(light.to[0], light.to[1], light.to[2]);
      far.target.position.set(0, 0, 0);
      return far;
    }
    if (light.kind === 'dome') return new THREE.HemisphereLight(colour(light.above), colour(light.below), light.strength);
    throw new Error(`The drawer of models knows no light of the kind "${String((light as { kind?: unknown }).kind)}".`);
  }

  /** Resolves once every file the shown list names is loaded or has failed, and the list is laid again with them. */
  async settled(): Promise<void> {
    await Promise.all(this.models.map((thing) => this.load(thing.file).done));
  }

  /** True where a file of the shown list is still on its way. */
  get loading(): boolean {
    return this.models.some((thing) => this.load(thing.file).state === 'loading');
  }

  /**
   * How the models are drawn in this draw: with the materials of their files (null), or flat in one colour a
   * thing, for a view that marks by colour and for a count of pixels. A colour of null hides the thing.
   */
  dress(flat: ((thing: BuiltModel) => Vec3 | null) | null): void {
    this.lights.visible = flat === null;
    for (const placed of this.placed.values()) {
      const colour = flat === null ? null : flat(placed.thing);
      placed.root.visible = flat === null || colour !== null;
      if (colour) placed.flat.color.setRGB(colour[0], colour[1], colour[2], THREE.LinearSRGBColorSpace);
      for (const [mesh, own] of placed.own) mesh.material = colour ? placed.flat : own;
    }
  }

  /** The models of the shown list: how many it names, how many are drawn, and the files that failed, with the reason. */
  describe(): { named: number; drawn: number; loading: number; failed: { file: string; why: string }[]; lightGroups: string[] } {
    const files = [...new Set(this.models.map((thing) => thing.file))];
    return {
      named: this.models.length,
      drawn: this.models.filter((thing) => this.placed.has(keyOf(thing))).length,
      loading: files.filter((file) => this.load(file).state === 'loading').length,
      failed: files.filter((file) => this.load(file).state === 'failed').map((file) => ({ file, why: this.load(file).why ?? '' })),
      lightGroups: this.lights.children.filter((child) => (child as THREE.Light).isLight).map((child) => child.name),
    };
  }
}
