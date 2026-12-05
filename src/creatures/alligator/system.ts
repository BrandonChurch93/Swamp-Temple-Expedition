// The alligator's system: its part of the one state, stepped once a tick (src/walk/contract.ts).
//
// What starts each stretch of its glide is the table's (src/walk/WALK.md), never a clock of its own:
//   its wake crosses the water     the table stands in the first state of the landing. In a walk that begins
//                                  with the arrival (kit/addenda/009, rule 6) the walk's timetable lays it, tick
//                                  by tick (src/walk/arrival.ts): it crosses behind the boat on the layout's
//                                  `line_before`, goes under as it comes to that line's end, is wholly under and
//                                  not drawn from there, and comes up behind its rest and swims in to it. In
//                                  every other walk it lies afloat at its rest. Once at its rest it stays there
//                                  while the walker is at the landing.
//   it leaves its rest             the table comes to the state creatures.alligator.build.leaveRest names (the
//                                  walker leaves the landing for the boardwalk), or stands past it: it glides
//                                  along its line to the line's first corner, at the speed of its glide, and
//                                  waits there. This is no beat of the table and has no cue: the stretch of the
//                                  wake that the arrival does not take (the lead's ruling n2300, Dec 4, 2026).
// How it comes up (the builder's, logged; the lead's ruling n2500, Dec 4, 2026: the landing's picture rules what
// is seen in the landing's judged view, where it swims, heading away, with a wake): it comes up behind its rest, on
// the way in carried straight back past its start, and swims in along it at creatures.alligator.build.swimInMps,
// from wholly under to afloat as the timetable's ticks have it. At the tick the timetable has it afloat, the tick
// of the judged view, its nose is creatures.alligator.build.swimInM short of its rest; it swims on, comes to its
// rest and lies there. It is drawn from the first tick of its way up and gives the water a moving mark (`wentM`)
// at every tick of its swim; at its rest it gives the still one (./rig.ts, `restMarkOf`).
//   glides past the broken end     the table comes to the state of the end of the boardwalk: it glides on past
//                                  the broken end, and slides under a little past it. It glides on from where it
//                                  is: from the corner where it waits, or, where the walker is at the broken end
//                                  before it is at the corner, from where it has come to, at the same speed, late.
//   its eyes in the crossing       the walker's wade into the crossing: it comes up until only its eyes and the
//                                  tips of its back show, and glides to the end of its line, off to one side.
//   two scatter from the wave      the table comes to the state of the boat in the escape: two animals lie at
//                                  the starts of the two lines of the escape, afloat. From there the walk's
//                                  timetable lays them by the metres the boat has gone along its line, and by no
//                                  tick (src/walk/scatter.ts; kit/addenda/009, rule 9): both stay at their rests
//                                  until the boat is beyond the timetable's start, each then makes off along its
//                                  line, goes under as it still makes off and is wholly under, and not drawn, at
//                                  its line's end. The beat's cues fall at the first tick the boat is beyond the
//                                  start. The boat's metres are read from the part of the state that keeps them,
//                                  as it stood the tick before: this tick's are not made yet. In a world with no
//                                  such part no boat has gone a metre: the two stay at their rests.
// Its wake: the water's own surface draws it, and the alligator draws none (the lead's ruling n2410, Dec 4, 2026).
// What it gives is in its part of the state: in every tick in which an animal goes on along its line, how far its
// nose went (`wentM`); ./rig.ts, `wakeOf`, reads the mark from that: where, heading, speed, and how strong.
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
import { arrivalAt, arrivalBegins, arrivalOf, type ArrivalAt } from '../../walk/arrival.ts';
import { scatterAt, scatterOf, type ScatterAt } from '../../walk/scatter.ts';
import type { MakeContext, Moving, System, TickContext, WalkerPart, World } from '../../walk/contract.ts';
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
  // The two of the escape lie afloat, higher by their own number than the one at the landing lies, until they are at the ends of their lines.
  return animal.alongM >= n.lines[animal.line].lengthM ? n.underDepthM : 0 - n.escapeRestUpM;
}

/** How far along its line a beat takes an animal. */
function endIn(beat: AlligatorBeat, animal: Animal, n: AlligatorNumbers): number {
  return beat === 'scatter' ? n.lines[animal.line].lengthM : n.toM[beat];
}

/** The animals as a beat leaves them when it has run out (the wake: at the first corner of the way in, where it waits for the pass); before the first beat, the one afloat at its rest. */
function afterBeat(index: number, n: AlligatorNumbers): Animal[] {
  if (index < 0) return [{ line: WAY, alongM: n.restM, deepM: 0 }];
  const beat = BEATS[index];
  const lines = beat === 'scatter' ? n.scatterLines : [WAY];
  return lines.map((line) => {
    const at: Animal = { line, alongM: 0, deepM: 0 };
    const alongM = endIn(beat, at, n);
    return { line, alongM, deepM: depthIn(beat, { ...at, alongM }, n) };
  });
}

