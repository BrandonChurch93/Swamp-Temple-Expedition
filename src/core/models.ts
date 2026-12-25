// The drawer of built models (the lead's ruling of 7:54 AM MT, Dec 3, 2026): a thing handed in as a `BuiltModel`
// (./draw.ts) is a `.glb` under the site's public folder, written by headless Blender (kit/06-ASSETS.md, Built
// assets). It is loaded with the maps it names and drawn in the one scene of the world, beside the stand-ins,
// at every tier and in every mode: the same list, the same frame for the same tick. A thing's file and its
// place come from what the scene hands in. The light comes from the look, by group (./draw.ts, Lights).
//
// A thing may name one node of its file as its `node` (a body in parts on pivots: each part is a node, and a
// rig places each by its own pose): that node alone is drawn at the thing's pose, and its rest place in the
// file is not read. Its `piece` is a label of the scene's own and names nothing in the file.
//
// A first version. It draws a model with the material its file gives it (colour, normal and the other maps
// of glTF) under the lights of the kinds `far` and `dome`. A file may hold quantized attributes
// (KHR_mesh_quantization) and a compressed buffer (EXT_meshopt_compression): the loader is given the decoder
// that comes with three itself (`modelLoader`, below; the lead's note n3030, point 1), so a heavy model can
// keep its corners and still come under the host's cap. Not built here: KTX2 maps, a Draco buffer, skeletons
// and actions, a material of the look's own, and the flat view's curve in a session.
//
// A thing may name a file for a tier beside its `file` (./draw.ts, `files`): the drawer is told the page's tier
// by its name each time it lays a list, and loads and draws that tier's file (the lead's ruling of 4:21 PM MT,
// Dec 3, 2026). The list is the same at every tier; the scene that hands it in is not told the tier.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { clone as cloneWithSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { Moved, ballOfShape, ballRound, boxOfShape, reachOfSkin, type Ball, type Box, type Stood } from './moved.ts';
import { beyondLimit } from './session-spare.ts';
import type { BuiltModel, GroupLight, Lights, Pose, StandIn, Vec3 } from './draw.ts';
import { rank, unrank } from './draw-order.ts';
import { PUBLIC_DIR } from './public-dir.ts';
import { bindFolio, sameFolio } from './folio.ts';
import { carrySpheres, VinePress } from './vine-press.ts';

export { PUBLIC_DIR };
/** The ending of a model's file: binary glTF (kit/06-ASSETS.md, Sizes and formats). */
export const MODEL_ENDING = '.glb';

/**
 * The loader every model is read with. It decodes a compressed buffer (EXT_meshopt_compression) with the
 * decoder that three carries (three/examples/jsm/libs/meshopt_decoder.module.js): part of the page's script,
 * no file fetched beside it. A file without such a buffer is read as before; the decoder is not started for it.
 */
export function modelLoader(): GLTFLoader {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  return loader;
}

/**
 * The least distance of a light from one place (./draw.ts, GroupLight, `leastM`; the lead's note n2160, Dec 4,
 * 2026, 12:30 AM MT). three.js has none: its line for such a light lets the light grow without end towards the
 * flame. So that one line of its chunk `lights_pars_begin` is changed here, once, at the load of this file: a
 * light whose `decay` is under 0 carries its least distance as the decay's size, and falls with the square of
 * the distance held from below at it, the fade to its reach read at the true distance; a light whose decay is 0
 * or more runs three's own line as it stood. A three.js whose chunk has no such line stops the load in words.
 */
export const LEAST_DISTANCE_CHUNK = {
  chunk: 'lights_pars_begin',
  was: 'light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );',
  now: [
    'if ( pointLight.decay < 0.0 ) {',
    '\t\t\tfloat heldDistance = max( lightDistance, - pointLight.decay );',
    '\t\t\tfloat heldFall = 1.0 / max( heldDistance * heldDistance, 0.01 );',
    '\t\t\tif ( pointLight.distance > 0.0 ) heldFall *= pow2( saturate( 1.0 - pow4( lightDistance / pointLight.distance ) ) );',
    '\t\t\tlight.color *= heldFall;',
    '\t\t} else {',
    '\t\t\tlight.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );',
    '\t\t}',
  ].join('\n'),
} as const;

/** The chunk with the least distance in it: the text given, changed in its one line. Throws where the line is not there once. */
export function withLeastDistance(chunk: string): string {
  if (chunk.includes(LEAST_DISTANCE_CHUNK.now)) return chunk;
  const found = chunk.split(LEAST_DISTANCE_CHUNK.was).length - 1;
  if (found !== 1) throw new Error(`The light chunk of three.js (${LEAST_DISTANCE_CHUNK.chunk}) holds the line of a light from one place ${found} times, not once: the least distance of such a light cannot be carried.`);
  return chunk.replace(LEAST_DISTANCE_CHUNK.was, LEAST_DISTANCE_CHUNK.now);
}

