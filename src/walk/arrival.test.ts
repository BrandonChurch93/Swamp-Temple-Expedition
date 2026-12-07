// The landing's arrival (kit/addenda/009-the-layouts-seventh-pass.md, rule 6; the lead's note of Dec 4, 2026,
// 2:11 AM MT), by code and with no picture: the walk's timetable of ./arrival.ts is held against the site as the
// systems of the folders step it. "The animal of the arrival crosses behind the boat on `line_before` and goes
// under at that line's end. Between there and its rest ... it is under water and not drawn. It is afloat at its
// rest by the time the walker stands on the landing platform and first faces the boardwalk (area 1, `path`,
// index 1 ...). There the walker sees it again, ahead and left".
//
// What is measured from the world, never written down: the tick the boat lies at its rest and where its deck is
// at every tick of the glide (a walker who stands still on it), and the first tick a walker's feet are on the
// platform (the boat's own list that goes over the bow, and a runner who presses for the platform from tick 0).
// What is held: the cue's tick; that the crossing ends inside the glide and lies behind the boat's stern at every
// tick, from one side of the boat's way to the other; that it is wholly under at the line's end and drawn at no
// tick from there until it comes up at its rest; that it is drawn in one place at a tick; that it is afloat at
// its rest by the tick the boat lies at its rest and before any walker's feet are on the platform; and that the
// rest lies ahead and to the left of a walker who stands at the path's point on the platform and faces the next.
//
// What this file does not hold is the animal's own code (src/creatures/alligator/): that it lays the animal as
// the timetable says. Only the tick of the cue is held on the site: the cue is the table's.
//
// Its broken copies stand in this file, each a world whose key or line is changed by code: it comes up a second
// later, the crossing is longer than the glide, the line lies beside the boat, it takes no time to go under, and
// a site without the animal's system (no cue). Each names what it breaks.
// No number of the layout or the config is written down here.
import { describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { arrivalAt, arrivalBegins, arrivalOf } from './arrival.ts';
import { boatLists, deckUnder, glideIn } from './boats.ts';
import type { Shape, World, WorldState } from './contract.ts';
import { Driven, playFree } from './free.ts';
import { inside, topOf, turned } from './geometry.ts';
import { readWalkSources } from './sources-node.ts';
import type { LayoutArea, WalkSources } from './sources.ts';
import { makeState, makeWorld, setBackPresets, stepState, stillInputs, tableAt } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';

vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const EPS_M = 1e-9;
const sources = readWalkSources(resolve(__dirname, '..', '..'));
const systems = gatherSystems();
const world = makeWorld(sources, systems);

/** The area of the arrival: the one whose solid has the line it crosses on. */
const areaOf = (s: WalkSources): LayoutArea => {
  const found = s.layout.areas.filter((a) => a.solids.some((x) => x.line_before !== undefined));
  if (found.length !== 1) throw new Error(`The arrival's test: ${found.length} areas of world/layout.json hold a solid with a \`line_before\`.`);
  return found[0];
};

/** The platform: the one floor of the area, still, that the path's point after the boat's lies on, at its top. */
function platformOf(s: WalkSources): Shape {
  const area = areaOf(s);
  const p = area.path[1].p;
  const shapes = area.solids.filter((x) => !x.moves && x.size !== undefined).map((x): Shape => ({ kind: 'box', centre: [x.centre[0], x.centre[1], x.centre[2]], size: [x.size![0], x.size![1], x.size![2]], turnYDeg: x.turn_y_deg ?? 0 }));
  const under = shapes.filter((shape) => inside(shape, p[0], p[2]) && Math.abs(topOf(shape) - p[1]) <= EPS_M);
  if (under.length !== 1) throw new Error(`The arrival's test: the second point of the path of area ${area.id} lies on ${under.length} still solids at their top.`);
  return under[0];
}

/** What the site shows of the boat and of the walkers who leave it. */
interface Seen {
  /** The tick the boat lies at its rest. */
  restTick: number;
  /** The way the boat goes, a length of one, seen from above. */
  ahead: readonly [number, number];
  /** The boat's deck at every tick from 0 to its rest. */
  decks: Shape[];
  /** The first tick each walker's feet are on the platform. */
  firstOn: { who: string; tick: number }[];
  /** Each tick a cue of the arrival's beat is set off at, with a walker who stands still. */
  cues: { cue: string; tick: number }[];
}

function seenOf(w: World): Seen {
  const glide = glideIn(w);
  const a = arrivalOf(w);
  const length = Math.hypot(glide.ahead[0], glide.ahead[1]);
  const platform = platformOf(w.sources);
  const on = (s: WorldState): boolean => inside(platform, s.walker.feet[0], s.walker.feet[2]) && Math.abs(s.walker.feet[1] - topOf(platform)) <= EPS_M;
  // A walker who stands still: the deck under him, and the cues, tick by tick.
  const decks: Shape[] = [];
  const cues: Seen['cues'] = [];
  let s = makeState(w, glide.seed, glide.preset);
  const last = Math.max(glide.ticks, a.afloatTick) + 1;
  for (;;) {
    if (s.tick <= glide.ticks) {
      const deck = deckUnder(w, s);
      if (!deck) throw new Error(`The arrival's test: a walker who stands still is off the boat at tick ${s.tick}.`);
      decks.push(deck.shape);
    }
    if (s.tick >= last) break;
    const next = stepState(w, s, stillInputs(w));
    for (const e of next.events) if (e.kind === 'cue' && a.cues.includes(e.cue)) cues.push({ cue: e.cue, tick: next.state.tick });
    s = next.state;
  }
  const firstOn: Seen['firstOn'] = [];
  // The boat's own list that goes over the bow, at a walk, once the boat lies at its rest.
  for (const list of boatLists(w).filter((l) => l.kind === 'off')) {
    let first = -1;
    playFree(w, list, (state) => { if (first < 0 && on(state)) first = state.tick; }, undefined);
    firstOn.push({ who: list.name, tick: first });
  }
  // A runner who presses for the platform from tick 0: no walker is on it sooner.
  const p = areaOf(w.sources).path[1].p;
  const d = new Driven(w, makeState(w, glide.seed, glide.preset));
  const cap = glide.ticks + Math.ceil(w.sources.config.walk.build.freeWalkers.pressSeconds / w.tickSeconds);
  while (d.state.tick < cap && !on(d.state)) if (!d.to([p[0], p[2]], true, (x) => on(x.state))) d.stand(1);
  firstOn.push({ who: 'a runner who presses for the platform from tick 0', tick: on(d.state) ? d.state.tick : -1 });
  return { restTick: glide.ticks, ahead: [glide.ahead[0] / length, glide.ahead[1] / length], decks, firstOn, cues };
}

/** How far behind the stern of a deck a place lies, along the boat's way, in metres: below zero beside or ahead of the stern. */
function behindStern(deck: Shape, ahead: readonly [number, number], x: number, z: number): number {
  if (deck.kind !== 'box') throw new Error('The arrival\'s test: the boat\'s deck is no box.');
  // The half of the deck along the boat's way: the way in the deck's own frame, on its two halves.
  const [ax, az] = turned(ahead[0], ahead[1], -deck.turnYDeg);
  const half = (Math.abs(ax) * deck.size[0]) / 2 + (Math.abs(az) * deck.size[2]) / 2;
  return -((x - deck.centre[0]) * ahead[0] + (z - deck.centre[2]) * ahead[1]) - half;
}

/** The side of the boat's way a place lies on, from the deck's middle: over zero on one side, under on the other. */
const sideOf = (deck: Shape, ahead: readonly [number, number], x: number, z: number): number => (x - deck.centre[0]) * ahead[1] - (z - deck.centre[2]) * ahead[0];

/**
 * What a world holds against rule 6: nothing where it is kept. `say` gets the measures. `seen`: the site as
 * measured, where it is handed in: a world that differs from the site's by a key of the timetable alone is held
 * against the site as it was measured once (`siteSeen`), since nothing that is measured of the site (the tick the
 * boat lies at its rest, its decks, the first feet on the platform, the cue's tick) is the timetable's.
 */
function faults(w: World, say: (line: string) => void = () => {}, seen: Seen = seenOf(w)): string[] {
  const out: string[] = [];
  const a = arrivalOf(w);
  const hz = w.sources.config.clock.tickHz;
  const s = (ticks: number): string => `${(ticks / hz).toFixed(2)} s`;
  // The cue's ticks.
  for (const cue of a.cues) {
    const at = seen.cues.filter((c) => c.cue === cue).map((c) => c.tick);
    if (at.length !== 1 || at[0] !== a.cueTick) out.push(`the cue ${cue} is set off at the ticks [${at.join(', ')}]; once, at tick ${a.cueTick}, is wanted.`);
  }
  if (a.cues.length === 0) out.push('the beat of the arrival names no cue.');
  say(`the cue${a.cues.length === 1 ? '' : 's'} ${a.cues.join(', ')} of ${a.creature}: at tick ${a.cueTick}; on the site at [${seen.cues.map((c) => `${c.cue} ${c.tick}`).join(', ')}]`);
  // The crossing ends inside the glide.
  if (a.underTick > seen.restTick) out.push(`the crossing ends at tick ${a.underTick}, after the boat lies at its rest (tick ${seen.restTick}): it crosses while the boat glides in.`);
  say(`the crossing: ${a.lengthM.toFixed(2)} m in ${a.crossTicks} ticks (${s(a.crossTicks)}), ${(a.lengthM / (a.crossTicks / hz)).toFixed(2)} m/s; the boat lies at its rest at tick ${seen.restTick} (${s(seen.restTick)})`);
  // Behind the boat, from one side of its way to the other.
  let least = Infinity;
  let leastAt = -1;
  for (let tick = 0; tick < a.underTick && tick < seen.decks.length; tick++) {
    const at = arrivalAt(w, tick);
    const gap = behindStern(seen.decks[tick], seen.ahead, at.p[0], at.p[2]);
    if (gap < least) { least = gap; leastAt = tick; }
  }
  if (!(least > 0)) out.push(`at tick ${leastAt} of the crossing the animal lies ${least.toFixed(2)} m behind the boat's stern: it crosses behind the boat.`);
  const [from, to] = [a.line[0], a.line[a.line.length - 1]];
  if (!(sideOf(seen.decks[0], seen.ahead, from[0], from[2]) * sideOf(seen.decks[0], seen.ahead, to[0], to[2]) < 0)) out.push('the line of the crossing begins and ends on one side of the boat\'s way: it does not cross it.');
  say(`behind the stern: ${least.toFixed(2)} m at the least, at tick ${leastAt}`);
  // Under at the line's end, and not drawn from there until it comes up at its rest; drawn in one place at a tick.
  const step = a.lengthM / a.crossTicks;
  const before = arrivalAt(w, a.underTick - 1);
  const under = arrivalAt(w, a.underTick);
  if (before.where !== 'line' || !before.drawn || !(before.under01 < 1) || a.lengthM - before.alongM > step + EPS_M) out.push(`a tick before it is under (tick ${a.underTick - 1}) it is ${before.where}, ${(a.lengthM - before.alongM).toFixed(3)} m short of the line's end, ${before.under01.toFixed(3)} under: it is still drawn, a tick's glide short of the end.`);
  if (under.drawn || under.under01 !== 1 || Math.abs(under.alongM - a.lengthM) > EPS_M) out.push(`at tick ${a.underTick} it is ${under.drawn ? 'drawn' : 'not drawn'}, ${under.under01} under, ${under.alongM.toFixed(3)} m along: wholly under at the line's end is wanted.`);
  if (!(a.underFromTick < a.underTick)) out.push('it takes no tick to go under.');
  let was = arrivalAt(w, 0);
  if (was.where !== 'line' || !was.drawn || was.under01 !== 0 || was.alongM !== 0) out.push('at tick 0 it is not afloat at the start of its line.');
  for (let tick = 1; tick <= a.afloatTick + 1; tick++) {
    const now = arrivalAt(w, tick);
    const hidden = tick >= a.underTick && tick <= a.upFromTick;
    if (now.drawn === hidden) out.push(`at tick ${tick} it is ${now.drawn ? 'drawn' : 'not drawn'}: not drawn from tick ${a.underTick} to tick ${a.upFromTick}, and drawn at every other, is wanted.`);
    if (now.drawn && now.where !== (tick < a.underTick ? 'line' : 'rest')) out.push(`at tick ${tick} it is drawn ${now.where}.`);
    if (now.drawn && (now.where === 'rest') !== (now.p[0] === a.rest[0] && now.p[2] === a.rest[2])) out.push(`at tick ${tick} its place is not the place of where it is said to be.`);
    if (tick < a.underTick && now.under01 < was.under01) out.push(`at tick ${tick} of the crossing it comes up.`);
    if (tick > a.upFromTick && now.under01 > was.under01) out.push(`at tick ${tick} of its way up it goes down.`);
    if (now.wake !== (now.drawn && now.where === 'line')) out.push(`at tick ${tick} its wake is ${now.wake ? 'drawn' : 'not drawn'}: a wake while it is drawn on the line, and no other, is wanted.`);
    // Drawn in two ticks running, it has gone no further than a tick of its glide: no way between the line's end and its rest is shown.
    if (now.drawn && was.drawn && Math.hypot(now.p[0] - was.p[0], now.p[2] - was.p[2]) > step + EPS_M) out.push(`from tick ${tick - 1} to tick ${tick} it is drawn ${Math.hypot(now.p[0] - was.p[0], now.p[2] - was.p[2]).toFixed(2)} m apart.`);
    was = now;
  }
  const end = arrivalAt(w, a.afloatTick);
  if (end.where !== 'rest' || end.under01 !== 0 || !end.drawn) out.push(`at tick ${a.afloatTick} it is not afloat at its rest.`);
  say(`under: it goes under from tick ${a.underFromTick} (${a.underFromM.toFixed(2)} m along), is wholly under and not drawn from tick ${a.underTick} (${s(a.underTick)}), at the line's end (${to[0]}, ${to[2]}), to tick ${a.upFromTick} (${s(a.upFromTick)}); ${Math.hypot(a.rest[0] - to[0], a.rest[2] - to[2]).toFixed(1)} m from there to its rest (${a.rest[0]}, ${a.rest[2]})`);
  // Afloat at its rest by the time the walker stands on the platform.
  if (a.afloatTick > seen.restTick) out.push(`it is afloat at its rest at tick ${a.afloatTick}, after the boat lies at its rest (tick ${seen.restTick}): no walker leaves the boat before that tick, and one may at it.`);
  for (const { who, tick } of seen.firstOn) {
    if (tick < 0) out.push(`${who}: his feet come onto the platform at no tick.`);
    else if (tick < a.afloatTick) out.push(`${who}: his feet are on the platform at tick ${tick}, before it is afloat at its rest (tick ${a.afloatTick}).`);
  }
  say(`up: it comes up at its rest from tick ${a.upFromTick} and is afloat there from tick ${a.afloatTick} (${s(a.afloatTick)}); feet first on the platform: ${seen.firstOn.map((f) => `${f.who} at tick ${f.tick}`).join('; ')}`);
  // Ahead and left of the walker who stands on the platform and faces the boardwalk.
  const path = areaOf(w.sources).path;
  const [here, next] = [path[1].p, path[2].p];
  const face = [next[0] - here[0], next[2] - here[2]];
  const toRest = [a.rest[0] - here[0], a.rest[2] - here[2]];
  const aheadM = (toRest[0] * face[0] + toRest[1] * face[1]) / Math.hypot(face[0], face[1]);
  // To the left of one who faces along `face`, seen from above (y up, x to the right of one who looks along -z).
  const leftM = (toRest[0] * face[1] - toRest[1] * face[0]) / Math.hypot(face[0], face[1]);
  if (!(aheadM > 0) || !(leftM > 0)) out.push(`from the path's point on the platform, facing the next, its rest lies ${aheadM.toFixed(2)} m ahead and ${leftM.toFixed(2)} m to the left: ahead and left is wanted.`);
  say(`from the path's point on the platform, facing the next: its rest ${aheadM.toFixed(2)} m ahead, ${leftM.toFixed(2)} m to the left`);
  return out;
}

/** A world whose key `walk.build.arrival` is changed by code. */
function withKeys(change: (keys: WalkSources['config']['walk']['build']['arrival']) => void, with_: typeof systems = systems): World {
  const config = JSON.parse(JSON.stringify(sources.config)) as WalkSources['config'];
  change(config.walk.build.arrival);
  return makeWorld({ ...sources, config }, [...with_]);
}

describe('the landing\'s arrival, the walk\'s timetable (addendum 009, rule 6)', () => {
  const a = arrivalOf(world);
  /** The site, measured once (the lead's word of Dec 4, 2026, 3:18 AM MT, for the test's seconds). */
  let kept: Seen | null = null;
  const siteSeen = (): Seen => (kept ??= seenOf(world));

  it('reads the beat on the table\'s first state, and the line and the rest of its animal in world/layout.json', () => {
    const solid = areaOf(sources).solids.find((x) => x.line_before !== undefined)!;
    expect(a.line).toEqual(solid.line_before);
    expect(a.rest).toEqual(solid.centre);
    expect(a.lengthM).toBeCloseTo(Math.hypot(solid.line_before![1][0] - solid.line_before![0][0], solid.line_before![1][2] - solid.line_before![0][2]), 9);
    const beat = world.table.areas.flatMap((x) => x.beats).filter((b) => 'state' in b.on && b.on.state === world.table.first && b.creature === a.creature);
    expect(beat.length).toBe(1);
    expect(a.cues).toEqual(beat[0].cues);
    expect(a.cues.length).toBeGreaterThan(0);
  });

  it('gives its ticks from `walk.build.arrival` on the world\'s clock, in their order', () => {
    const keys = sources.config.walk.build.arrival;
    const hz = sources.config.clock.tickHz;
    expect(a.crossTicks).toBe(Math.round(keys.crossSeconds * hz));
    expect(a.underTick).toBe(a.crossTicks);
    expect(a.underTick - a.underFromTick).toBe(Math.round(keys.underSeconds * hz));
    expect(a.upFromTick - a.underTick).toBe(Math.round(keys.hiddenSeconds * hz));
    expect(a.afloatTick - a.upFromTick).toBe(Math.round(keys.upSeconds * hz));
    expect(a.underFromM).toBeCloseTo((a.lengthM * a.underFromTick) / a.crossTicks, 9);
    expect(0 <= a.underFromTick && a.underFromTick < a.underTick && a.underTick <= a.upFromTick && a.upFromTick < a.afloatTick).toBe(true);
  });

  it('holds on the site: the cue at its tick, the crossing behind the boat while it glides in, under at the line\'s end and not drawn from there, afloat at its rest before a walker stands on the platform, ahead and left of him', () => {
    const lines: string[] = [];
    expect(faults(world, (line) => lines.push(line), siteSeen())).toEqual([]);
    console.info(`the landing's arrival:\n  ${lines.join('\n  ')}`);
  });

  /** What the row of the beat tells of a world's timetable, read from the timetable's own ticks and line: each of the words the row must hold. */
  const toldOf = (w: World): string[] => {
    const t = arrivalOf(w);
    const s = (ticks: number): string => `${ticks * w.tickSeconds} s`;
    return [`${t.lengthM.toFixed(1)} m in ${s(t.crossTicks)}`, `over the last ${s(t.underTick - t.underFromTick)}`, `not drawn (${s(t.upFromTick - t.underTick)}`, `afloat in ${s(t.afloatTick - t.upFromTick)}`];
  };
  const rowOf = (w: World): string => {
    const t = arrivalOf(w);
    const beat = w.table.areas.flatMap((x) => x.beats).filter((b) => 'state' in b.on && b.on.state === w.table.first && b.creature === t.creature);
    expect(beat.length).toBe(1);
    return beat[0].goes ?? '';
  };

  it('is told in the row of its beat as it goes: the line\'s length and the seconds of the crossing, of the going under, of the way under water and of the coming up, as the timetable has them', () => {
    const row = rowOf(world);
    const told = toldOf(world);
    told.forEach((words) => expect(row).toContain(words));
    // In the timetable's own order: the crossing, the going under, the way under water, the coming up.
    const at = told.map((words) => row.indexOf(words));
    expect(at).toEqual([...at].sort((x, y) => x - y));
    // Broken copy: a timetable with other seconds has other words in its row, and the row of the site tells none of them.
    const other = withKeys((k) => { k.crossSeconds += 1; k.underSeconds += 0.5; k.hiddenSeconds += 0.5; k.upSeconds += 1; });
    const otherTold = toldOf(other);
    otherTold.forEach((words) => expect(rowOf(other)).toContain(words));
    otherTold.forEach((words) => expect(row).not.toContain(words));
    told.forEach((words) => expect(rowOf(other)).not.toContain(words));
  });

  it('begins with the walks whose boat glides in, and with no other: the first unit\'s own, not another area\'s preset, not a set-back\'s', () => {
    const seed = sources.config.seed;
    const begins = (preset: string): boolean => arrivalBegins(world, { preset, table: tableAt(world, seed, preset) });
    // The boat's own word, of the slot its system makes (src/scenes/landing/system.ts, `make`): read from the state.
    const glides = (preset: string): boolean => (makeState(world, seed, preset).slots[first] as { glides?: boolean }).glides === true;
    const first = world.table.first.split('.')[0];
    expect(begins(first)).toBe(true);
    const backs = setBackPresets(world).map((x) => x.name);
    expect(backs.length).toBeGreaterThan(0);
    for (const preset of backs) expect(begins(preset), preset).toBe(false);
    const units = Object.keys(sources.config.units);
    const told = units.map((unit) => `${unit} ${begins(unit) ? 'begins' : 'no'}`);
    expect(units.filter((unit) => !begins(unit)).length).toBeGreaterThan(0);
    for (const preset of [...units, ...backs]) expect(begins(preset), preset).toBe(glides(preset));
    console.info(`the arrival begins with the boat's glide in: ${told.join(', ')}; the set-backs ${backs.join(', ')}: no`);
  });

  describe('the broken copies', () => {
    it('it comes up a second later: afloat after the boat lies at its rest, and after the runner stands on the platform', () => {
      const broken = faults(withKeys((k) => { k.hiddenSeconds += 1; }), undefined, siteSeen());
      expect(broken.some((f) => f.includes('after the boat lies at its rest'))).toBe(true);
      expect(broken.some((f) => f.includes('before it is afloat at its rest'))).toBe(true);
    });

    it('the crossing is longer than the glide: it has not crossed when the boat lies at its rest', () => {
      const restSeconds = glideIn(world).ticks * world.tickSeconds;
      const broken = faults(withKeys((k) => { k.crossSeconds = restSeconds + 1; }), undefined, siteSeen());
      expect(broken.some((f) => f.includes('it crosses while the boat glides in'))).toBe(true);
    });

    it('the line lies beside the boat: moved the boat\'s own way in ahead, it is not behind the stern', () => {
      const layout = JSON.parse(JSON.stringify(sources.layout)) as WalkSources['layout'];
      const area = areaOf({ ...sources, layout });
      const way = area.solids.find((x) => x.line_in !== undefined)!.line_in!;
      const by = [way[way.length - 1][0] - way[0][0], way[way.length - 1][2] - way[0][2]];
      const solid = area.solids.find((x) => x.line_before !== undefined)!;
      solid.line_before = solid.line_before!.map((p) => [p[0] + by[0], p[1], p[2] + by[1]]);
      const broken = faults(makeWorld({ ...sources, layout }, [...systems]));
      expect(broken.some((f) => f.includes('it crosses behind the boat'))).toBe(true);
    });

    it('it takes no time to go under: the timetable is refused in words', () => {
      expect(() => arrivalOf(withKeys((k) => { k.underSeconds = 0; }))).toThrow('walk.build.arrival.underSeconds');
      expect(() => arrivalOf(withKeys((k) => { k.underSeconds = k.crossSeconds + 1; }))).toThrow('it goes under while it crosses');
    });

    it('a site without the animal\'s system: the cue comes at no tick', () => {
      const broken = faults(withKeys(() => {}, systems.filter((system) => system.name !== a.creature)));
      expect(broken.some((f) => f.includes('is set off at the ticks []'))).toBe(true);
    });
  });
});
