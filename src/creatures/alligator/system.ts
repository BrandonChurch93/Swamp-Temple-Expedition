// The alligator's system: its part of the one state, stepped once a tick (src/walk/contract.ts).
//
// What starts each stretch of its glide is the table's (src/walk/WALK.md), never a clock of its own:
//   its wake crosses the water     the table stands in the first state of the landing: it glides the first
//                                  stretch of its line (world/layout.json).
//   glides past the broken end     the table comes to the state of the end of the boardwalk: it glides on past
//                                  the broken end, and slides under a little past it.
//   its eyes in the crossing       the walker's wade into the crossing: it comes up until only its eyes and the
//                                  tips of its back show, and glides to the end of its line, off to one side.
//   two scatter from the wave      the table comes to the state of the boat in the escape: two animals move off
//                                  along the two lines of the escape, and slide under at their ends.
// A beat plays once, in the order of the route. Between beats the animal glides on to where its beat takes it and
// stays. It is never fought, it touches nobody and it stops nobody: no shape is handed to the walk for it.
//
// It gives way to a walker who is in the water or on the way down off the broken end, and to no other (kit/addenda/
// 013, rule 1): before he comes to it, or it to him, it has slid under and is no longer shown. It keeps to its line
// and glides on under the water as its beat has it; it only lies deeper, and it is drawn at every tick of its way
// under. How (the builder's, logged in kit/PROGRESS.md):
//   when it starts     while it glides past the broken end, at once, however far off he is: head-on no plain
//                      distance serves there. In every other beat, when he is nearer to it than
//                      creatures.alligator.build.giveWayM.
//   how fast           at creatures.alligator.build.giveWaySinkMps, faster than its own slide under.
//   when it comes up   when it has had no cause for creatures.alligator.build.giveWayStaySeconds; then it comes
//                      up as slowly as it slides under, and goes under again at once if cause comes back.
// It never holds back. Where it lies under by its beat anyway there is nothing to give, and it carries no mark: so
// a walk that never gives it cause leaves its part of the state as it is with the giving way switched off.
//
// The cues of a beat that hangs on an act are set off by the walk with the act. The cues of a beat that hangs on a
// state are set off here, by the one who draws their source and at the source's place (the lead's ruling of
// Dec 3, 2026, 5:08 AM MT): at the animal's nose, at the tick the beat begins. A beat that begins as the state is
// made (the wake at the start of the walk: the table never comes to its first state, it starts in it) owes its
// cues to the first step, which sets them off at the nose as the animal lies then.
import type { Moving, System, TickContext, WalkerPart, World } from '../../walk/contract.ts';
import { beatStarts, routeIndex } from '../table.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, noseOf, piecesOf, shows, type AlligatorBeat, type AlligatorNumbers, type AlligatorSlot, type Animal } from './rig.ts';
import { wetOf } from './wet.ts';

/** The line of the way in. */
const WAY = 0;

const toward = (from: number, to: number, by: number): number => (from < to ? Math.min(to, from + by) : Math.max(to, from - by));

/** How deep an animal is to lie in a beat, where it is now. */
function depthIn(beat: AlligatorBeat, animal: Animal, n: AlligatorNumbers): number {
  if (beat === 'wake') return 0;
  if (beat === 'pass') return animal.alongM >= n.passAtM + n.underAfterPassM ? n.underDepthM : 0;
  if (beat === 'eyes') return n.eyesDepthM;
  return animal.alongM >= n.lines[animal.line].lengthM ? n.underDepthM : n.eyesDepthM;
}

/** How far along its line a beat takes an animal. */
function endIn(beat: AlligatorBeat, animal: Animal, n: AlligatorNumbers): number {
  return beat === 'scatter' ? n.lines[animal.line].lengthM : n.toM[beat];
}

/** The animals as a beat leaves them when it has run out; before the first beat, the one at the start of its line. */
function afterBeat(index: number, n: AlligatorNumbers): Animal[] {
  if (index < 0) return [{ line: WAY, alongM: 0, deepM: 0 }];
  const beat = BEATS[index];
  const lines = beat === 'scatter' ? n.scatterLines : [WAY];
  return lines.map((line) => {
    const at: Animal = { line, alongM: 0, deepM: 0 };
    const alongM = endIn(beat, at, n);
    return { line, alongM, deepM: depthIn(beat, { ...at, alongM }, n) };
  });
}

/** The animals as a beat finds them: as the beat before left them; the two of the escape at the starts of their lines, eyes up. */
function beginBeat(index: number, n: AlligatorNumbers): AlligatorSlot {
  if (BEATS[index] === 'scatter') return { beat: index, animals: n.scatterLines.map((line) => ({ line, alongM: 0, deepM: n.eyesDepthM })) };
  return { beat: index, animals: afterBeat(index - 1, n) };
}

/** The cues of a beat that the alligator sets off itself: those of a beat that hangs on a state. */
function cuesHere(n: AlligatorNumbers, index: number): string[] {
  const beat = n.beats[BEATS[index]];
  return 'state' in beat.on ? beat.cues ?? [] : [];
}

function make(world: World, at: string): AlligatorSlot {
  const n = alligatorNumbers(world);
  const here = routeIndex(world, at);
  let last = -1;
  BEATS.forEach((beat, i) => { if (routeIndex(world, n.states[beat]) <= here) last = i; });
  if (last < 0) return { beat: -1, animals: afterBeat(-1, n) };
  // In the state a beat starts in, the beat begins; past it, the beat has run out.
  if (n.states[BEATS[last]] !== at) return { beat: last, animals: afterBeat(last, n) };
  const begun = beginBeat(last, n);
  return cuesHere(n, last).length > 0 ? { ...begun, owes: true } : begun;
}