(THREE.ShaderChunk as Record<string, string>)[LEAST_DISTANCE_CHUNK.chunk] = withLeastDistance(THREE.ShaderChunk[LEAST_DISTANCE_CHUNK.chunk]);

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
  /** True where the read or the parse of a file the shown list itself asked for failed: never a spare's miss, never a path that is no model's. */
  readFailed?: true;
}

interface Placed {
  folio?: ReturnType<typeof bindFolio>;
  press?: VinePress;
  file: string;
  thing: BuiltModel;
  root: THREE.Object3D;
  /** The material each mesh came with, to put back after a flat draw. */
  own: Map<THREE.Mesh, THREE.Material | THREE.Material[]>;
  /** Every shape of the thing that is drawn (meshes, lines, points), in the order of its file: what is ranked for the draw (./draw-order.ts). */
  shapes: THREE.Object3D[];
  flat: THREE.MeshBasicMaterial;
  /** The bones of the thing's own skeleton, by the names the file gives them, each with its rest in the file. Empty where the file carries no skin. */
  bones: Map<string, { bone: THREE.Object3D; p: THREE.Vector3; q: THREE.Quaternion }>;
  /** Where the thing stood when it was laid last (./moved.ts): null until it is laid. */
  stood: Stood | null;
  /** How far at most a point of its skin lies from a bone that bends it: found the first time the thing moves. */
  reach: number | null;
  /** The laying at which it was last laid elsewhere than it stood (`layings` of the drawer); null while it has stood still since it was placed. */
  movedAt: number | null;
  /** True while it counts as a thing that moves (`movers`): from its first move, until `calm` finds it at rest. */
  moves: boolean;
  /** What is round it as it stands, for the far limit of a session (`beyond`): kept until it is laid elsewhere. */
  round: { stood: Stood; round: Ball | Box } | null;
}

/** How many layings back a move still counts when the movers are asked anew (`calm`): a page lays the list at every frame and makes a tick in fewer, so a thing on its way is not laid elsewhere at each. No setting. */
export const MOVER_LAYINGS = 8;

/** True where a file carries a skin: a mesh that a skeleton bends. */
const hasSkin = (scene: THREE.Object3D): boolean => {
  let skinned = false;
  scene.traverse((node) => {
    if ((node as THREE.SkinnedMesh).isSkinnedMesh) skinned = true;
  });
  return skinned;
};

const keyOf = (thing: BuiltModel): string => `${thing.part}\u0000${thing.piece ?? ''}`;

/** The name a node has in its file: three's reader keeps it beside the name it makes safe for its own use. */
const nameInFile = (node: THREE.Object3D): string => String((node.userData as { name?: unknown }).name ?? node.name);

/**
 * What of a loaded file a thing draws: the whole of it, or the one node its `node` names, alone, standing at
 * its own origin with no turn and no scale of the file's (its rest place there is not read). Null where the
 * file holds no node of that name.
 */
function shapesOf(scene: THREE.Object3D, name: string | undefined): THREE.Object3D | null {
  // A file with a skin is copied with its skeleton, so that each thing bends its own bones and none the file's.
  if (name === undefined) return hasSkin(scene) ? cloneWithSkeleton(scene) : scene.clone(true);
  let found: THREE.Object3D | null = null;
  scene.traverse((node) => {
    if (found === null && node !== scene && nameInFile(node) === name) found = node;
  });
  if (found === null) return null;
  const alone = (found as THREE.Object3D).clone(true);
  alone.position.set(0, 0, 0);
  alone.quaternion.identity();
  alone.scale.set(1, 1, 1);
  const root = new THREE.Group();
  root.add(alone);
  return root;
}

/**
 * The colours a file gives its corners (`COLOR_0`) are the look's masks in this build, never a colour (./draw.ts,
 * BuiltModel; the lead's ruling of 9:00 AM MT, Dec 3, 2026). The reader of glTF would multiply a surface's
 * colour by them, as glTF has it: the file's own materials are told not to. The numbers stay on the shapes, as
 * the attribute `color`, for the look's material (`dressModel`).
 */
function withoutMaskAsColour(scene: THREE.Object3D): void {
  scene.traverse((node) => {
    const mesh = node as THREE.Mesh;
    if (!mesh.isMesh) return;
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if (!material.vertexColors) continue;
      material.vertexColors = false;
      material.needsUpdate = true;
    }
  });
}

