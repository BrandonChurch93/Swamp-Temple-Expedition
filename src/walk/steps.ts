// The cues the walk gives of itself, from the walker's own body, in every state of the table (the lead's rulings
// of Dec 4, 2026, 5:00 AM MT, on kit/12-SOUND.md, line 176, and on the two cues of the head in the sound list):
//
// - his steps: one cue for every walk.stepLengthM of ground his own moving has covered, from the place of his feet.
//   The surface under him picks the row. Where he wades, the water's depth at his feet picks it, which the walk
//   holds; on a floor it is the ground kind that the floor names (./contract.ts, Floor.ground), which the unit that
//   hands the floor in fills. A floor that names no kind has no step cue.
// - his head: one cue each time it goes under the surface of the water he stands in, and one each time it comes
//   up again, at every water of the world. `headUnder` is the one test of it: the going of the table that is told
//   by the head (./state.ts) reads it, and so does whoever muffles the sound while his head is under.
//
// A cue is named by its name in the sound list and looked up in the table's own rows: an id is never written here.
import type { Floor, GroundKind, WalkerPart, World } from './contract.ts';
import { inside, topOf } from './geometry.ts';
import { atWadingDepth } from './timing.ts';

/** The verb of the row of the steps, and of the two rows of the head (./everywhere.ts writes them; a cue names its row). */
export const STEP_VERB = 'step';
export const HEAD_VERBS = { under: 'head under', up: 'head up' } as const;
/** The cues of the head, by their names in the sound list. */
export const HEAD_CUES = { under: 'Head goes under', up: 'Head comes up' } as const;

/**
 * The surfaces a step falls on, in the order of the sound list: the words of each in the row of the steps, and its
 * cue by its name in the sound list. `ground`: the kind a floor names for it; the others are picked by the walk.
 */
export const SURFACES = [
  { id: 'deck', ground: true, what: 'the boat\'s deck', cue: 'Boat deck' },
  { id: 'planks', ground: true, what: 'old planks', cue: 'Old planks' },
  { id: 'creaking plank', ground: true, what: 'a plank that takes his weight', cue: 'Plank creaks' },
  { id: 'mud', ground: true, what: 'mud and shallows', cue: 'Mud and shallows' },
  { id: 'wading', ground: false, what: 'water, waist-deep', cue: 'Wading, waist-deep' },
  { id: 'wading fast', ground: false, what: 'water, chest-deep, in the escape', cue: 'Wading fast, chest-deep' },
  { id: 'stone', ground: true, what: 'wet stone', cue: 'Wet stone' },
  { id: 'skin of water', ground: false, what: 'stone under a skin of water', cue: 'Stone under a skin of water' },
  { id: 'litter', ground: true, what: 'stone with leaf litter and roots', cue: 'Stone with leaf litter and roots' },
  { id: 'running', ground: false, what: 'wet stone, running, in the escape', cue: 'Running on wet stone' },
] as const;
export type Surface = (typeof SURFACES)[number]['id'];

/** The ground kinds a floor can name: the surfaces that a floor's own stuff picks. Held to the contract's type by the compiler. */
export const GROUND_KINDS: readonly GroundKind[] = SURFACES.filter((s) => s.ground).map((s) => s.id as GroundKind);
type Named = Extract<(typeof SURFACES)[number], { ground: true }>['id'];
// The two lists are one: a kind of the contract that is no surface here, or the other way round, does not compile.
const SAME: [GroundKind] extends [Named] ? ([Named] extends [GroundKind] ? true : never) : never = true;
void SAME;

/** The stone kinds: a floor of stone that water stands on in a skin, and that he runs on in the escape. */
const STONE: readonly GroundKind[] = ['stone', 'litter'];

interface StepIndex {
  /** The id of the row of the steps, and the cue of each surface. */
  row: string;
  cues: Map<Surface, string>;
  /** The rows of the head and their cues. */
  head: Record<'under' | 'up', { row: string; cue: string }>;
  /** The states of the escape: the last area of the table. */
  escape: Set<string>;
}
const made = new WeakMap<World, StepIndex>();
function indexOf(world: World): StepIndex {
  let ix = made.get(world);
  if (ix) return ix;
  const t = world.table;
  const fail = (why: string): never => { throw new Error(`The walk: ${why}`); };
  const row = t.free.find((f) => f.verb === STEP_VERB && f.thing === undefined) ?? fail(`the table has no row of the steps (\`${STEP_VERB}\`).`);
  const cues = new Map<Surface, string>();
  for (const s of SURFACES) {
    const meet = (row.meets ?? []).find((m) => m.what === s.what) ?? fail(`the row of the steps names no cue for "${s.what}".`);
    cues.set(s.id, meet.cue);
  }
  const headRow = (which: 'under' | 'up') => {
    const r = t.free.find((f) => f.verb === HEAD_VERBS[which] && f.thing === undefined) ?? fail(`the table has no row \`${HEAD_VERBS[which]}\`.`);
    return { row: r.id, cue: r.cues[0] ?? fail(`the row \`${r.id}\` names no cue.`) };
  };
  const last = t.areas[t.areas.length - 1];
  ix = { row: row.id, cues, head: { under: headRow('under'), up: headRow('up') }, escape: new Set((last?.states ?? []).map((s) => s.id)) };
  made.set(world, ix);
  return ix;
}

