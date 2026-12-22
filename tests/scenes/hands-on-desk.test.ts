// The near half with the hands, done from a desktop (tests/scenes/hands-walk.ts): every input of every tick is
// what the page's own device (src/capture/desktop.ts) makes of a mouse, the keys, the wheel and the buttons.
import { describe, expect, it } from 'vitest';
import { DesktopDevice, keyTurnPerTick } from '../../src/capture/desktop.ts';
import { walkSeam } from '../../src/capture/walked.ts';
import { HINTS, HintWatch } from '../../src/core/hint-line.ts';
import { tick } from './checks.ts';
import { buildOf, thingOf } from '../../src/scenes/area.ts';
import type { GateBuild } from '../../src/scenes/gate/system.ts';
import { discRows, UNIT as GATE, type GateSlot } from '../../src/scenes/gate/system.ts';
import { buildOf as handNumbers } from '../../src/hands/numbers.ts';
import { allActs } from '../../src/walk/table.ts';
import { NAME as WATERS } from '../../src/scenes/water.ts';
import { refusedIn } from './checks.ts';
import { DESK_MISS_M, isNear, outline, route, Walk } from './hands-walk.ts';
import { farFrom, pathOf, stateIn, tableIn } from './checks.ts';
import { step } from '../../src/walk/step.ts';
import { headingOf } from '../../src/walk/geometry.ts';
import { gapToThing } from '../../src/hands/places.ts';
import { ringsOf, type FloodedSlot } from '../../src/scenes/flooded/system.ts';