/** What is asked of the one who says whether an animal has cause to give way at a tick. */
export interface CauseAt {
  world: World;
  /** The walker as he is moved in this tick. */
  walker: WalkerPart;
  beat: AlligatorBeat;
  animal: Animal;
  /** How far the animal's body is from the walker's, along the ground, by the system's own cheap measure (`clearOf`). */
  clearM: number;
  n: AlligatorNumbers;
}
export type Cause = (at: CauseAt) => boolean;

/**
 * How far an animal is from a walker's body along the ground, in metres, by the rough pieces of its rig: from his
 * feet to the middle of the nearest piece, less the half of that piece from corner to corner and less half his own
 * breadth. This is the tick's own cheap sum, and it is what creatures.alligator.build.giveWayM is held against. The
 * skin as built, which is wider than the rough pieces where the legs lie, is measured point by point in ./touch.ts
 * and by the tests.
 */
export function clearOf(world: World, walker: Pick<WalkerPart, 'feet'>, animal: Animal, n: AlligatorNumbers): number {
  const halfM = world.sources.config.walk.bodyWidthM / 2;
  let least = Infinity;
  for (const piece of piecesOf(animal, n)) {
    const away = Math.hypot(piece.p[0] - walker.feet[0], piece.p[2] - walker.feet[2]) - Math.hypot(piece.size[0], piece.size[2]) / 2;
    if (away < least) least = away;
  }
  return least - halfM;
}

/** The alligator's own cause: a walker in the water or on the way down; at any distance while it glides past the broken end, else nearer than its number. */
export const givesWayToWet: Cause = ({ world, walker, beat, clearM, n }) => {
  const wet = wetOf(world, walker);
  return (wet.inWater || wet.onWayDown) && (beat === 'pass' || clearM < n.giveWayM);
};

/** The giving way switched off: no walker is cause. */
export const givesWayToNone: Cause = () => false;

/** One animal a tick on: along its line as its beat has it, and as deep as its beat or its giving way has it. */
function moved(a: Animal, beat: AlligatorBeat, n: AlligatorNumbers, ctx: TickContext, cause: Cause): Animal {
  const speed = beat === 'scatter' ? n.scatterTickM : n.glideTickM;
  const alongM = toward(a.alongM, endIn(beat, a, n), speed);
  const wants = depthIn(beat, { ...a, alongM }, n);
  const plain: Animal = { line: a.line, alongM, deepM: toward(a.deepM, wants, n.sinkTickM) };
  // Under, and its beat keeps it under: nothing to give.
  if (!shows(a, n) && wants >= n.underDepthM) return plain;
  const has = cause({ world: ctx.world, walker: ctx.walker, beat, animal: plain, clearM: clearOf(ctx.world, ctx.walker, plain, n), n });
  if (!has && (a.gave === undefined || a.gave >= n.stayTicks)) return plain;
  return { line: a.line, alongM, deepM: toward(a.deepM, n.underDepthM, n.giveTickM), gave: has ? 0 : (a.gave as number) + 1 };
}

function stepWith(cause: Cause, slot: AlligatorSlot, ctx: TickContext): AlligatorSlot {
  const { world } = ctx;
  const n = alligatorNumbers(world);
  const at = ctx.table().at;
  const was = ctx.before.walker.table.at;
  let now: AlligatorSlot = { beat: slot.beat, animals: slot.animals };
  // The cues a beat owes since the state was made, each once, at the nose.
  if (slot.owes) for (const id of cuesHere(n, slot.beat)) ctx.cue(id, noseOf(slot.animals[0], n));
  // A beat begins as the table comes to its state, or by its act; each once, and none before the one ahead of it.
  BEATS.forEach((beat, i) => {
    if (i <= now.beat || !beatStarts(world, n.beats[beat], was, at)) return;
    const begun = beginBeat(i, n);
    // An animal that was giving way as the beat began is still giving way: it does not come up with the beat.
    const giving = now.animals.find((a) => a.gave !== undefined);
    now = giving === undefined ? begun : { ...begun, animals: begun.animals.map((a, k) => (k === 0 ? { ...a, deepM: Math.max(a.deepM, giving.deepM), gave: giving.gave } : a)) };
    for (const id of cuesHere(n, i)) ctx.cue(id, noseOf(now.animals[0], n));
  });
  if (now.beat < 0) return now;
  const beat = BEATS[now.beat];
  // An animal that a beat brings up where a walker gives it cause is not brought up: it starts under.
  const animals = now.animals.map((a) => {
    const fresh = now.beat !== slot.beat && a.gave === undefined && shows(a, n);
    if (fresh && cause({ world, walker: ctx.walker, beat, animal: a, clearM: clearOf(world, ctx.walker, a, n), n })) return moved({ ...a, deepM: n.underDepthM, gave: 0 }, beat, n, ctx, cause);
    return moved(a, beat, n, ctx, cause);
  });
  return { beat: now.beat, animals };
}

/** The alligator's system with the one who says when it has cause to give way: its own, or a test's. */
export function alligatorSystemWith(cause: Cause): System<AlligatorSlot> {
  return {
    name: ALLIGATOR,
    make: (at) => make(at.world, at.table.at),
    step: (slot, ctx) => stepWith(cause, slot, ctx),
    moving: (): Moving => ({ shapes: [], waters: [], floors: [] }),
  };
}

/** The alligator's system. */
export const alligatorSystem: System<AlligatorSlot> = alligatorSystemWith(givesWayToWet);
