// The dressed alligator against the walker's body, by times and not by places (the lead's word of Dec 3, 2026,
// 11:35 AM MT; kit/02-SUBJECT.md: "The alligator is a presence: it is seen, and it never touches the walker";
// the manager: a dressed body may pass its rough solid "so long as the walker's path stays clear"). The line of the
// pass crosses the walker's path, so what is asked is that the two are never at one place at one tick: the least
// distance between the walker's body and the skin as the rig poses it, tick by tick.
//
// The skin is read from the built file itself: every point with the bones it is hung on and their weights, each
// bone where the file rests it. At a tick the bones stand as ./skin.ts sets them and each point follows its bones,
// as a drawer of skins does it; nothing is drawn, no clock is read, and the same state gives the same answer. This
// file reads no file: the bytes are handed in (../skin-node.ts reads them where there is a disk).
import type { Quat, Vec3, World, WorldState } from '../../walk/contract.ts';
import { slotOf } from '../../walk/state.ts';
import { add, quatTimes, turned } from '../math.ts';
import body from './body.json';
import { ALLIGATOR, alligatorNumbers, onLine, shows, type AlligatorNumbers, type AlligatorSlot, type Animal } from './rig.ts';
import { skinOf, type BonePose, type SpineRecord } from './skin.ts';

const fail = (what: string): never => { throw new Error(`The alligator's skin: ${what}`); };

/** A node of the file: its name, the node it hangs on (none: less than nothing), and where it rests in that node's frame. */
interface FileNode { name: string; on: number; p: Vec3; q: Quat }

/** The skin as the file holds it: its points at rest in the file's frame, for each point the nodes it is hung on with their weights, and the file's nodes. */
export interface SkinFile {
  points: Vec3[];
  hung: { node: number; weight: number }[][];
  nodes: FileNode[];
  /** How long the skin is at rest from the nose to the tip of the tail, and how far it reaches to a side, in metres. */
  lengthM: number;
  reachM: number;
}

/** The numbers the file's own text gives for a kind of number: a float of 32 bits, a byte, two bytes. */
const KINDS: Record<number, { bytes: number; read: (view: DataView, at: number) => number }> = {
  5126: { bytes: 4, read: (view, at) => view.getFloat32(at, true) },
  5121: { bytes: 1, read: (view, at) => view.getUint8(at) },
  5123: { bytes: 2, read: (view, at) => view.getUint16(at, true) },
};
const WIDE: Record<string, number> = { VEC3: 3, VEC4: 4 };
/** The marks of a binary glTF: its first four bytes, and the four that begin its text part. */
const MARK = 0x46546c67;
const TEXT = 0x4e4f534a;

interface Doc {
  accessors?: { bufferView: number; byteOffset?: number; componentType: number; count: number; type: string }[];
  bufferViews?: { byteOffset?: number; byteStride?: number }[];
  meshes?: { primitives: { attributes: Record<string, number | undefined> }[] }[];
  nodes?: { name?: string; children?: number[]; rotation?: number[]; translation?: number[] }[];
  skins?: { joints: number[] }[];
}