describe('the near half of the route, with the hands: from a desktop', () => {
  it('can be done from a desktop: the mouse, the keys, the wheel and the buttons of the page take the walker from the boat through the round door', () => {
    // Every input of every tick is what src/capture/desktop.ts makes of a mouse and a keyboard: no hand is put
    // anywhere the wheel and the aim do not reach, and the mouse goes no faster than the test lets it.
    const walk = new Walk({ page: true, desk: true });
    const want = outline(walk.of);
    expect(walk.along(route(), () => !isNear(walk.at))).toBeNull();
    expect(walk.at).toBe(want.walker.at);
    expect(walk.tools).toEqual(want.walker.tools);
    expect((walk.now.slots[GATE] as GateSlot).disc).toBe('home');
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);
    const things = want.acts.filter((a) => a.input.thing !== undefined);
    expect(walk.log.map((l) => `${l.input.verb} ${l.input.thing}`)).toEqual(things.map((a) => `${a.input.verb} ${a.input.thing}`));
    expect(walk.missM).toBeLessThanOrEqual(DESK_MISS_M);
    // His hand goes into the shallows for the disc: it is drawn through the water there, said by the scenes' one
    // system for the waters and held by the table each time.
    expect(walk.through.length).toBeGreaterThan(0);
    for (const l of walk.through) expect(l, `${l.tick}`).toMatchObject({ by: WATERS, ok: true });
    // The head stays up: the C key is never needed. A hand that reaches toward a thing that lies low comes, with the
    // head up, within what the hands ask of a closing hand (src/hands/places.ts): at the disc in the shallows, where it
    // is lifted (addendum 008, rule 7), and at the disc where it was set down for the blade's work.
    expect([...walk.lowered.keys()]).toEqual([]);
    const disc = discRows(walk.of).fit.thing as string;
    const lifted = allActs(walk.of.table).find((row) => row.gives === disc && want.acts.some((a) => a.id === row.id));
    const taken = [...walk.gripGapM.keys()];
    expect(taken).toContain(`${disc} in ${lifted?.from}`);
    expect(taken.filter((key) => key.startsWith(`${disc} in `)).length).toBeGreaterThan(1);
    for (const [key, gapM] of walk.gripGapM) expect(gapM, key).toBeLessThanOrEqual(handNumbers(walk.of).reachM);
  });

  it('does not spend the turn while either hand holds a belt tool, then turns the same way and walks through', () => {
    const walk = new Walk({ page: true, desk: true });
    const want = outline(walk.of);
    const way = route();
    const { fit, turn } = discRows(walk.of);
    const gate = () => walk.now.slots[GATE] as GateSlot;
    expect(walk.along(way, () => walk.at === turn.from)).toBeNull();
    expect(walk.at).toBe(turn.from);
    expect(gate()).toMatchObject({ disc: 'fitted', turnedDeg: 0 });

    // The same grip and direction as Walk.business, but keep the tool button down until stowing.
    const home = buildOf<GateBuild>(walk.of.sources, GATE).disc.turnHomeDeg;
    const door = thingOf(walk.of.sources, GATE, 'door');
    const [x, y, z] = door.centre;
    const size = door.size as number[];
    const r = size[0] / 20;
    const acts = want.acts.filter((a) => a.input.thing !== undefined);
    const afterFit = acts.findIndex((a) => a.id === fit.id) + 1;
    expect(afterFit).toBeGreaterThan(0);
    const extra: string[] = [];
    const engine = walk.of.sources.config.engine as unknown as Record<string, number>;
    const seam = walkSeam(walk.of, [], { roundSides: engine.standInRoundSidesCount });
    for (const tool of ['machete', 'lantern']) {
      expect(turn.needs?.riding).toContain(tool);
      expect(walk.tools[tool]).toBe('rides');
      walk.grasp(tool);
      expect(walk.tools[tool]).toBe('hand');
      for (let deg = 0; deg <= home + 20; deg += 5) {
        const a = deg * Math.PI / 180;
        const side = (s: number) => ({ at: [x + s * r * Math.cos(a), y + s * r * Math.sin(a), z + size[2]], closed: true });
        walk.beat({ main: side(1), other: side(-1) });
        expect(gate().turnedDeg).toBe(0);
        expect(seam.discTurn!(walk.now)).toBe(0);
      }
      expect(walk.tools[tool]).toBe('hand');
      expect(walk.at).toBe(turn.from);
      expect(gate()).toMatchObject({ disc: 'fitted', turnedDeg: 0, handsDeg: null, turning: false, rolledTicks: 0 });
      // A stale hand angle alone must not re-enable a belt-blocked turn.
      const stale = { ...walk.now, slots: { ...walk.now.slots, [GATE]: { ...gate(), handsDeg: 0 } } };
      expect(seam.discTurn!(stale)).toBe(0);
      walk.stow(tool).beat({ main: { closed: false }, other: { closed: false } }).home('main', 'other');
      expect(walk.tools[tool]).toBe('rides');
      expect(seam.discTurn!(walk.now)).toBe(0);
      extra.push(`hold ${tool}`, `stow ${tool}`);
    }

    expect(walk.along(way.slice(walk.behind), () => !isNear(walk.at))).toBeNull();
    expect(isNear(walk.at)).toBe(false);
    expect(walk.at).toBe(want.walker.at);
    expect(walk.tools).toEqual(want.walker.tools);
    expect(gate().disc).toBe('home');
    expect(gate().turnedDeg).toBe(home);
    expect(walk.log.filter((l) => !l.ok)).toEqual([]);
    expect(refusedIn(walk.events)).toEqual([]);
    const expected = acts.map(({ input }) => `${input.verb} ${input.thing}`);
    expected.splice(afterFit, 0, ...extra);
    expect(walk.log.map(({ input }) => `${input.verb} ${input.thing}`)).toEqual(expected);
    expect(walk.missM).toBeLessThanOrEqual(DESK_MISS_M);
  });

  for (const direction of [1, -1] as const) {
    it('turns the fitted disc with T after a real approach, pause and regrip in direction ' + direction, () => {
      const walk = new Walk({ page: true, desk: true });
      const { turn } = discRows(walk.of);
      const gate = () => walk.now.slots[GATE] as GateSlot;
      const { config } = walk.of.sources;
      const engine = config.engine as unknown as Record<string, number>;
      const seam = walkSeam(walk.of, [], { roundSides: engine.standInRoundSidesCount });
      const directionNow = () => seam.discTurn!(walk.now);
      const step = keyTurnPerTick(config.walk.turn.smoothDegreesPerSecond, config.clock.tickHz);
      const home = buildOf<GateBuild>(walk.of.sources, GATE).disc.turnHomeDeg;
      const d = new DesktopDevice({
        eyeHeightM: config.walk.eyeHeightM,
        mouseDegreesPerPixel: engine.desktopMouseDegreesPerPixel,
        pitchLimitDegrees: engine.desktopPitchLimitDegrees,
        loweredHeadM: engine.desktopLoweredHeadM,
        handSideM: engine.desktopHandSideM,
        handDownM: engine.desktopHandDownM,
        handNearM: engine.desktopHandNearM,
        handFarM: engine.desktopHandFarM,
        handWheelStepM: engine.desktopHandWheelStepM,
        handRestDownM: engine.desktopHandRestDownM,
        handRestNearM: engine.desktopHandRestNearM,
        keyTurnDegreesPerTick: step,
      }, directionNow);
      const tap = (code: string) => { d.key(code, true); d.key(code, false); };
      const beat = () => { walk.now = tick(walk.now, d.take(), walk.events, walk.of); };
      expect(directionNow()).toBe(0);
      expect(walk.along(route(), () => walk.at === turn.from)).toBeNull();
      expect(walk.at).toBe(turn.from);
      expect(gate()).toMatchObject({ disc: 'fitted', turnedDeg: 0, handsDeg: null });
      expect(directionNow()).toBe(0);

      // Take over with the page's visible rest, not with hand positions supplied by the test.
      tap('KeyR');
      beat();
      tap('KeyF');
      beat();
      expect(directionNow()).toBe(0);
      expect(d.key('KeyT', true)).toBe(false);
      tap('KeyG');
      beat();
      expect(directionNow()).toBe(1);
      expect(gate().turnedDeg).toBe(0);
      expect(d.discCue()).toBe('turn');
      expect(d.key('KeyT', true, true)).toBe(false);
      beat();
      expect(gate().turnedDeg).toBe(0);
      d.key('KeyT', false);
      if (direction < 0) {
        // Moving the right hand down starts the opposite turn. T should continue it.
        tap('KeyE');
        tap('KeyN');
        beat();
        expect(gate().turnedDeg).toBeLessThan(0);
      }
      expect(directionNow()).toBe(direction);
      const first = gate().turnedDeg;
      expect(d.key('KeyT', true)).toBe(true);
      for (let i = 0; i < 8; i++) beat();
      const partial = gate().turnedDeg;
      expect((partial - first) * direction).toBeGreaterThan(0);
      expect(Math.abs(partial)).toBeLessThan(home);
      d.key('KeyT', false);
      beat();
      expect(gate().turnedDeg).toBeCloseTo(partial, 9);
      expect(d.key('KeyT', true)).toBe(true);
      d.key('KeyQ', true);
      expect(d.discCue()).toBeNull();
      d.key('KeyQ', false);
      expect(d.key('KeyT', true, true)).toBe(false);
      beat();
      expect(gate().turnedDeg).toBeCloseTo(partial, 9);
      d.key('KeyT', false);
      expect(d.key('KeyT', true)).toBe(true);
      d.held = true;
      d.held = false;
      expect(d.key('KeyT', true, true)).toBe(false);
      beat();
      expect(gate().turnedDeg).toBeCloseTo(partial, 9);
      d.key('KeyT', false);

      // Open a hand and lose contact. A still-held key cannot resume on regrip.
      expect(d.key('KeyT', true)).toBe(true);
      tap('KeyG');
      beat();
      expect(directionNow()).toBe(0);
      expect(d.discCue()).toBeNull();
      expect(gate().disc).toBe('fitted');
      expect(gate().rolledTicks).toBe(0);
      tap('KeyG');
      beat();
      expect(d.key('KeyT', true, true)).toBe(false);
      beat();
      expect(gate().turnedDeg).toBeCloseTo(partial, 9);
      expect(directionNow()).toBe(direction);
      d.key('KeyT', false);
      // Follow the reset directions at the door itself. Let the world see the open hands
      // before resetting, so returning to level cannot undo any of the partial turn.
      tap('KeyF');
      tap('KeyG');
      beat();
      expect(directionNow()).toBe(0);
      expect(gate().turnedDeg).toBeCloseTo(partial, 9);
      tap('KeyR');
      beat();
      expect(gate().turnedDeg).toBeCloseTo(partial, 9);
      tap('KeyF');
      tap('KeyG');
      beat();
      expect(directionNow()).toBe(direction);
      expect(d.discCue()).toBe('turn');
      expect(gate().turnedDeg).toBeCloseTo(partial, 9);
      expect(d.key('KeyT', true)).toBe(true);
      const bound = Math.ceil(home / step) + 2;
      for (let i = 0; i < bound && gate().disc === 'fitted'; i++) beat();
      expect(gate()).toMatchObject({ disc: 'home', turnedDeg: direction * home, handsDeg: null });
      expect(directionNow()).toBe(0);
      expect(d.discCue()).toBeNull();
      beat();
      expect(gate().rolledTicks).toBe(1);
      expect(d.key('KeyT', true, true)).toBe(false);
      d.key('KeyT', false);
      const turns = walk.log.filter(l => l.input.verb === turn.verb && l.input.thing === turn.thing);
      expect(turns).toHaveLength(1);
      expect(turns[0].ok).toBe(true);
      expect(refusedIn(walk.events)).toEqual([]);
    });
  }

  it('recovers at the actual socket after one closed hand aimed too high to turn', () => {
    const walk = new Walk({ page: true, desk: true });
    const { turn } = discRows(walk.of), { config } = walk.of.sources;
    const e = config.engine as unknown as Record<string, number>, hz = config.clock.tickHz;
    const seam = walkSeam(walk.of, [], { roundSides: e.standInRoundSidesCount });
    const direction = () => seam.discTurn!(walk.now);
    const d = new DesktopDevice({
      eyeHeightM: config.walk.eyeHeightM, mouseDegreesPerPixel: e.desktopMouseDegreesPerPixel,
      pitchLimitDegrees: e.desktopPitchLimitDegrees, loweredHeadM: e.desktopLoweredHeadM,
      handSideM: e.desktopHandSideM, handDownM: e.desktopHandDownM, handNearM: e.desktopHandNearM,
      handFarM: e.desktopHandFarM, handWheelStepM: e.desktopHandWheelStepM,
      handRestDownM: e.desktopHandRestDownM, handRestNearM: e.desktopHandRestNearM,
      keyTurnDegreesPerTick: keyTurnPerTick(config.walk.turn.smoothDegreesPerSecond, hz),
    }, direction);
    const watch = new HintWatch();
    const tap = (key: string) => { d.key(key, true); d.key(key, false); };
    const beat = () => {
      walk.now = tick(walk.now, d.take(), walk.events, walk.of);
      return watch.shown(walk.now, walk.now.tick, hz, false, null, () => d.discCue());
    };
    expect(walk.along(route(), () => walk.at === turn.from)).toBeNull();
    expect(walk.at).toBe(turn.from);
    // Keep the view level. Raise just the main hand, using ordinary aim and wheel travel.
    d.key('KeyE', true);
    d.mouseMove(0, -e.desktopPitchLimitDegrees / e.desktopMouseDegreesPerPixel);
    const steps = Math.ceil((e.desktopHandFarM - e.desktopHandNearM) / e.desktopHandWheelStepM);
    for (let i = 0; i < steps; i++) d.wheel(-1);
    d.key('KeyE', false);
    tap('KeyF');
    tap('KeyG');
    expect(beat()).toBeNull();
    expect(walk.now.walker.grip).toMatchObject({ main: true, other: true });
    expect(direction()).toBe(0);
    expect(d.key('KeyT', true)).toBe(false);
    d.key('KeyT', false);
    for (let t = 1; t < hz * HINTS.afterSeconds; t++) expect(beat()).toBeNull();
    const missed = 'Open both hands and stand close. Face the disc, look level, tap R, F, G.';
    expect(beat()).toBe(missed);
    expect(walk.now.slots[GATE]).toMatchObject({ disc: 'fitted', handsDeg: null, turnedDeg: 0 });
    // Resetting while still crouched leaves both palms below the hole. Keep the
    // two grips closed on the miss and check that the turn is still refused.
    expect(d.key('KeyC', true)).toBe(true);
    tap('KeyR');
    expect(beat()).toBe(missed);
    expect(direction()).toBe(0);
    expect(d.key('KeyT', true)).toBe(false);
    d.key('KeyT', false);
    tap('KeyF');
    expect(beat()).toBe('Turn the disc with both hands.');
    tap('KeyG');
    expect(beat()).toBe('Turn the disc with both hands.');
    d.key('KeyC', false);
    beat();
    tap('KeyR');
    beat();
    tap('KeyF');
    expect(beat()).toBe('Turn the disc with both hands.');
    expect(direction()).toBe(0);
    tap('KeyG');
    expect(beat()).toBe('Hold T to turn. If stuck, release T and hold it again.');
    expect(direction()).toBe(1);
    expect(d.key('KeyT', true)).toBe(true);
    beat();
    d.key('KeyT', false);
    expect((walk.now.slots[GATE] as GateSlot).turnedDeg).toBeGreaterThan(0);
    expect(refusedIn(walk.events)).toEqual([]);
  });
});