/** The animals as a beat finds them: as the beat before left them; the two of the escape at the starts of their lines, afloat, higher by their own number than the one at the landing lies. */
function beginBeat(index: number, n: AlligatorNumbers): AlligatorSlot {
  if (BEATS[index] === 'scatter') return { beat: index, animals: n.scatterLines.map((line) => ({ line, alongM: 0, deepM: 0 - n.escapeRestUpM })) };
  return { beat: index, animals: afterBeat(index - 1, n) };
}

/**
 * How far short of its rest the nose of the arrival's animal is at a tick, as it swims in (the lead's ruling n2500,
 * Dec 4, 2026; kit/addenda/009, rule 6: "How it comes up is the builder's"): `swimInM` at the tick the timetable has
 * it afloat, the tick of the landing's judged view; further back before it and nearer after it by its way of a
 * tick; no further back than where it comes up, where it lies under and still until the timetable brings it up;
 * and 0 from the tick it is at its rest.
 */
export function shortOfRestM(world: World, tick: number, n: AlligatorNumbers): number {
  const a = arrivalOf(world);
  const short = n.swimInM + (a.afloatTick - Math.max(tick, a.upFromTick)) * n.swimInTickM;
  // Less than a hair short is at its rest: the sum of its ticks' ways leaves no last step of a rounding's size.
  return short > 1e-9 ? short : 0;
}

/**
 * The animal of the arrival as the walk's timetable has it at a tick: on the line of the crossing by its nose; then
 * on the way in, short of its rest by `shortOfRestM`, where the timetable has it at its rest; as deep as the
 * timetable's share of its own depth under. The timetable says when it is under, when it comes up and when it is
 * afloat; where it comes up and that it swims in from there is the animal's own.
 */
function laid(at: ArrivalAt, n: AlligatorNumbers, world: World, tick: number): Animal {
  const deepM = at.drawn ? Math.min(at.under01, 1) * n.underDepthM : n.underDepthM;
  return at.where === 'line' ? { line: n.crossLine, alongM: at.alongM, deepM } : { line: WAY, alongM: n.restM - shortOfRestM(world, tick, n), deepM };
}

/**
 * One of the two of the escape as the walk's timetable has it: so far along its own line, and from afloat at its
 * rest to wholly under by the timetable's share. At its rest it floats higher than the one at the landing, by
 * creatures.alligator.build.escapeRestUpM (the lead's ruling n2550, Dec 4, 2026, point 4): the top of its head, the
 * ridge of its back and the crest of its tail over the water. It keeps that float as it makes off, until the
 * timetable takes it under.
 */
function scattered(line: number, at: ScatterAt, n: AlligatorNumbers): Animal {
  const under01 = Math.min(Math.max(at.under01, 0), 1);
  const deepM = at.drawn && under01 < 1 ? under01 * (n.underDepthM + n.escapeRestUpM) - n.escapeRestUpM : n.underDepthM;
  return { line, alongM: at.where === 'under' ? n.lines[line].lengthM : Math.min(at.alongM, n.lines[line].lengthM), deepM };
}

/** The metres the boat of the escape had gone along its line at the tick before: 0 where the world has no part that keeps them. */
function boatMetres(ctx: TickContext, n: AlligatorNumbers): number {
  const part = ctx.before.slots[n.boatUnit] as { boatM?: unknown } | undefined;
  return part !== undefined && typeof part.boatM === 'number' && Number.isFinite(part.boatM) ? part.boatM : 0;
}

/** The cues of a beat that the alligator sets off itself: those of a beat that hangs on a state. */
function cuesHere(n: AlligatorNumbers, index: number): string[] {
  const beat = n.beats[BEATS[index]];
  return 'state' in beat.on ? beat.cues ?? [] : [];
}