/** Whether a cue is one of his steps: a cue of a surface in the row of the steps. An act gives one only on a floor that names no kind (./state.ts, cuesOf). */
export function isStepCue(world: World, cue: string): boolean {
  for (const c of indexOf(world).cues.values()) if (c === cue) return true;
  return false;
}

/** The floor under his feet: the one whose top he stands on, there. Null where he stands on none of the list. */
export function floorUnder(floors: readonly Floor[], x: number, z: number, y: number, epsM: number): Floor | null {
  let best: Floor | null = null;
  for (const f of floors) {
    if (!inside(f.shape, x, z) || Math.abs(topOf(f.shape) - y) > epsM) continue;
    // Where two floors lie at one height, the one that names its ground tells it.
    if (best === null || (best.ground === undefined && f.ground !== undefined)) best = f;
  }
  return best;
}

/**
 * The surface a step falls on. Water as deep as walk.build.wadeFullDepthM or deeper is waded, whatever lies under
 * it: fast, in the escape. In shallower water and on dry ground the floor's kind tells it: stone under a skin of
 * water where any water stands on it, stone he runs on in the escape, and the kind itself everywhere else. Null
 * where the floor names no kind.
 */
export function surfaceOf(world: World, on: { ground: GroundKind | undefined; depthM: number; gait: WalkerPart['gait']; at: string }): Surface | null {
  const inEscape = indexOf(world).escape.has(on.at);
  if (atWadingDepth(on.depthM, world.sources.config.walk.build.wadeFullDepthM)) return inEscape ? 'wading fast' : 'wading';
  if (on.ground === undefined) return null;
  if (STONE.includes(on.ground)) {
    if (on.depthM > 0) return 'skin of water';
    if (on.ground === 'stone' && on.gait === 'run' && inEscape) return 'running';
  }
  return on.ground;
}

/**
 * One tick of his steps. `trodM` is the ground his own moving has covered since his last step; `coveredM` what it
 * covered in this tick. When the two reach walk.stepLengthM a step falls, and what is over is kept for the next.
 */
export function stepOf(world: World, trodM: number, coveredM: number, on: Parameters<typeof surfaceOf>[1]): { trodM: number; cue: { cue: string; from: string } | null } {
  const length = world.sources.config.walk.stepLengthM;
  const now = trodM + coveredM;
  if (!stepFalls(world, trodM, coveredM)) return { trodM: now, cue: null };
  const ix = indexOf(world);
  const surface = surfaceOf(world, on);
  return { trodM: now - length, cue: surface === null ? null : { cue: ix.cues.get(surface)!, from: ix.row } };
}

/** Whether a step of his falls in a tick: the ground since his last step and the tick's reach one step's length. A step falls whether it has a cue or none. */
export function stepFalls(world: World, trodM: number, coveredM: number): boolean {
  return trodM + coveredM >= world.sources.config.walk.stepLengthM;
}

/** Whether his head is under the water he stands in: his eyes below its surface. The one test of it for the whole build. */
export function headUnder(walker: { eyesYM: number; waterYM: number | null }): boolean {
  return walker.waterYM !== null && walker.eyesYM < walker.waterYM;
}

/**
 * One tick of his head against the water. It goes under by `headUnder`. It has come up when his eyes stand
 * walk.headUnderBandM over the surface, or when he stands in no water: a head that hovers at the surface gives
 * one pair of cues, not one at every ripple of it.
 */
export function headOf(world: World, wasUnder: boolean, walker: Pick<WalkerPart, 'head' | 'waterYM'>): { under: boolean; cue: { cue: string; from: string } | null } {
  const ix = indexOf(world);
  const eyesYM = walker.head.p[1];
  if (!wasUnder) return headUnder({ eyesYM, waterYM: walker.waterYM }) ? { under: true, cue: { cue: ix.head.under.cue, from: ix.head.under.row } } : { under: false, cue: null };
  const up = walker.waterYM === null || eyesYM >= walker.waterYM + world.sources.config.walk.headUnderBandM;
  return up ? { under: false, cue: { cue: ix.head.up.cue, from: ix.head.up.row } } : { under: true, cue: null };
}