describe('the right wall of the flooded room, with the desktop controls', () => {
  function besideRing(at: 'flooded.catch1' | 'flooded.open', both = false, yaw = 0) {
    const walk = new Walk({ page: true, desk: true });
    const { of, events } = walk, { config } = of.sources;
    const e = config.engine as unknown as Record<string, number>;
    const d = new DesktopDevice({
      eyeHeightM: config.walk.eyeHeightM, mouseDegreesPerPixel: e.desktopMouseDegreesPerPixel,
      pitchLimitDegrees: e.desktopPitchLimitDegrees, loweredHeadM: e.desktopLoweredHeadM,
      handSideM: e.desktopHandSideM, handDownM: e.desktopHandDownM, handNearM: e.desktopHandNearM,
      handFarM: e.desktopHandFarM, handWheelStepM: e.desktopHandWheelStepM,
      handRestDownM: e.desktopHandRestDownM, handRestNearM: e.desktopHandRestNearM,
      keyTurnDegreesPerTick: keyTurnPerTick(config.walk.turn.smoothDegreesPerSecond, config.clock.tickHz),
    });
    // Stow the blade through the table. After setup every tick comes from the device.
    const stowed = step(of.table, tableIn(at), { verb: 'stow', thing: 'machete' });
    expect(stowed.ok).toBe(true);
    walk.now = stateIn('flooded', stowed.walker, of);
    const beat = () => { walk.now = tick(walk.now, d.take(), events, of); };
    const face = (degrees: number) => d.mouseMove((walk.now.walker.rig.yawDeg - degrees) / e.desktopMouseDegreesPerPixel, 0);
    const tap = (key: string) => { expect(d.key(key, true)).toBe(true); d.key(key, false); };
    const path = pathOf('flooded');
    const [x, y, z] = path[5];
    // For simultaneous grips, stand a little farther from the wall so that
    // the inside palm misses the ring altogether, in either direction.
    const stride = config.walk.wadeSpeedMps * of.tickSeconds;
    d.key('KeyW', true);
    for (const p of [path[2], path[3], path[4], [both ? path[4][0] : x, y, z]]) {
      for (let i = 0; i < 8 * config.clock.tickHz && farFrom(walk.now, p) > stride; i++) {
        const [fx, , fz] = walk.now.walker.feet;
        face(headingOf(p[0] - fx, p[2] - fz));
        beat();
      }
      expect(farFrom(walk.now, p)).toBeLessThanOrEqual(stride);
    }
    d.key('KeyW', false);
    const room = () => walk.now.slots.flooded as FloodedSlot;
    const acts = () => walk.log.filter(l => l.tick === walk.now.tick && (l.by === 'hands' || l.input.verb === 'pull'))
      .map(l => [l.by, l.input.verb, l.input.thing, l.ok]);
    const ring = ringsOf(of.sources, of.table).find(r => r.thing === 'ring 2')!.part.part;
    face(yaw);
    tap('KeyR');
    d.key('KeyK', true);
    for (let i = 0; i < config.clock.tickHz; i++) beat();
    d.key('KeyK', false);
    expect(walk.now.walker.rig.yawDeg).toBeCloseTo(yaw, 8);
    expect(walk.at).toBe(at);
    expect(walk.tools).toMatchObject({ machete: 'rides', lantern: 'rides' });
    expect(walk.now.walker.grip).toEqual({ main: false, other: false });
    // Prove the ambiguity with the very distance the hands use to draw.
    for (const [h, id] of [['main', 'machete'], ['other', 'lantern']] as const) {
      const tool = of.table.tools.find(t => t.id === id)!;
      const pose = walk.hands.things[id].pose!;
      expect(gapToThing(of, tool, pose, walk.now.walker.hands[h].p)).toBeLessThan(handNumbers(of).reachM);
    }
    return { walk, d, room, beat, tap, acts, ring };
  }

  it('spends each accepted grip once, even on a wrong pull, then draws away from the ring', () => {
    const { walk, d, room, beat, tap, acts, ring } = besideRing('flooded.catch1');
    for (const next of ['flooded.catch2', 'flooded.foot']) {
      const row = allActs(walk.of.table).find(r => r.from === walk.at && r.verb === 'pull' && r.thing === 'ring 2')!;
      tap('KeyF');
      beat();
      expect(acts()).toEqual([['flooded', 'pull', 'ring 2', true]]);
      expect(walk.at).toBe(next);
      expect(room().pulls).toEqual({ main: ring });
      expect(room().pullSources).toEqual({ main: { from: row.id, tick: walk.now.tick } });
      expect(walk.now.walker.grip.main).toBe(true);
      expect(walk.hands.hands.main.holds).toBeNull();
      expect(walk.tools.machete).toBe('rides');
      beat();
      expect(acts()).toEqual([]);
      expect(room().pulls).toEqual({ main: ring });
      tap('KeyF');
      beat();
      expect(acts()).toEqual([]);
      expect(room().pulls).toBeUndefined();
      expect(room().returns).toEqual([{ hand: 'main', part: ring, from: row.id, tick: walk.now.tick }]);
      expect(walk.at).toBe(next);
      expect(walk.now.walker.flashTicks).toBe(0);
      beat();
      expect(room().returns).toBeUndefined();
    }
    const start = walk.now.walker.feet[2];
    d.key('KeyS', true);
    for (let i = 0; i < walk.of.sources.config.clock.tickHz; i++) beat();
    d.key('KeyS', false);
    expect(walk.now.walker.feet[2] - start).toBeGreaterThan(0.5);
    tap('KeyF');
    beat();
    expect(acts()).toEqual([['hands', 'hold', 'machete', true]]);
    expect(walk.hands.hands.main.holds).toBe('machete');
    expect(walk.tools.machete).toBe('hand');
    expect(room().pulls).toBeUndefined();
    expect(refusedIn(walk.events)).toEqual([]);
  });

  for (const [owner, free, tool, yaw] of [['main', 'other', 'lantern', 0], ['other', 'main', 'machete', 180]] as const) {
    it('leaves the ' + free + ' hand free to draw on the very tick of a pull', () => {
      const { walk, room, beat, tap, acts, ring } = besideRing('flooded.catch1', true, yaw);
      tap('KeyF');
      tap('KeyG');
      beat();
      expect(acts()).toEqual([['flooded', 'pull', 'ring 2', true], ['hands', 'hold', tool, true]]);
      expect(walk.at).toBe('flooded.catch2');
      expect(room().pulls).toEqual({ [owner]: ring });
      expect(walk.hands.hands[owner].holds).toBeNull();
      expect(walk.hands.hands[free].holds).toBe(tool);
      expect(walk.tools[tool]).toBe('hand');
      expect(refusedIn(walk.events)).toEqual([]);
    });
  }

  it('does not reserve a hand just for contact when the door is already open', () => {
    const { walk, room, beat, tap, acts } = besideRing('flooded.open');
    tap('KeyF');
    beat();
    expect(acts()).toEqual([['hands', 'hold', 'machete', true]]);
    expect(walk.at).toBe('flooded.open');
    expect(walk.hands.hands.main.holds).toBe('machete');
    expect(room().pulls).toBeUndefined();
    expect(refusedIn(walk.events)).toEqual([]);
  });
});