/** Reads the skin out of the bytes of a binary glTF: one skin over one skeleton, as the bake writes the body. */
export function readSkin(bytes: Uint8Array): SkinFile {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const head = 12;
  const part = 8;
  if (bytes.byteLength < head + part || view.getUint32(0, true) !== MARK || view.getUint32(head + 4, true) !== TEXT) fail('the bytes are no binary glTF.');
  const textLong = view.getUint32(head, true);
  const doc = JSON.parse(new TextDecoder().decode(bytes.subarray(head + part, head + part + textLong))) as Doc;
  const binAt = head + part + textLong + part;
  const rows = (index: number | undefined): number[][] => {
    const acc = index === undefined ? undefined : doc.accessors?.[index];
    const held = acc ? doc.bufferViews?.[acc.bufferView] : undefined;
    const kind = acc ? KINDS[acc.componentType] : undefined;
    const wide = acc ? WIDE[acc.type] : undefined;
    if (!acc || !held || !kind || !wide) return fail('the mesh is not hung on bones as a skin is: a row of its numbers is missing or of a kind this does not read.');
    const from = binAt + (held.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const stride = held.byteStride ?? kind.bytes * wide;
    return Array.from({ length: acc.count }, (_, i) => Array.from({ length: wide }, (_unused, c) => kind.read(view, from + i * stride + c * kind.bytes)));
  };
  const all = doc.nodes ?? [];
  const on = all.map(() => -1);
  all.forEach((node, i) => { for (const child of node.children ?? []) on[child] = i; });
  const nodes: FileNode[] = all.map((node, i) => {
    const q = node.rotation ?? [0, 0, 0, 1];
    const p = node.translation ?? [0, 0, 0];
    return { name: node.name ?? '', on: on[i], p: [p[0], p[1], p[2]], q: [q[0], q[1], q[2], q[3]] };
  });
  const joints = doc.skins?.[0]?.joints ?? fail('the file holds no skin.');
  const points: Vec3[] = [];
  const hung: SkinFile['hung'] = [];
  for (const mesh of doc.meshes ?? []) for (const prim of mesh.primitives) {
    const at = rows(prim.attributes.POSITION);
    const which = rows(prim.attributes.JOINTS_0);
    const weights = rows(prim.attributes.WEIGHTS_0);
    if (which.length !== at.length || weights.length !== at.length) fail('a part of the mesh has not a row of bones and of weights for each point.');
    at.forEach((p, i) => {
      points.push([p[0], p[1], p[2]]);
      hung.push(which[i].map((joint, c) => ({ node: joints[joint], weight: weights[i][c] })).filter((h) => h.weight > 0));
    });
  }
  if (points.length === 0) fail('the file holds no point.');
  let low = Infinity; let high = -Infinity; let reachM = 0;
  for (const p of points) { low = Math.min(low, p[2]); high = Math.max(high, p[2]); reachM = Math.max(reachM, Math.abs(p[0])); }
  return { points, hung, nodes, lengthM: high - low, reachM };
}

/** Where every node of the file stands, in the file's frame: each in the frame of the node it hangs on; a node `set` names takes its turn, and where given its place, from there. */
function standing(skin: SkinFile, set: Readonly<Record<string, BonePose>>): { p: Vec3; q: Quat }[] {
  const out: ({ p: Vec3; q: Quat } | undefined)[] = skin.nodes.map(() => undefined);
  const at = (i: number): { p: Vec3; q: Quat } => {
    const known = out[i];
    if (known) return known;
    const node = skin.nodes[i];
    const own = node.name === '' ? undefined : set[node.name];
    const q = own?.q ?? node.q;
    const p = own?.p ?? node.p;
    const here = node.on < 0 ? { p, q } : (() => { const up = at(node.on); return { p: add(up.p, turned(up.q, p)), q: quatTimes(up.q, q) }; })();
    out[i] = here;
    return here;
  };
  return skin.nodes.map((_, i) => at(i));
}

const back = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];

/**
 * Every point of the skin as the bones of `set` bend it, in the file's own frame: each point follows the nodes it
 * is hung on, by its weights, from where each rests to where `set` puts it.
 */
export function posedSkin(skin: SkinFile, set: Readonly<Record<string, BonePose>>): Vec3[] {
  const rest = standing(skin, {});
  const now = standing(skin, set);
  // For each node the turn and the shift that carry a point of the rest to its place now: three rows of a turn, and a shift.
  const carry = skin.nodes.map((_, i) => {
    const q = quatTimes(now[i].q, back(rest[i].q));
    const x = turned(q, [1, 0, 0]); const y = turned(q, [0, 1, 0]); const z = turned(q, [0, 0, 1]);
    const moved = turned(q, rest[i].p);
    return { x, y, z, t: [now[i].p[0] - moved[0], now[i].p[1] - moved[1], now[i].p[2] - moved[2]] };
  });
  return skin.points.map((p, i) => {
    const sum: Vec3 = [0, 0, 0];
    for (const h of skin.hung[i]) {
      const c = carry[h.node];
      sum[0] += h.weight * (c.x[0] * p[0] + c.y[0] * p[1] + c.z[0] * p[2] + c.t[0]);
      sum[1] += h.weight * (c.x[1] * p[0] + c.y[1] * p[1] + c.z[1] * p[2] + c.t[1]);
      sum[2] += h.weight * (c.x[2] * p[0] + c.y[2] * p[1] + c.z[2] * p[2] + c.t[2]);
    }
    return sum;
  });
}

/**
 * How far a point lies from the walker's body, in metres: the body upright and round, `halfM` from its middle line
 * to its side, from his feet up to `topY`. Nothing or less where the point lies in it: then how deep, as a number
 * under nothing.
 */
