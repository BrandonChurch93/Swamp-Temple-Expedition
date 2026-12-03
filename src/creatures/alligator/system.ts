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
// The cues of a beat that hangs on an act are set off by the walk with the act. The cues of a beat that hangs on a
// state are set off here, by the one who draws their source and at the source's place (the lead's ruling of
// Dec 3, 2026, 5:08 AM MT): at the animal's nose, at the tick the beat begins. A beat that begins as the state is
// made (the wake at the start of the walk: the table never comes to its first state, it starts in it) owes its
// cues to the first step, which sets them off at the nose as the animal lies then.
import type { Moving, System, TickContext, World } from '../../walk/contract.ts';
import { beatStarts, routeIndex } from '../table.ts';
import { ALLIGATOR, BEATS, alligatorNumbers, noseOf, type AlligatorBeat, type AlligatorNumbers, type AlligatorSlot, type Animal } from './rig.ts';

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

function step(slot: AlligatorSlot, ctx: TickContext): AlligatorSlot {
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
    now = beginBeat(i, n);
    for (const id of cuesHere(n, i)) ctx.cue(id, noseOf(now.animals[0], n));
  });
  if (now.beat < 0) return now;
  const beat = BEATS[now.beat];
  const speed = beat === 'scatter' ? n.scatterTickM : n.glideTickM;
  const animals = now.animals.map((a) => {
    const alongM = toward(a.alongM, endIn(beat, a, n), speed);
    return { line: a.line, alongM, deepM: toward(a.deepM, depthIn(beat, { ...a, alongM }, n), n.sinkTickM) };
  });
  return { beat: now.beat, animals };
}

/** The alligator's system. */
export const alligatorSystem: System<AlligatorSlot> = {
  name: ALLIGATOR,
  make: (at) => make(at.world, at.table.at),
  step,
  moving: (): Moving => ({ shapes: [], waters: [], floors: [] }),
};