describe('the freed idol, with the desktop controls', () => {
  it('needs a fresh grip after a miss, even if an empty fist moves into reach', () => {
    const walk = new Walk({ page: true, desk: true });
    const { of, events } = walk, { config } = of.sources, hz = config.clock.tickHz;
    const e = config.engine as unknown as Record<string, number>;
    const d = new DesktopDevice({
      eyeHeightM: config.walk.eyeHeightM, mouseDegreesPerPixel: e.desktopMouseDegreesPerPixel,
      pitchLimitDegrees: e.desktopPitchLimitDegrees, loweredHeadM: e.desktopLoweredHeadM,
      handSideM: e.desktopHandSideM, handDownM: e.desktopHandDownM, handNearM: e.desktopHandNearM,
      handFarM: e.desktopHandFarM, handWheelStepM: e.desktopHandWheelStepM,
      handRestDownM: e.desktopHandRestDownM, handRestNearM: e.desktopHandRestNearM,
      keyTurnDegreesPerTick: keyTurnPerTick(config.walk.turn.smoothDegreesPerSecond, hz),
    });
    // Set up the completed cut and stow the tools through the table. From the
    // chamber entrance on, the same keys and mouse as the page drive every tick.
    let table = tableIn('heart.freed');
    for (const thing of ['machete', 'lantern']) {
      if (table.tools[thing] !== 'hand') continue;
      const stowed = step(of.table, table, { verb: 'stow', thing });
      expect(stowed.ok).toBe(true);
      table = stowed.walker;
    }
    walk.now = stateIn('heart', table, of);
    const frame = () => { walk.now = tick(walk.now, d.take(), events, of); };
    const face = (yaw: number) => d.mouseMove((walk.now.walker.rig.yawDeg - yaw) / e.desktopMouseDegreesPerPixel, 0);
    const tap = (key: string) => { expect(d.key(key, true)).toBe(true); d.key(key, false); };
    const path = pathOf('heart'), [x, y, z] = path[path.length - 1];
    const stride = config.walk.walkSpeedMps * of.tickSeconds;
    d.key('KeyW', true);
    for (const p of [...path.slice(1, -1), [x - e.desktopHandSideM, y, z]]) {
      for (let i = 0; i < 8 * hz && farFrom(walk.now, p) > stride; i++) {
        const [fx, , fz] = walk.now.walker.feet;
        face(headingOf(p[0] - fx, p[2] - fz));
        frame();
      }
      expect(farFrom(walk.now, p)).toBeLessThanOrEqual(stride);
    }
    d.key('KeyW', false);
    face(0);
    tap('KeyR');
    frame();
    expect(walk.at).toBe('heart.freed');
    expect(walk.tools).toMatchObject({ idol: 'found', machete: 'rides', lantern: 'rides', disc: 'done' });
    const tool = of.table.tools.find(t => t.id === 'idol')!;
    const gap = () => gapToThing(of, tool, walk.hands.things.idol.pose!, walk.hands.hands.main.pose.p);
    const takes = () => walk.log.filter(l => l.input.thing === 'idol');
    const water = () => (walk.now.slots.escape as { water: number }).water;
    expect(gap()).toBeGreaterThan(handNumbers(of).reachM);
    const watch = new HintWatch();
    const beat = () => {
      frame();
      return watch.shown(walk.now, walk.now.tick, hz, false, null, () => d.discCue());
    };
    const retry = 'F: open. Stand close, just left of the idol. Look level. Tap R then E. Tap M 12 times. F: grip.';
    const ordinary = 'Take the jade idol.';
    tap('KeyF');
    for (let i = 0; i < hz * HINTS.afterSeconds; i++) expect(beat()).toBeNull();
    expect(beat()).toBe(retry);
    expect(walk.hands.hands.main).toMatchObject({ closed: true, holds: null });
    const reach = (words: string) => {
      tap('KeyR');
      expect(beat()).toBe(words);
      tap('KeyE');
      expect(beat()).toBe(words);
      for (let i = 0; i < 12; i++) {
        tap('KeyM');
        expect(beat()).toBe(words);
      }
      expect(gap()).toBeLessThan(handNumbers(of).reachM);
      expect(walk.at).toBe('heart.freed');
      expect(walk.tools.idol).toBe('found');
      expect(takes()).toEqual([]);
      expect(water()).toBe(-1);
    };
    reach(retry);
    expect(walk.hands.hands.main).toMatchObject({ closed: true, holds: null });
    tap('KeyF');
    expect(beat()).toBe(ordinary);
    reach(ordinary);
    tap('KeyF');
    expect(beat()).toBeNull();
    expect(takes()).toMatchObject([{ by: 'hands', input: { verb: 'take', thing: 'idol' }, ok: true }]);
    expect(walk.at).toBe('escape.altar');
    expect(walk.tools.idol).toBe('hand');
    expect(walk.hands.hands.main).toMatchObject({ closed: true, holds: 'idol' });
    expect(beat()).toBeNull();
    expect(water()).toBeGreaterThanOrEqual(0);
    expect(takes()).toHaveLength(1);
    expect(refusedIn(events)).toEqual([]);
  });
});