/** Reads the bytes of a model's file from its address under the site's root. */
export type ModelReader = (address: string) => Promise<ArrayBuffer>;

/** Enough to select a file, not enough to place anything in the scene. */
export type ModelFile = { file: string; files?: Readonly<Partial<Record<string, string>>> };

export class ModelsDrawer {
  /** What the scene of the world draws: the models, and the lights they stand under. */
  readonly group = new THREE.Group();
  private readonly lights = new THREE.Group();
  private readonly files = new Map<string, Loaded>();
  private ahead: ModelFile[] | null = null;
  private spare: Loaded | null = null;
  private prepareAhead?: (file: string, source: THREE.Object3D, signal: AbortSignal) => void | Promise<void>;
  private preparation?: AbortController;
  private readonly missed = new Map<string, string>();
  private readonly waiting = new Set<() => void>();
  private readonly placed = new Map<string, Placed>();
  /** What moved by itself since the frame renderer asked last (./moved.ts). */
  private readonly moved = new Moved();
  private models: readonly BuiltModel[] = [];
  /** The things of the shown list whose file is loaded and that are not drawn: the file holds no node of the name, or the look does not dress it. */
  private readonly without = new Map<string, { file: string; node?: string; why: string }>();
  /** The things of the last laying, by part and piece, in whose stead a piece placed before is kept (`keepPieceWhileLoading`). */
  private readonly retained = new Set<string>();
  /** The look's own dressing of a model as it is placed (./look-hook.ts, dressModel), where one was handed in. */
  private readonly dressOf: ((thing: BuiltModel, object: THREE.Object3D) => void) | null;
  /** The rank of each material that a placed shape wears, made again each time a list is laid. */
  private readonly worn = new Map<THREE.Material, number>();
  private lightsKey = '';
  private readonly loader = modelLoader();
  private readonly read: ModelReader;
  private readonly base: string;
  /** The name of the page's tier, asked each time a list is laid; null where the page has none to tell. */
  private readonly tierOf: (() => string) | null;
  /** How far a unit lies from a place, where the files are asked for a unit at a time, the nearest first (the constructor's words); else null. */
  private readonly distanceOf: ((unit: string, from: Vec3) => number | null) | null;
  /** The place the list was last laid for: the walker's eyes. Null until a list is laid with one. */
  private near: Vec3 | null = null;
  /** The name of a set of files that goes before the tier's (the constructor's words), asked each time a list is laid; null where the page has none. */
  private readonly setOf: (() => string | null) | null;
  /** How many lists were laid. */
  private layings = 0;
  /** Counts up each time the still things change: a thing is placed, is taken away, or moves for the first time since it counted as still. */
  private still = 0;

  /**
   * `base` is the address the site's files are taken from (the page's own folder); `read` fetches a file's
   * bytes from an address under it. Both are handed in: the drawer names no place of its own. `tierOf` gives
   * the name of the page's tier at the time it is asked: a thing that names a file for that tier is drawn from it.
   * `distanceOf` is for a visitor's page (kit/02-SUBJECT.md, Performance and audio in the app, Progressive
   * loading; kit/03-METHOD.md: "Each area loads as the walker nears it"): the files are asked for a unit at a
   * time, the unit nearest the walker's eyes first and the next one once nothing asked for is still on its way,
   * so that what stands round the walker is there first on a slow line. It gives how far a unit lies from a
   * place, in metres, or null for a unit it knows no place of: such a unit is as far as the nearest of its
   * things, by their poses. Left out, every file of a list is asked for as the list is laid, which serves a
   * helper that waits for them all. What is drawn once every file is there is the same either way: the order of
   * the draw is the list's own (`order`, below). `setOf` gives the name of a set of files that goes before the
   * tier's at the time it is asked, or null: a thing that names a file under it is drawn from that one, and a
   * thing that names none from the file of the tier as before (the lighter files of a headset's session,
   * ./session-spare.ts, HEADSET_SET; the lead's ruling SS-27 of Dec 15, 2026).
   */
  constructor(base: string, read: ModelReader, dressOf: ((thing: BuiltModel, object: THREE.Object3D) => void) | null = null, tierOf: (() => string) | null = null, distanceOf: ((unit: string, from: Vec3) => number | null) | null = null, setOf: (() => string | null) | null = null) {
    this.base = base;
    this.read = read;
    this.dressOf = dressOf;
    this.tierOf = tierOf;
    this.distanceOf = distanceOf;
    this.setOf = setOf;
    this.group.add(this.lights);
  }