function make(world: World, ctx: MakeContext): AlligatorSlot {
  const n = alligatorNumbers(world);
  const at = ctx.table.at;
  const here = routeIndex(world, at);
  let last = -1;
  BEATS.forEach((beat, i) => { if (routeIndex(world, n.states[beat]) <= here) last = i; });
  if (last < 0) return { beat: -1, animals: afterBeat(-1, n) };
  // In the state a beat starts in, the beat begins; past it, the beat has run out. Past the state of the wake it
  // lies afloat at its rest while the table stands before the state it leaves its rest in; a state made in that
  // state or past it has it at the corner, where it waits for the pass.
  if (n.states[BEATS[last]] !== at) return { beat: last, animals: afterBeat(BEATS[last] === 'wake' && here < n.leaveRestAt ? -1 : last, n) };
  // A walk that begins with the arrival: the animal lies where the timetable has it before the first tick, and the timetable lays it from there.
  const begun: AlligatorSlot = BEATS[last] === 'wake' && arrivalBegins(world, ctx) ? { beat: last, animals: [laid(arrivalAt(world, 0), n, world, 0)], arrives: true } : beginBeat(last, n);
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
function moved(a: Animal, beat: AlligatorBeat, n: AlligatorNumbers, ctx: TickContext, cause: Cause, endM: number = endIn(beat, a, n)): Animal {
  const alongM = toward(a.alongM, endM, n.glideTickM);
  const wants = depthIn(beat, { ...a, alongM }, n);
  const plain: Animal = { line: a.line, alongM, deepM: toward(a.deepM, wants, n.sinkTickM) };
  // Under, and its beat keeps it under: nothing to give.
  if (!shows(a, n) && wants >= n.underDepthM) return plain;
  const has = cause({ world: ctx.world, walker: ctx.walker, beat, animal: plain, clearM: clearOf(ctx.world, ctx.walker, plain, n), n });
  if (!has && (a.gave === undefined || a.gave >= n.stayTicks)) return plain;
  return { line: a.line, alongM, deepM: toward(a.deepM, n.underDepthM, n.giveTickM), gave: has ? 0 : (a.gave as number) + 1 };
}

/**
 * The animal of the arrival a tick on: where and as deep as the walk's timetable has it. It gives way as in every
 * beat: nearer than its number to a walker in the water it goes under faster than the timetable has it, stays under
 * its ticks, and comes up as slowly as it slides under, never higher than the timetable has it.
 */
function arrived(a: Animal, at: ArrivalAt, n: AlligatorNumbers, ctx: TickContext, cause: Cause): Animal {
  return timed(a, laid(at, n, ctx.world, ctx.tick), 'wake', n, ctx, cause);
}

/** An animal that a timetable of the walk lays, a tick on: `plain` is where and how deep the timetable has it; it gives way as the lines over `arrived` say. */
function timed(a: Animal, plain: Animal, beat: AlligatorBeat, n: AlligatorNumbers, ctx: TickContext, cause: Cause): Animal {
  // Wholly under by the timetable: nothing to give.
  if (!shows(plain, n)) return plain;
  const has = cause({ world: ctx.world, walker: ctx.walker, beat, animal: plain, clearM: clearOf(ctx.world, ctx.walker, plain, n), n });
  if (!has && a.gave === undefined) return plain;
  if (has || (a.gave as number) < n.stayTicks) return { ...plain, deepM: Math.max(plain.deepM, toward(a.deepM, n.underDepthM, n.giveTickM)), gave: has ? 0 : (a.gave as number) + 1 };
  const deepM = a.deepM - n.sinkTickM;
  return deepM > plain.deepM ? { ...plain, deepM, gave: a.gave } : plain;
}

/**
 * The slot of a tick with each animal's way in that tick written beside it (`wentM`): how far its nose went on
 * along its line since the slot before. None where it lay still, and none where it lies on another line than
 * before (the arrival's animal as it comes to its rest; the two of the escape as their beat begins).
 */
function withWent(before: AlligatorSlot, after: AlligatorSlot): AlligatorSlot {
  const animals = after.animals.map((a, k): Animal => {
    const plain: Animal = a.gave === undefined ? { line: a.line, alongM: a.alongM, deepM: a.deepM } : { line: a.line, alongM: a.alongM, deepM: a.deepM, gave: a.gave };
    const was = before.animals[k];
    const wentM = was !== undefined && was.line === a.line ? a.alongM - was.alongM : 0;
    return wentM > 0 ? { ...plain, wentM } : plain;
  });
  return { ...after, animals };
}

function stepWith(cause: Cause, slot: AlligatorSlot, ctx: TickContext): AlligatorSlot {
  return withWent(slot, stepped(cause, slot, ctx));
}

function stepped(cause: Cause, slot: AlligatorSlot, ctx: TickContext): AlligatorSlot {
  const { world } = ctx;
  const n = alligatorNumbers(world);
  const at = ctx.table().at;
  const was = ctx.before.walker.table.at;
  let now: AlligatorSlot = { beat: slot.beat, animals: slot.animals };
  // The cues a beat owes since the state was made, each once, at the nose; those of the arrival at the timetable's
  // tick; those of the two of the escape when the boat is beyond the timetable's start (further down).
  const owed = slot.owes === true && slot.arrives === true && ctx.tick < arrivalOf(world).cueTick;
  let waits = slot.owes === true && slot.beat >= 0 && BEATS[slot.beat] === 'scatter';
  if (slot.owes && !owed && !waits) for (const id of cuesHere(n, slot.beat)) ctx.cue(id, noseOf(slot.animals[0], n));
  // A beat begins as the table comes to its state, or by its act; each once, and none before the one ahead of it.
  BEATS.forEach((beat, i) => {
    if (i <= now.beat || !beatStarts(world, n.beats[beat], was, at)) return;
    // The pass begins from where the animal is on the way in: at the corner where it waits, or short of it and late.
    const onWay = beat === 'pass' && now.beat === i - 1 && now.animals.length === 1 && now.animals[0].line === WAY;
    const begun: AlligatorSlot = onWay ? { beat: i, animals: [{ line: WAY, alongM: now.animals[0].alongM, deepM: now.animals[0].deepM }] } : beginBeat(i, n);
    // An animal that was giving way as the beat began is still giving way: it does not come up with the beat.
    const giving = now.animals.find((a) => a.gave !== undefined);
    now = giving === undefined ? begun : { ...begun, animals: begun.animals.map((a, k) => (k === 0 ? { ...a, deepM: Math.max(a.deepM, giving.deepM), gave: giving.gave } : a)) };
    // The cues of the two of the escape wait for the boat; every other beat's fall as it begins.
    waits = beat === 'scatter' && cuesHere(n, i).length > 0;
    if (!waits) for (const id of cuesHere(n, i)) ctx.cue(id, noseOf(now.animals[0], n));
  });
  if (now.beat < 0) return now;
  // The arrival: the timetable lays the animal until it lies afloat at its rest, where its swim in ends; a later beat that has begun ends it.
  if (slot.arrives && now.beat === slot.beat) {
    const animal = arrived(slot.animals[0], arrivalAt(world, ctx.tick), n, ctx, cause);
    if (ctx.tick >= arrivalOf(world).afloatTick && animal.alongM === n.restM && animal.gave === undefined) return { beat: now.beat, animals: [animal] };
    return owed ? { beat: now.beat, animals: [animal], arrives: true, owes: true } : { beat: now.beat, animals: [animal], arrives: true };
  }
  const beat = BEATS[now.beat];
  // The two of the escape: the walk's timetable lays each by the boat's metres; the beat's cues fall once, at the big one's nose, when the boat is beyond the start.
  if (beat === 'scatter') {
    const boatM = boatMetres(ctx, n);
    const table = scatterAt(world, boatM);
    const off = boatM > scatterOf(world).startBoatM;
    if (waits && off) for (const id of cuesHere(n, now.beat)) ctx.cue(id, noseOf(now.animals[0], n));
    const two = now.animals.map((a) => {
      // Under at its line's end it stays: the timetable brings none back (a state made past the beat has the two there).
      if (a.alongM >= n.lines[a.line].lengthM && !shows(a, n)) return { line: a.line, alongM: a.alongM, deepM: a.deepM };
      const plain = scattered(a.line, table[n.escapeLines.indexOf(a.line)], n);
      // An animal that the beat brings up where a walker gives it cause is not brought up: it starts under.
      const fresh = now.beat !== slot.beat && a.gave === undefined && shows(a, n);
      const starts = fresh && cause({ world, walker: ctx.walker, beat, animal: a, clearM: clearOf(world, ctx.walker, a, n), n });
      return timed(starts ? { ...a, deepM: n.underDepthM, gave: 0 } : a, plain, beat, n, ctx, cause);
    });
    return waits && !off ? { beat: now.beat, animals: two, owes: true } : { beat: now.beat, animals: two };
  }
  // In the wake it stays where it lies until the table stands in the state it leaves its rest in, or past it; it never glides back.
  const stays = beat === 'wake' && routeIndex(world, at) < n.leaveRestAt;
  // An animal that a beat brings up where a walker gives it cause is not brought up: it starts under.
  const animals = now.animals.map((a) => {
    const endM = stays ? a.alongM : endIn(beat, a, n);
    const fresh = now.beat !== slot.beat && a.gave === undefined && shows(a, n);
    if (fresh && cause({ world, walker: ctx.walker, beat, animal: a, clearM: clearOf(world, ctx.walker, a, n), n })) return moved({ ...a, deepM: n.underDepthM, gave: 0 }, beat, n, ctx, cause, endM);
    return moved(a, beat, n, ctx, cause, endM);
  });
  return { beat: now.beat, animals };
}

/** The alligator's system with the one who says when it has cause to give way: its own, or a test's. */
export function alligatorSystemWith(cause: Cause): System<AlligatorSlot> {
  return {
    name: ALLIGATOR,
    make: (at) => make(at.world, at),
    step: (slot, ctx) => stepWith(cause, slot, ctx),
    moving: (): Moving => ({ shapes: [], waters: [], floors: [] }),
  };
}

/** The alligator's system. */
export const alligatorSystem: System<AlligatorSlot> = alligatorSystemWith(givesWayToWet);