export function toWalkerM(p: Vec3, feet: Vec3, topY: number, halfM: number): number {
  const flat = Math.hypot(p[0] - feet[0], p[2] - feet[2]) - halfM;
  const up = Math.max(0, feet[1] - p[1], p[1] - topY);
  if (flat <= 0) return up > 0 ? up : Math.max(flat, feet[1] - p[1], p[1] - topY);
  return Math.hypot(flat, up);
}

/**
 * Skins kept as they were posed: every point of an animal's skin in the frame of the world, by what of the animal
 * poses it (its line, its metres along it, its depth). An animal that lies still, and the same animal met at the
 * same place in another play of the same world, is posed once and measured from the kept points. A keep is for one
 * file, one record and one world's numbers; its maker hands it to no other. What is kept is the answer of a pure
 * function, number for number: with a keep and with none the measure is the same.
 */
export interface KeptSkins {
  readonly by: Map<string, Float64Array>;
  /** How many posed skins it holds at the most: the oldest leaves for a new one. */
  readonly most: number;
  /** What of an animal poses its skin, as a word. */
  readonly keyOf: (animal: Animal) => string;
}

/** All of an animal that ./skin.ts reads to pose its skin. */
export const poseKey = (animal: Animal): string => `${animal.line}/${animal.alongM}/${animal.deepM}`;

export const keptSkins = (most = 512, keyOf: (animal: Animal) => string = poseKey): KeptSkins => ({ by: new Map(), most, keyOf });

/** Every point of one animal's skin as the rig poses it, in the frame of the world: x, y, z after one another. */
function worldSkin(skin: SkinFile, animal: Animal, n: AlligatorNumbers, record: SpineRecord, kept?: KeptSkins): Float64Array {
  const key = kept?.keyOf(animal);
  const had = key === undefined ? undefined : kept?.by.get(key);
  if (had !== undefined) return had;
  const posed = skinOf(animal, n, record);
  const local = posedSkin(skin, posed.bones);
  const points = new Float64Array(3 * local.length);
  local.forEach((p, i) => points.set(add(posed.pose.p, turned(posed.pose.q, p)), 3 * i));
  if (kept !== undefined && key !== undefined && kept.most > 0) {
    if (kept.by.size >= kept.most) kept.by.delete(kept.by.keys().next().value as string);
    kept.by.set(key, points);
  }
  return points;
}

/** The least distance between the walker's body and the skin of one animal as the rig poses it, in metres. */
export function animalClearM(skin: SkinFile, animal: Animal, n: AlligatorNumbers, feet: Vec3, topY: number, halfM: number, record: SpineRecord = body, kept?: KeptSkins): number {
  // Far off, answered early: no point of the skin lies farther from the nose than the skin is long and reaches to a
  // side, so the true distance is never less than this. It is the answer only where it is more than the skin's own
  // length: nearer than that every point is measured, so the least of a play is the true one wherever it is less.
  const nose = onLine(n.lines[animal.line], animal.alongM).p;
  const far = Math.hypot(nose[0] - feet[0], nose[2] - feet[2]) - skin.lengthM - skin.reachM - halfM;
  if (far > skin.lengthM) return far;
  const points = worldSkin(skin, animal, n, record, kept);
  let least = Infinity;
  for (let i = 0; i < points.length; i += 3) least = Math.min(least, toWalkerM([points[i], points[i + 1], points[i + 2]], feet, topY, halfM));
  return least;
}

/**
 * The least distance between the walker's body and the skin of the animals that show at this tick, in metres;
 * nothing or less where they meet. No number where no animal shows: an animal that has slid wholly under is not drawn.
 * `kept`: a keep of posed skins of this world, this file and this record, where the caller plays many ticks.
 */
export function skinClearM(world: World, state: WorldState, skin: SkinFile, record: SpineRecord = body, kept?: KeptSkins): number | null {
  const n = alligatorNumbers(world);
  const slot = ALLIGATOR in state.slots ? slotOf<AlligatorSlot>(state, ALLIGATOR) : undefined;
  const halfM = world.sources.config.walk.bodyWidthM / 2;
  let least: number | null = null;
  for (const animal of slot?.animals ?? []) {
    if (!shows(animal, n)) continue;
    const clear = animalClearM(skin, animal, n, state.walker.feet, state.walker.head.p[1], halfM, record, kept);
    if (least === null || clear < least) least = clear;
  }
  return least;
}