  /** The file a thing is drawn from now: the one it names for the set that goes before the tier's, where the page names such a set; else the one it names for the page's tier; else its `file`. */
  private fileOf(thing: ModelFile): string {
    const set = this.setOf === null ? null : this.setOf();
    const files = thing.files;
    if (set !== null && files && Object.hasOwn(files, set) && files[set] !== undefined) return files[set];
    const tier = this.tierOf === null ? null : this.tierOf();
    return tier !== null && files && Object.hasOwn(files, tier) && files[tier] !== undefined ? files[tier] : thing.file;
  }

  /** One list per visit. Resolve each path only as its turn comes, including a change to a headset's set. */
  askAhead(rows: readonly ModelFile[], prepare?: (file: string, source: THREE.Object3D, signal: AbortSignal) => void | Promise<void>): void {
    if (this.distanceOf === null || this.near === null || this.ahead !== null) return;
    this.prepareAhead = prepare;
    if (prepare) this.preparation = new AbortController();
    this.ahead = [...rows];
    this.advance();
  }

  /** A terminal drawing fault retires the queue for this visit, never a read already under way. */
  stopAhead(): void {
    this.preparation?.abort();
    this.prepareAhead = undefined;
    this.ahead = [];
  }

  aheadFailures(): { file: string; why: string }[] {
    return Array.from(this.missed, ([file, why]) => ({ file, why }));
  }

  private load(file: string, spare = false): Loaded {
    const have = this.files.get(file);
    if (have) return have;
    const entry: Loaded = { state: 'loading', scene: null, why: null, done: Promise.resolve() };
    this.files.set(file, entry);
    if (spare) this.spare = entry;
    const address = addressOfModel(file);
    const fail = (why: string, read = false): void => {
      entry.state = 'failed';
      entry.why = why;
      if (spare) {
        // Never leave a spare's failure in the way of demand. A visible failure, by contrast, stays.
        this.missed.set(file, why);
        this.files.delete(file);
      } else if (read) entry.readFailed = true;
    };
    if (address === null) {
      fail(`it is no ${MODEL_ENDING} file under ${PUBLIC_DIR}/ with plain names`);
    } else {
      // A reader can also refuse before returning its promise. Keep that reason just like a later refusal.
      const readScene = async (): Promise<void> => {
        const from = new URL(address, this.base).href;
        const bytes = await this.read(from);
        // The maps a file names beside itself are taken from its own folder.
        const gltf = await this.loader.parseAsync(bytes, from.slice(0, from.lastIndexOf('/') + 1));
        withoutMaskAsColour(gltf.scene);
        entry.scene = gltf.scene;
        entry.state = 'loaded';
      };
      // Read or parse: both end a demanded file for good, and both may be stood in for.
      entry.done = readScene().catch((e: unknown) => fail(String((e as Error)?.message ?? e).split('\n')[0], true));
    }
    if (this.distanceOf !== null) void entry.done.then(() => {
      if (spare) {
        this.spare = null;
        // Surface work is optional. It cannot hold the next wave or poison a successful parse.
        const signal = this.preparation?.signal;
        if (entry.scene && signal && !signal.aborted && this.prepareAhead) {
          try {
            void Promise.resolve(this.prepareAhead(file, entry.scene, signal)).catch(() => undefined);
          } catch { /* A requested model will still dress in the ordinary way. */ }
        }
      }
      this.advance();
    });
    return entry;
  }

  /**
   * Sets the bones of a thing for this tick: every bone back to its rest in the file, then each bone the thing
   * names as the thing has it. Nothing is kept from the tick before. Gives the words of what the file lacks,
   * where the thing names a bone its skeleton does not hold or names bones and the file carries no skin.
   */
  private static bend(placed: Placed, thing: BuiltModel): string | null {
    for (const { bone, p, q } of placed.bones.values()) {
      bone.position.copy(p);
      bone.quaternion.copy(q);
    }
    for (const [name, set] of Object.entries(thing.bones ?? {})) {
      const found = placed.bones.get(name);
      if (!found) return placed.bones.size === 0 ? `it carries no skin, and the thing sets the bone "${name}"` : `its skeleton holds no bone named "${name}"`;
      found.bone.quaternion.set(set.q[0], set.q[1], set.q[2], set.q[3]);
      if (set.p) found.bone.position.set(set.p[0], set.p[1], set.p[2]);
    }
    return null;
  }

  /**
   * Tells what the gathering of frames is told (./moved.ts): a thing that is not where it was laid last, by the
   * numbers of its pose and of the bones it sets, with a ball round where it stood and one round where it stands.
   */
  private tell(placed: Placed, contacts: ReturnType<typeof carrySpheres>): void {
    const { pose, bones } = placed.thing;
    const at: number[] = [pose.p[0], pose.p[1], pose.p[2], pose.q[0], pose.q[1], pose.q[2], pose.q[3]];
    if (placed.thing.folio) at.push(placed.thing.folio.turn01);
    if (placed.thing.yieldsToCarry && !placed.press) placed.press = new VinePress(placed.own.keys(), placed.root);
    let names = placed.press?.apply(placed.thing, contacts) ?? '';
    for (const [name, set] of Object.entries(bones ?? {})) {
      names += `${name}${set.p ? '+' : ''}\u0000`;
      at.push(set.q[0], set.q[1], set.q[2], set.q[3]);
      if (set.p) at.push(set.p[0], set.p[1], set.p[2]);
    }
    const was = placed.stood;
    placed.stood = this.moved.tell(placed.stood, at, names, () => ModelsDrawer.ballOf(placed));
    // Laid for the first time: the still things have one more.
    if (was === null) this.still += 1;
    // Laid elsewhere than it stood: it moves. The first such laying changes the still things.
    else if (placed.stood !== was) {
      placed.movedAt = this.layings;
      if (!placed.moves) {
        placed.moves = true;
        this.still += 1;
      }
    }
  }

  /** The ball round a thing as it is laid now: round its shapes, and round the bones of a skin by the skin's reach. */
  private static ballOf(placed: Placed): Ball {
    placed.root.updateWorldMatrix(true, true);
    const balls: Ball[] = [];
    let reach = 0;
    if (placed.bones.size > 0) {
      if (placed.reach === null) {
        placed.reach = 0;
        for (const shape of placed.shapes) if ((shape as THREE.SkinnedMesh).isSkinnedMesh) placed.reach = Math.max(placed.reach, reachOfSkin(shape as THREE.SkinnedMesh));
      }
      reach = placed.reach;
      for (const { bone } of placed.bones.values()) {
        const e = bone.matrixWorld.elements;
        balls.push([e[12], e[13], e[14], reach]);
      }
    }
    for (const shape of placed.shapes) {
      if ((shape as THREE.SkinnedMesh).isSkinnedMesh) continue;
      const ball = ballOfShape(shape);
      if (ball !== null) balls.push(ball);
    }
    return ballRound(balls);
  }

  /** What moved by itself since this was asked last (the frame renderer's `takeMoved`). */
  takeMoved(): (Ball | Box)[] {
    return this.moved.take();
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
    // A thing that was laid is gone: the still things have changed. One that was never laid (it lacked a bone) changes nothing.
    if (was.stood !== null) this.still += 1;
    this.moved.gone(was.stood);
    for (const shape of was.shapes) unrank(shape);
    was.folio?.dispose();
    was.press?.dispose();
    was.flat.dispose();
    this.placed.delete(key);
  }

  /**
   * Lays the models of a list where the list has them. A model whose file is not loaded yet is asked for and
   * drawn once it is. `near` is the place the list is seen from, the walker's eyes: where the drawer asks for
   * the nearest unit first (the constructor's words) it is the place that "nearest" is measured from.
   */
  show(models: readonly BuiltModel[], lights: Lights | undefined, near: Vec3 | null = null): void {
    this.models = models;
    this.near = near;
    this.layings += 1;
    const inWaves = this.distanceOf !== null && near !== null;
    let complete = true;
    this.without.clear();
    const seen = new Set<string>();
    // A hand's file may still be loading or have failed. Contact belongs to the list, not the visible roots.
    const contacts = carrySpheres(models);
    let waiting: BuiltModel[] | undefined;
    for (const thing of models) {
      const key = keyOf(thing);
      seen.add(key);
      // The file of the page's tier: where the tier has changed since the thing was placed, it is placed again from the new one.
      const drawn = this.fileOf(thing);
      // Asked for here, or, a unit at a time, after the list is laid (`askNearest`): until then it is not there.
      const file = inWaves ? this.files.get(drawn) : this.load(drawn);
      if (thing.keepPieceWhileLoading !== undefined && file?.state !== 'loaded') (waiting ??= []).push(thing);
      if (!file || file.state === 'loading') complete = false;
      let placed = this.placed.get(key);
      if (placed && (placed.file !== drawn || placed.thing.node !== thing.node || !sameFolio(placed.thing.folio, thing.folio))) {
        this.drop(key);
        placed = undefined;
      }
      if (!placed && file !== undefined && file.state === 'loaded') {
        // The shapes and the maps are the file's own, shared by every thing that names it; each thing has its own place.
        const root = shapesOf(file.scene!, thing.node);
        if (root === null) {
          this.without.set(key, { file: drawn, node: thing.node!, why: `it holds no node named "${thing.node}"` });
          continue;
        }
        // `standIn` stays false here whatever the thing's flag: a look that draws the clean picture reads this to tell
        // the drawer's grey shapes, which it hides, from the files, which it draws. A model that carries the flag is
        // a file and is drawn; its flag is read from the list (`flaggedOf`, src/core/draw.ts), never from here.
        root.userData = { ...root.userData, part: thing.part, unit: thing.unit, piece: thing.piece ?? null, standIn: false };
        if (this.dressOf) {
          try {
            // The look finds a model's sheets by its file: it is handed the thing with the file that is drawn.
            this.dressOf(drawn === thing.file ? thing : { ...thing, file: drawn }, root);
          } catch (e) {
            // The look has no material for a surface of this model: it is not drawn, and the look's words are kept.
            this.without.set(key, { file: drawn, ...(thing.node === undefined ? {} : { node: thing.node }), why: `the look does not dress it: ${String((e as Error)?.message ?? e).split('\n')[0]}` });
            continue;
          }
        }
        // Borrow the dressed paper before collecting shapes for ranking, flat draws and bounds.
        let folio: Placed['folio'];
        if (thing.folio) {
          try {
            folio = bindFolio(root, thing.folio);
          } catch (e) {
            this.without.set(key, { file: drawn, why: String((e as Error)?.message ?? e) });
            continue;
          }
        }
        const own = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
        const bones: Placed['bones'] = new Map();
        const shapes: THREE.Object3D[] = [];
        root.traverse((o) => {
          if ((o as THREE.Mesh).isMesh || (o as THREE.Line).isLine || (o as THREE.Points).isPoints) shapes.push(o);
          if ((o as THREE.Mesh).isMesh) own.set(o as THREE.Mesh, (o as THREE.Mesh).material);
          // A bent mesh is not where its rest shape lies: it is never left out of a draw by where that shape is.
          if ((o as THREE.SkinnedMesh).isSkinnedMesh) o.frustumCulled = false;
          if ((o as THREE.Bone).isBone) bones.set(nameInFile(o), { bone: o, p: o.position.clone(), q: o.quaternion.clone() });
        });
        placed = { file: drawn, thing, root, own, shapes, folio, flat: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), bones, stood: null, reach: null, movedAt: null, moves: false, round: null };
        this.placed.set(key, placed);
        this.group.add(root);
      }
      if (placed) {
        placed.thing = thing;
        ModelsDrawer.place(placed.root, thing.pose);
        if (thing.folio) placed.folio?.turn(thing.folio.turn01);
        const lacking = ModelsDrawer.bend(placed, thing);
        if (lacking !== null) {
          this.without.set(key, { file: drawn, why: lacking });
          this.drop(key);
        } else this.tell(placed, contacts);
      }
    }
    // Keep a previous root at the replacement's rank only. Requests, counts and failures still describe the new list.
    let kept: Map<BuiltModel, Placed> | undefined;
    this.retained.clear();
    if (waiting) for (const thing of waiting) {
      const key = keyOf({ ...thing, piece: thing.keepPieceWhileLoading! });
      const old = this.placed.get(key);
      if (!old || old.thing.unit !== thing.unit || old.thing.piece !== thing.keepPieceWhileLoading || seen.has(key)) continue;
      seen.add(key);
      (kept ??= new Map()).set(thing, old);
      // The old piece is now only a visual substitute. Release any bend and report the changed bounds.
      if (old.press) this.tell(old, []);
      // No stand-in over a piece that is kept: nothing is drawn twice.
      this.retained.add(keyOf(thing));
    }
    for (const key of [...this.placed.keys()]) if (!seen.has(key)) this.drop(key);
    this.order(models, kept);
    this.light(lights);
    if (this.distanceOf !== null) this.advance(complete);
  }

  /** Even a previous list's visible wave holds the next wave. A spare never does, even when now wanted. */
  private get onItsWay(): boolean {
    for (const entry of this.files.values()) if (entry !== this.spare && entry.state === 'loading') return true;
    return false;
  }

  /** A new list or a finished read may change what is wanted. Only the shown list can hold settlement. */
  private advance(shownComplete?: boolean): void {
    if (this.near === null) {
      // A placeless list takes all its files at once, including a spare that has just failed.
      if (this.ahead) for (const thing of this.models) this.load(this.fileOf(thing));
    } else if (!this.onItsWay && !this.askNearest() && !this.spare) {
      while (this.ahead?.length) {
        const file = this.fileOf(this.ahead.shift()!);
        if (this.files.has(file) || this.missed.has(file)) continue;
        this.load(file, true);
        break;
      }
    }
    // show already checked each file while placing things. Only a completion between draws needs a fresh check.
    if (this.waiting.size && (shownComplete ?? !this.loading)) {
      for (const resolve of this.waiting) resolve();
      this.waiting.clear();
    }
  }

  /**
   * Asks for the files of one unit: of the units of the shown list that name a file not asked for yet, the one
   * nearest the place the list is seen from (`distanceOf`; two as near: the one the list names first). It asks
   * for nothing while a foreground file is still on its way, and is called again as each file it asked for comes; so the
   * units come one after the other, in the order of their distance at the time each is asked for. Gives false
   * where it asked for nothing.
   */
  private askNearest(): boolean {
    const near = this.near;
    if (near === null || this.distanceOf === null) return false;
    const told = new Map<string, number | null>();
    let unit: string | null = null;
    let least = Infinity;
    for (const thing of this.models) {
      if (this.files.has(this.fileOf(thing))) continue;
      if (!told.has(thing.unit)) told.set(thing.unit, this.distanceOf(thing.unit, near));
      const [x, y, z] = thing.pose.p;
      const d = told.get(thing.unit) ?? Math.hypot(x - near[0], y - near[1], z - near[2]);
      if (unit === null || d < least) {
        unit = thing.unit;
        least = d;
      }
    }
    if (unit === null) return false;
    for (const thing of this.models) {
      if (thing.unit !== unit || this.files.has(this.fileOf(thing))) continue;
      this.load(this.fileOf(thing));
    }
    return true;
  }

  /**
   * Ranks the shapes that are placed for the draw, from the list alone (./draw-order.ts): the things in the order
   * of the list, the shapes of a thing in the order of its file, and a material by the first shape that wears it.
   * When a file was read, and which was read first, tells nothing here: the same list is drawn in the same order.
   */
  private order(models: readonly BuiltModel[], kept?: ReadonlyMap<BuiltModel, Placed>): void {
    let next = 0;
    const worn = this.worn;
    worn.clear();
    for (const thing of models) {
      const placed = this.placed.get(keyOf(thing)) ?? kept?.get(thing);
      if (!placed) continue;
      for (const shape of placed.shapes) {
        const has = (shape as THREE.Mesh).material;
        const material = Array.isArray(has) ? has[0] : has;
        if (material && !worn.has(material)) worn.set(material, next);
        rank(shape, next, material ? worn.get(material)! : next);
        next += 1;
      }
    }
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
    if (light.kind === 'point') {
      // Light from one place: it falls off with the square of the distance and ends at its reach.
      const point = new THREE.PointLight(colour(light.colour), light.strength, light.reachM);
      point.position.set(light.at[0], light.at[1], light.at[2]);
      // A least distance rides to the shader as a decay under 0 (LEAST_DISTANCE_CHUNK, above). None: three's own decay, untouched.
      if (light.leastM !== undefined && light.leastM !== 0) {
        if (!(Number.isFinite(light.leastM) && light.leastM > 0)) throw new Error(`The least distance of a light from one place is ${String(light.leastM)}: it is left out, 0, or a length over 0 in metres.`);
        point.decay = -light.leastM;
      }
      return point;
    }
    throw new Error(`The drawer of models knows no light of the kind "${String((light as { kind?: unknown }).kind)}".`);
  }

  /** Resolves once every file the shown list names is loaded or has failed. The caller lays it again. */
  async settled(): Promise<void> {
    if (this.distanceOf === null || (this.near === null && !this.ahead)) {
      await Promise.all(this.models.map((thing) => this.load(this.fileOf(thing)).done));
      return;
    }
    // Waiting on a snapshot of promises could keep a now unrelated spare in the way of a replacement list.
    this.advance();
    if (this.loading) await new Promise<void>(resolve => this.waiting.add(resolve));
  }

  /** The state of a file of the shown list: one not asked for yet is on its way as much as one that is being read. */
  private stateOf(file: string): Loaded['state'] {
    return this.files.get(file)?.state ?? 'loading';
  }

  /** True where a file of the shown list is still on its way. */
  get loading(): boolean {
    return this.models.some((thing) => this.stateOf(this.fileOf(thing)) === 'loading');
  }

  /**
   * The stand-in drawn in a thing's stead (./draw.ts, `failedStandIn`): only a true stand-in (`standIn === true`)
   * of the thing's own part, unit and piece, and only once the read or parse of its file of now (`fileOf`) has
   * failed. Null for a file on its way or not asked for, a spare's miss, a path that is no model's, a node the
   * file lacks, a look that does not dress it, and while a piece placed before is kept in the thing's stead.
   * Ask after `show`: it answers for that laying. Nothing is asked for here and nothing is counted anew.
   */
  substituteOf(thing: BuiltModel): StandIn | null {
    const stead = thing.failedStandIn;
    if (!stead || stead.is !== 'standin' || stead.standIn !== true) return null;
    if (stead.part !== thing.part || stead.unit !== thing.unit || stead.piece !== thing.piece) return null;
    if (this.retained.has(keyOf(thing))) return null;
    return this.files.get(this.fileOf(thing))?.readFailed === true ? stead : null;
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

  /**
   * A number that is another one each time the still things have changed since it was read: a thing was placed or
   * taken away, or a thing that counted as still was laid elsewhere than it stood. A sun's shadow map that is
   * drawn once and kept (./session-spare.ts) is drawn again where this differs from what it was when the map was drawn.
   */
  get stillMark(): number {
    return this.still;
  }

  /**
   * Asks the movers anew: a thing that was not laid elsewhere within the last MOVER_LAYINGS layings counts as
   * still from here (a gate that has opened and stands), and one that was still counts as a thing that moves.
   */
  calm(): void {
    for (const placed of this.placed.values()) placed.moves = placed.movedAt !== null && this.layings - placed.movedAt < MOVER_LAYINGS;
  }

  /**
   * The roots of the things that move: those laid elsewhere than they stood since they counted as still, and
   * those `also` says (the page knows the animals and the hands by their names, however still they stand).
   */
  movers(also: (thing: BuiltModel) => boolean): THREE.Object3D[] {
    return [...this.placed.values()].filter((placed) => placed.moves || also(placed.thing)).map((placed) => placed.root);
  }

  /** What is round a thing as it stands: the box of its shapes; of a thing that a skeleton bends, the ball it was told with as it was laid. */
  private static roundOf(placed: Placed, stood: Stood): Ball | Box {
    if (placed.bones.size > 0) return stood.ball;
    placed.root.updateWorldMatrix(true, true);
    let round: number[] | null = null;
    for (const shape of placed.shapes) {
      const box = boxOfShape(shape, 0);
      if (box === null) continue;
      if (round === null) round = [...box];
      else for (let k = 0; k < 3; k += 1) {
        round[k] = Math.min(round[k], box[k]);
        round[k + 3] = Math.max(round[k + 3], box[k + 3]);
      }
    }
    return round === null ? stood.ball : (round as unknown as Box);
  }

  /**
   * The roots of the things that lie wholly further from a place than a limit, in metres (./session-spare.ts,
   * beyondLimit): the far limit of a headset's session. None at a limit of 0. A thing that is not laid yet is
   * not among them.
   */
  beyond(from: readonly number[], limitM: number): THREE.Object3D[] {
    const far: THREE.Object3D[] = [];
    if (!(limitM > 0)) return far;
    for (const placed of this.placed.values()) {
      const stood = placed.stood;
      if (stood === null) continue;
      if (placed.round === null || placed.round.stood !== stood) placed.round = { stood, round: ModelsDrawer.roundOf(placed, stood) };
      if (beyondLimit(from, placed.round.round, limitM)) far.push(placed.root);
    }
    return far;
  }

  /** What is drawn of one part: the root of each of its models that stands in the scene. */
  rootsOf(part: string): THREE.Object3D[] {
    return [...this.placed.values()].filter((placed) => placed.thing.part === part).map((placed) => placed.root);
  }

  /**
   * The files of the shown list, counted: how many it names (each once), how many are still on their way and how
   * many failed. The loading line of a visitor's page reads it (src/capture/loading.ts, filesLine).
   */
  fileCounts(): { files: number; loading: number; failed: number } {
    const states = [...new Set(this.models.map((thing) => this.fileOf(thing)))].map((file) => this.stateOf(file));
    return { files: states.length, loading: states.filter((state) => state === 'loading').length, failed: states.filter((state) => state === 'failed').length };
  }

  /** The models of the shown list: how many it names, how many are drawn, and the files that failed, with the reason. */
  describe(): { named: number; drawn: number; loading: number; failed: { file: string; why: string; node?: string }[]; lightGroups: string[] } {
    const files = [...new Set(this.models.map((thing) => this.fileOf(thing)))];
    return {
      named: this.models.length,
      drawn: this.models.filter((thing) => this.placed.has(keyOf(thing))).length,
      loading: files.filter((file) => this.stateOf(file) === 'loading').length,
      failed: [
        ...files.filter((file) => this.stateOf(file) === 'failed').map((file) => ({ file, why: this.files.get(file)?.why ?? '' })),
        ...[...this.without.values()].map(({ file, node, why }) => ({ file, ...(node === undefined ? {} : { node }), why })),
      ],
      lightGroups: this.lights.children.filter((child) => (child as THREE.Light).isLight).map((child) => child.name),
    };
  }
}
