// Regression cases for the two cut rows, not a real traversal. The test world supplies
// a table and the hands' plain floor. No room physics or picture is asserted here.
import { describe, expect, it } from 'vitest';
import type { Vec3 } from '../walk/contract.ts';
import { yawOf } from '../walk/geometry.ts';
import { stepState } from '../walk/state.ts';
import { messagesShowing, step, withinReach, wordsWait } from '../walk/step.ts';
import type { Input, Walker, WalkTable } from '../walk/types.ts';
import { wordsMade } from './messages.ts';
import { shutSolid, wordsOf } from './messages.ts';
import { buildOf } from './numbers.ts';
import { fadeTicksOf, letterHeightOf } from './numbers.ts';
import { gapToThing, gripPoint } from './places.ts';
import { systems } from './systems.ts';
import { ticksUntil, Walk } from './testing.ts';
import { handInputs, inRig } from './testing.ts';

const walk = { verb: 'walk' };
const back = { verb: 'walk back' };
const drop = { verb: 'set down', thing: 'disc' };
const pick = { verb: 'pick up', thing: 'disc' };
const blade = { verb: 'hold', thing: 'machete' };
const stow = { verb: 'stow', thing: 'machete' };
const cut = { verb: 'cut', thing: 'vines' };
const line = 'disc.dropped';
const wait = (seconds: number): Input => ({ verb: 'wait', seconds });

// No fabricated table state: use the normal outline to the flight, then legal acts.
function route(curtain: 'causeway' | 'gate') {
  const hands = new Walk({ preset: 'causeway' });
  const table = hands.world.table;
  let now = hands.table;
  expect(now.at).toBe('causeway.flight');
  expect(now.tools.disc).toBe('hand');
  const changes: string[] = [];
  function doActs(...acts: Input[]): Walker {
    for (const act of acts) {
      const result = step(table, now, act);
      if (!result.ok) throw new Error(now.at + ': ' + act.verb + ': ' + result.why);
      for (const e of result.events) if (e.kind === 'message' && e.id === line) changes.push(e.change);
      now = result.walker;
    }
    return now;
  }
  if (curtain === 'gate') doActs(walk, drop, blade, cut, stow, pick);
  expect(now.at).toBe(curtain === 'causeway' ? 'causeway.flight' : 'causeway.open');
  expect(changes).toEqual([]);
  return { table, doActs, changes, hands };
}

function reminder(table: WalkTable, w: Walker, local: boolean, paused: boolean, due: boolean) {
  expect(w.tools.disc).toBe('down');
  expect(withinReach(table, w, 'disc')).toBe(local);
  expect(wordsWait(table, w, 'disc')).toBe(paused);
  expect(messagesShowing(table, w).includes(line)).toBe(due);
}

for (const curtain of ['causeway', 'gate'] as const) {
  describe('Disc reminders at the ' + curtain + ' vines', () => {
    for (const first of ['draw then approach', 'approach then draw'] as const) {
      it('keeps a distant, due reminder through the cut: ' + first, () => {
        const { table, doActs, changes } = route(curtain);
        const due = table.numbers.dropSeconds;
        const left = doActs(drop, wait(due)).at;
        const there = first === 'draw then approach' ? doActs(blade, walk) : doActs(walk, blade);
        expect(there.at).toBe(curtain + '.vines');
        reminder(table, there, false, false, true);
        expect(there.lies.disc).toBe(left);
        expect(there.seconds.disc).toBe(due);
        const cleared = doActs(cut, stow);
        expect(cleared.at).toBe(curtain === 'causeway' ? 'causeway.open' : 'gate.socket');
        reminder(table, cleared, false, false, true);
        expect(cleared.seconds.disc).toBe(due);
        expect(cleared.lies.disc).toBe(left);
        // Both hands free: the words must not make a distant pickup possible.
        const miss = step(table, cleared, pick);
        expect(miss.ok).toBe(false);
        expect(miss.walker).toEqual(cleared);
        expect(miss.events).toEqual([]);
        if (curtain === 'causeway') {
          const next = doActs(walk, blade);
          expect(next.at).toBe('gate.vines');
          reminder(table, next, false, false, true);
          reminder(table, doActs(cut, stow, back), false, false, true);
        }
        const returned = doActs(back);
        expect(returned.at).toBe(curtain === 'causeway' ? 'gate.backFlight' : 'gate.backCauseway');
        reminder(table, returned, true, false, true);
        expect(changes).toEqual(['shows']);
        const lifted = doActs(pick);
        expect(lifted.tools.disc).toBe('hand');
        expect(lifted.lies.disc).toBeUndefined();
        expect(lifted.seconds.disc).toBe(0);
        expect(changes).toEqual(['shows', 'clears']);
        if (curtain === 'causeway') doActs(walk);
        const opened = doActs(walk, { verb: 'fit', thing: 'disc' }, { verb: 'turn', thing: 'disc' });
        expect(opened.at).toBe('gate.open');
        expect(opened.tools.disc).toBe('done');
        expect(changes).toEqual(['shows', 'clears']);
      });
    }

    it('lets distant time run while the blade is out, including the due edge', () => {
      const { table, doActs, changes } = route(curtain);
      const half = table.numbers.dropSeconds / 2;
      const w = doActs(drop, blade, walk, wait(half));
      reminder(table, w, false, false, false);
      expect(w.seconds.disc).toBe(half);
      expect(changes).toEqual([]);
      reminder(table, doActs(wait(half)), false, false, true);
      expect(changes).toEqual(['shows']);
      reminder(table, doActs(cut), false, false, true);
      expect(changes).toEqual(['shows']);
    });

    it('does not reset a partial distant count on a successful cut', () => {
      const { table, doActs, changes } = route(curtain);
      const half = table.numbers.dropSeconds / 2;
      const after = doActs(drop, wait(half), blade, walk, cut);
      reminder(table, after, false, false, false);
      expect(after.seconds.disc).toBe(half);
      expect(changes).toEqual([]);
      reminder(table, doActs(wait(half)), false, false, true);
      expect(changes).toEqual(['shows']);
    });

    it('leaves the local pause in place and starts a full count at the cut', () => {
      const { table, doActs, changes } = route(curtain);
      const due = table.numbers.dropSeconds;
      const local = doActs(walk, drop, wait(due / 2));
      reminder(table, local, true, false, false);
      const waiting = doActs(blade, wait(due * 2));
      reminder(table, waiting, true, true, false);
      expect(waiting.seconds.disc).toBe(due / 2);
      const cleared = doActs(cut);
      reminder(table, cleared, true, false, false);
      expect(cleared.seconds.disc).toBe(0);
      expect(cleared.lies.disc).toBe(local.at);
      reminder(table, doActs(wait(due / 2)), true, false, false);
      reminder(table, doActs(wait(due / 2)), true, false, true);
      expect(changes).toEqual(['shows']);
      expect(doActs(stow, pick).tools.disc).toBe('hand');
      expect(changes).toEqual(['shows', 'clears']);
    });

    it('preserves the local draw and stow behavior without a cut', () => {
      const { table, doActs, changes } = route(curtain);
      const due = table.numbers.dropSeconds;
      reminder(table, doActs(walk, drop, wait(due)), true, false, true);
      const denied = step(table, doActs(), cut);
      expect(denied.ok).toBe(false);
      expect(denied.walker).toEqual(doActs());
      reminder(table, doActs(blade, wait(due)), true, true, false);
      reminder(table, doActs(stow), true, false, true);
      expect(changes).toEqual(['shows', 'clears', 'shows']);
    });

    it('does not change an unreachable disc countdown while cutting', () => {
      const { table, doActs, changes } = route(curtain);
      const half = table.numbers.returnSeconds / 2;
      const gone = doActs(walk, { verb: 'lose', thing: 'disc' }, wait(half), blade, cut);
      expect(gone.tools.disc).toBe('lost');
      expect(gone.seconds.disc).toBe(half);
      expect(gone.lies.disc).toBeUndefined();
      expect(messagesShowing(table, gone)).not.toContain(line);
      const backDown = doActs(wait(half));
      reminder(table, backDown, true, false, false);
      expect(backDown.lies.disc).toBe(backDown.at);
      expect(backDown.seconds.disc).toBe(0);
      expect(changes).toEqual([]);
    });

    it('keeps the tool reminder independent of the nearby disc', () => {
      const { table, doActs, changes } = route(curtain);
      const due = table.numbers.dropSeconds;
      const local = doActs(walk, drop, { verb: 'hold', thing: 'lantern' }, { verb: 'set down', thing: 'lantern' }, blade, wait(due));
      reminder(table, local, true, true, false);
      expect(messagesShowing(table, local)).toEqual(['lantern.dropped']);
      expect(messagesShowing(table, doActs(cut))).toEqual(['lantern.dropped']);
      expect(changes).toEqual([]);
    });

    it('keeps the one distant line through approach and cut, without counting a second settle twice', () => {
      const { table, doActs, hands } = route(curtain);
      const { world } = hands;
      const { dropSeconds, dropFarM, readDistanceM } = table.numbers;
      const n = buildOf(world);
      const count = Math.max(1, Math.round(n.wordsFarSeconds / world.tickSeconds));
      expect(count).toBeGreaterThan(3);
      // Supply an exact synthetic line of sight separately from the table drop place.
      // No other messages are due. Vertical separation must not trigger the far line.
      const y = hands.state.walker.head.p[1];
      const eyes: Vec3 = [0, y, 0];
      const exact = doActs(drop, wait(dropSeconds), blade);
      const at = (x: number) => ({ ...hands.hands.things, disc: {
        ...hands.hands.things.disc, place: 'down' as const,
        pose: { p: [x, y - 2, 0] as Vec3, q: [0, 0, 0, 1] as [number, number, number, number] },
      } });
      const border = wordsMade(world, exact, at(dropFarM), eyes, [], {});
      expect(border.far.disc).toBeUndefined();
      expect(border.messages.find(m => m.id === line)?.showing).toBe(true);
      const distant = at(dropFarM + 0.001);
      let state = wordsMade(world, exact, distant, eyes, border.messages, border.far);
      const first = state.far.disc;
      expect(first.state).toBe('showing');
      expect(first.ticksLeft).toBe(count);
      expect(first.at[0]).toBeCloseTo(readDistanceM, 8);
      expect(first.at[1]).toBeCloseTo(y + n.wordsFarAboveEyesM, 8);
      expect(first.at[2]).toBeCloseTo(0, 8);
      let left = count;
      for (const act of [walk, cut]) {
        const w = doActs(act);
        state = wordsMade(world, w, distant, eyes, state.messages, state.far);
        const again = wordsMade(world, w, distant, eyes, state.messages, state.far, true);
        expect(again.far).toEqual(state.far);
        expect(again.far.disc).toEqual({ ...first, ticksLeft: --left });
        const above = again.messages.find(m => m.id === line);
        const far = again.messages.find(m => m.id === line + '.far');
        expect(above?.showing).toBe(true);
        expect(far?.showing).toBe(true);
        expect(far?.text).toBe('Pick up the stone disc.');
        expect(far?.text).toBe(above?.text);
        expect(far?.goesInTicks).toBe(left);
        state = again;
      }
      // Bring the countdown to its last tick, and step through the transition.
      // Time in this test is the world's ticks, not a time advanced by a browser.
      for (; left > 1; left--) state = wordsMade(world, doActs(), distant, eyes, state.messages, state.far);
      expect(state.far.disc.ticksLeft).toBe(1);
      state = wordsMade(world, doActs(), distant, eyes, state.messages, state.far);
      expect(state.far.disc.state).toBe('shown');
      expect(state.messages.find(m => m.id === line + '.far')?.showing).toBe(false);
      for (const distance of [dropFarM / 2, dropFarM * 2]) {
        state = wordsMade(world, doActs(), at(distance), eyes, state.messages, state.far);
        expect(state.far.disc.state).toBe('shown');
        expect(state.messages.find(m => m.id === line)?.showing).toBe(true);
      }
      const lost = doActs({ verb: 'lose', thing: 'disc' });
      const missing = { ...distant, disc: { ...distant.disc, place: 'lost' as const, pose: null } };
      const clear = wordsMade(world, lost, missing, eyes, state.messages, state.far);
      expect(clear.far.disc).toBeUndefined();
      expect(clear.messages.filter(m => m.thing === 'disc' && (m.showing || m.goesInTicks !== null))).toEqual([]);
    });
  });
}

it('uses the first eligible fixed tick after a local cut, not the release tick', () => {
  const h = new Walk({ preset: 'causeway' });
  const due = ticksUntil(h.world, h.world.table.numbers.dropSeconds);
  h.scene(walk, drop, blade).wait(due);
  expect(h.table.seconds.disc).toBe(0);
  expect(h.table.at).toBe('causeway.vines');
  h.scene(cut);
  expect(h.told.said.map(a => a.ok)).toEqual([true, true, true, true]);
  expect(h.table.seconds.disc).toBe(h.world.tickSeconds);
  h.wait(due - 2);
  expect(h.hands.messages.find(m => m.id === line)?.showing).toBe(false);
  h.tick();
  expect(h.hands.messages.find(m => m.id === line)?.showing).toBe(true);
  expect(h.hands.messages.find(m => m.id === line)?.shownTicks).toBe(0);
});

describe('Setting the lantern down over an already fallen log', () => {
  type Mode = 'down' | 'unmarked' | 'absent' | 'raised' | 'wet' | 'blocked' | 'near first' | 'far first';
  // Use the real hands on the test path. At rest the other palm is just past
  // the log's front face, but high enough that a point test there misses it.
  function prepare(mode: Mode = 'down') {
    const obstacle: import('../walk/contract.ts').System<Vec3> = {
      name: 'test fallen wood',
      make: ({ walker }) => [...walker.feet],
      step: slot => slot,
      moving([x, y, z]) {
        const pair = mode === 'near first' || mode === 'far first';
        function wood(id: string, front: number, length: number) {
          return { id, solid: true, touch: false, ...(mode === 'unmarked' ? {} : { fallenLog: true as const }),
            shape: { kind: 'box' as const, centre: [x - 0.22, y + (mode === 'raised' ? 1 : 0.375), z - front - length / 2] as Vec3,
              size: [0.75, 0.75, length] as Vec3, turnYDeg: 0 } };
        }
        const far = wood('far', pair ? 0.40 : 0.30, 1.6);
        const near = wood('near', 0.27, 0.06);
        const shapes: import('../walk/contract.ts').MovingShape[] = pair
          ? (mode === 'near first' ? [near, far] : [far, near]) : mode === 'absent' ? [] : [far];
        const edge: import('../walk/contract.ts').BoxShape = {
          kind: 'box', centre: [x - 0.11, y + 0.12, z - 0.22], size: [0.02, 0.24, 0.02], turnYDeg: 0,
        };
        if (mode === 'blocked') shapes.push({ id: 'post', shape: edge, solid: true, touch: false });
        return { shapes, floors: [], waters: mode === 'wet' ? [{ id: 'puddle', shape: edge }] : [] };
      },
    };
    const h = new Walk({ hands: [obstacle, ...systems] }).to('landing.dock');
    const [x, y, z] = h.state.walker.feet;
    const at: Vec3 = [x - 0.22, y + 1.50, z - 0.45];
    h.scene({ verb: 'take', thing: 'lantern' });
    expect(h.told.said.every(r => r.ok)).toBe(true);
    expect(h.hands.hands.other.holds).toBe('lantern');
    h.tick({ other: { at, closed: true } }).tick();
    expect(h.hands.things.lantern).toMatchObject({ place: 'hand', loose: false });
    const mark = h.events.length;
    function open(p = at, yaw = 0) {
      const input = handInputs(h.world, h.state, { other: { at: p, closed: false } });
      input.hands.other = inRig(h.state, p, yaw);
      const result = stepState(h.world, h.state, input);
      h.state = result.state;
      h.events.push(...result.events);
      expect(h.state.walker.feet).toEqual([x, y, z]);
      expect(h.hands.hands.other.holds).toBeNull();
      expect(h.state.walker.hands.other.p[2]).toBeCloseTo(p[2], 9);
      return h.hands.things.lantern.pose!;
    }
    const events = () => h.events.slice(mark).flatMap(e => e.kind === 'table' ? [e.event] : []).filter(e =>
      (e.kind === 'tool' && e.tool === 'lantern') || (e.kind === 'message' && e.id === 'lantern.dropped'));
    return { h, x, y, z, at, open, events };
  }

  it('rests clear, stays put, reminds on time and comes up once on a fresh low grip', () => {
    const { h, x, y, z, at, open, events } = prepare();
    const pose = open();
    const placed = { kind: 'tool', tool: 'lantern', place: 'down', how: 'set down' };
    expect(events()).toEqual([placed]);
    expect(h.table.lies.lantern).toBe(h.table.at);
    expect(h.table.seconds.lantern).toBe(0);
    expect(h.hands.things.lantern).toMatchObject({ place: 'down', lastHand: 'other', loose: false });
    const [width, height, depth] = buildOf(h.world).lanternBodyM;
    expect(pose.p[0]).toBeCloseTo(x - 0.22 * (0.30 - depth / 2) / 0.45, 5);
    expect(pose.p[1]).toBeCloseTo(y + height / 2, 9);
    expect(pose.p[2] - depth / 2).toBeGreaterThan(z - 0.30);
    expect(pose.p[2] - depth / 2).toBeCloseTo(z - 0.30, 5);
    expect(Math.abs(pose.p[0] - at[0]) + width / 2).toBeLessThan(0.375);
    const resting = [...pose.p];
    const showing = () => h.hands.messages.find(m => m.id === 'lantern.dropped')?.showing;
    expect(showing()).toBe(false);
    const due = ticksUntil(h.world, h.world.table.numbers.dropSeconds);
    h.wait(due - 1);
    expect(showing()).toBe(false);
    h.tick();
    expect(showing()).toBe(true);
    expect(h.hands.things.lantern.pose!.p).toEqual(resting);
    const palm: Vec3 = [at[0], y + 0.15, at[2]];
    const tool = h.world.table.tools.find(t => t.id === 'lantern')!;
    expect(gapToThing(h.world, tool, pose, palm)).toBeLessThan(buildOf(h.world).reachM);
    h.tick({ other: { at: palm, closed: true } }).tick();
    expect(events()).toEqual([placed, { kind: 'message', id: 'lantern.dropped', change: 'shows' },
      { kind: 'tool', tool: 'lantern', place: 'hand', how: 'picked up' },
      { kind: 'message', id: 'lantern.dropped', change: 'clears' }]);
    expect(h.table.lies.lantern).toBeUndefined();
    expect(h.table.seconds.lantern).toBe(0);
    expect(showing()).toBe(false);
    expect(h.hands.hands.other.holds).toBe('lantern');
    expect(h.hands.hands.main.holds).toBeNull();
  });

  it('keeps the full turned footprint clear when just a corner extends across the face', () => {
    const { x, y, z, open } = prepare();
    const pose = open([x - 0.22, y + 1.5, z - 0.20], 45);
    expect(yawOf(pose.q)).toBeCloseTo(45, 9);
    expect(pose.p[2] - Math.SQRT2 * 0.08).toBeGreaterThan(z - 0.30);
    expect(pose.p[2] - Math.SQRT2 * 0.08).toBeCloseTo(z - 0.30, 5);
  });

  it('leaves a clear turned corner alone even inside the enlarged axis-aligned bounds', () => {
    const { x, y, z, open } = prepare();
    const at: Vec3 = [x + 0.24, y + 1.5, z - 0.22];
    const pose = open(at, 45);
    expect(pose.p[0]).toBeCloseTo(at[0], 9);
    expect(pose.p[2]).toBeCloseTo(at[2], 9);
    expect(yawOf(pose.q)).toBeCloseTo(45, 9);
  });

  for (const mode of ['near first', 'far first'] as const) {
    it('stays this side of the first obstruction: ' + mode, () => {
      const { z, open } = prepare(mode);
      const p = open().p;
      expect(p[2] - 0.08).toBeGreaterThan(z - 0.27);
      expect(p[2] - 0.08).toBeCloseTo(z - 0.27, 5);
    });
  }

  for (const mode of ['absent', 'unmarked', 'raised', 'wet', 'blocked'] as const) {
    it('does not invent a new place: ' + mode, () => {
      const { h, at, open } = prepare(mode);
      const pose = open();
      expect(h.table.tools.lantern).toBe('down');
      expect(pose.p[0]).toBeCloseTo(at[0], 9);
      expect(pose.p[2]).toBeCloseTo(at[2], 9);
    });
  }

  it('still puts the light away at the belt', () => {
    const { h, open, events } = prepare();
    open(h.hands.rides.lantern);
    expect(events()).toEqual([{ kind: 'tool', tool: 'lantern', place: 'rides', how: 'stowed' }]);
    expect(h.table.tools.lantern).toBe('rides');
    expect(h.table.lies.lantern).toBeUndefined();
  });
});

describe('Simultaneous grips at a floor join', () => {
  type Tool = 'machete' | 'lantern';
  // Only the table crosses the join. The test path under the stationary walker
  // is dry and level. The narrow post clears the body and obstructs just one palm.
  function setup(id: Tool, mode: 'join' | 'local' | 'claimed' | 'nearer' | 'water' = 'join') {
    const post: import('../walk/contract.ts').System<Vec3> = {
      name: 'test post',
      make: ({ walker }) => [...walker.feet],
      step(slot, tick) {
        if (mode === 'claimed' && tick.gripped.main && tick.gripped.other) tick.claimedGrip!.other = true;
        return slot;
      },
      moving([x, y, z]) {
        return {
          shapes: [{ id: 'post', solid: true, touch: false,
            shape: { kind: 'box', centre: [x + 0.27, y + 0.5, z], size: [0.02, 1, 0.08], turnYDeg: 0 } }],
          waters: mode === 'water' ? [{ id: 'channel',
            shape: { kind: 'box', centre: [x + 0.025, y, z], size: [0.01, 0.2, 0.08], turnYDeg: 0 } }] : [],
          floors: [],
        };
      },
    };
    // Use the installed hands themselves: a wrapper is not a certified floor grip.
    const h = new Walk({ hands: [post, ...systems] }).to('landing.dock');
    const feet = h.state.walker.feet;
    const [x, y, z] = feet;
    function leave(thing: Tool, dx: number) {
      const owner = thing === 'machete' ? 'main' : 'other';
      const at: Vec3 = [x + dx, y + 0.12, z];
      h.scene({ verb: 'take', thing });
      expect(h.hands.hands[owner].holds).toBe(thing);
      h.tick({ [owner]: { at, closed: true } }).tick({ [owner]: { at, closed: false } });
      expect(h.table.tools[thing]).toBe('down');
      expect(h.table.lies[thing]).toBe('landing.dock');
      const tool = h.world.table.tools.find(t => t.id === thing)!;
      const pose = h.hands.things[thing].pose!;
      expect(pose.p[0]).toBeCloseTo(at[0], 9);
      expect(pose.p[2]).toBeCloseTo(z, 9);
      return gripPoint(h.world, tool, pose);
    }
    const clear = leave(id, 0.05);
    const peer = mode === 'nearer' ? leave('lantern', -0.05) : clear;
    const blocked: Vec3 = [x + 0.35, clear[1], z];
    if (mode !== 'local') h.scene(walk);
    h.wait(ticksUntil(h.world, h.world.table.numbers.dropSeconds) + 1);
    expect(h.told.said.every(r => r.ok)).toBe(true);
    expect(h.table.at).toBe(mode === 'local' ? 'landing.dock' : 'landing.run');
    expect(h.state.walker.feet).toEqual(feet);
    expect(h.state.walker.waterYM).toBeNull();
    expect(h.hands.messages.find(m => m.id === id + '.dropped')?.showing).toBe(true);
    expect(step(h.world.table, h.table, { verb: 'pick up', thing: id }).ok).toBe(mode === 'local');
    const tool = h.world.table.tools.find(t => t.id === id)!;
    for (const palm of [blocked, peer]) {
      expect(gapToThing(h.world, tool, h.hands.things[id].pose!, palm)).toBeLessThanOrEqual(buildOf(h.world).reachM);
    }
    const mark = h.events.length;
    const close = (main: Vec3, other: Vec3) => h.tick({ main: { at: main, closed: true }, other: { at: other, closed: true } });
    function check(thing: Tool, held: 'main' | 'other' | null, since = mark) {
      const events = h.events.slice(since);
      const dropped = thing + '.dropped';
      const refused = events.filter(e => e.kind === 'refused' && e.what === 'pick up ' + thing);
      const changes = events.flatMap(e => e.kind === 'table' ? [e.event] : []).filter(e =>
        (e.kind === 'tool' && e.tool === thing) || (e.kind === 'message' && e.id === dropped));
      expect(refused).toEqual(held ? [] : [expect.objectContaining({ system: 'hands', why: expect.stringContaining('landing.dock') })]);
      expect(changes).toEqual(held ? [
        { kind: 'tool', tool: thing, place: 'hand', how: 'picked up' },
        { kind: 'message', id: dropped, change: 'clears' },
      ] : []);
      expect(h.table.tools[thing]).toBe(held ? 'hand' : 'down');
      expect(h.table.seconds[thing]).toBe(held ? 0 : h.world.table.numbers.dropSeconds);
      expect(h.table.lies[thing]).toBe(held ? undefined : 'landing.dock');
      expect(h.hands.messages.find(m => m.id === dropped)?.showing).toBe(!held);
      expect(h.hands.hands.main.holds === thing).toBe(held === 'main');
      expect(h.hands.hands.other.holds === thing).toBe(held === 'other');
      if (held) expect(h.hands.things[thing]).toMatchObject({ place: 'hand', lastHand: held, loose: false });
    }
    return { h, clear, blocked, peer, close, check };
  }

  for (const id of ['machete', 'lantern'] as const) {
    it('lifts the ' + id + ' once with the unobstructed second palm and clears its words', () => {
      const { clear, blocked, close, check } = setup(id);
      close(blocked, clear).tick();
      check(id, 'other');
    });
  }

  it('keeps first choice when both paths are clear, even if the other palm is closer', () => {
    const { clear, close, check } = setup('lantern');
    close([clear[0] + 0.1, clear[1], clear[2]], clear);
    check('lantern', 'main');
  });

  it('keeps first choice when only the second palm is obstructed', () => {
    const { clear, blocked, close, check } = setup('machete');
    close(clear, blocked);
    check('machete', 'main');
  });

  it('reports two blocked palms once, waits for a new edge and then accepts the other palm', () => {
    const { h, clear, blocked, close, check } = setup('machete');
    close(blocked, [blocked[0] - 0.02, blocked[1], blocked[2]]);
    h.tick({ other: { at: clear } });
    check('machete', null);
    h.tick({ other: { closed: false } });
    const mark = h.events.length;
    h.tick({ other: { closed: true } });
    check('machete', 'other', mark);
  });

  for (const mode of ['claimed', 'water'] as const) {
    it('does not borrow an ineligible second palm: ' + mode, () => {
      const { clear, blocked, close, check } = setup('lantern', mode);
      close(blocked, clear).tick();
      check('lantern', null);
    });
  }

  it('preserves ordinary pickup in the drop place', () => {
    const { clear, blocked, close, check } = setup('lantern', 'local');
    close(blocked, clear);
    check('lantern', 'main');
  });

  it('lets the other palm choose a nearer lantern without losing the original refusal', () => {
    const { blocked, peer, close, check } = setup('machete', 'nearer');
    close(blocked, peer).tick();
    check('machete', null);
    check('lantern', 'other');
  });
});

describe('Dropped things in one direction', () => {
  // Legal drops at the flight. Only the sight lines are synthetic, as in the single-disc case.
  function drops() {
    const { table, doActs, hands } = route('causeway');
    const { world } = hands;
    const { dropSeconds, dropFarM: edge, readDistanceM: read } = table.numbers;
    const down = doActs(drop, blade, { verb: 'set down', thing: 'machete' },
      { verb: 'hold', thing: 'lantern' }, { verb: 'set down', thing: 'lantern' }, wait(dropSeconds));
    const ids = ['machete', 'lantern', 'disc'];
    for (const id of ids) {
      expect(withinReach(table, down, id)).toBe(true);
      expect(messagesShowing(table, down)).toContain(id + '.dropped');
    }
    const y = hands.state.walker.head.p[1], n = buildOf(world);
    function settle(xs: Record<string, number>, last?: ReturnType<typeof wordsMade>, same = false, eyeX = 0) {
      const walker = doActs();
      const things = { ...hands.hands.things };
      for (const id of ids) {
        const place = walker.tools[id];
        const p: Vec3 = [xs[id] ?? edge / 2, y - 2, 0];
        things[id] = { ...things[id], place, pose: place === 'down' ? { p, q: [0, 0, 0, 1] }
          : place === 'lost' ? null : things[id].pose };
      }
      return wordsMade(world, walker, things, [eyeX, y, 0], last?.messages ?? [], last?.far ?? {}, same);
    }
    return { settle, doActs, ids, edge, read, y, beyond: edge + read, base: y + n.wordsFarAboveEyesM,
      gap: letterHeightOf(world) + n.wordsLineGapM, fade: fadeTicksOf(world),
      count: Math.max(1, Math.round(n.wordsFarSeconds / world.tickSeconds)) };
  }

  for (const [first, next] of [['disc', 'machete'], ['machete', 'disc']]) {
    it('keeps the anchor and remaining ticks when the first line is for the ' + first, () => {
      const { settle, edge, beyond, read, y, gap, count, fade } = drops();
      const xs = { [first]: beyond, [next]: edge };
      const one = settle(xs);
      expect(Object.keys(one.far)).toEqual([first]);
      const anchor = [...one.far[first].at];
      let standing = one;
      for (let i = 0; i < fade.comes; i++) standing = settle(xs, standing);
      const both = settle(xs, standing, false, -0.001);
      expect(both.far[first]).toEqual({ state: 'showing', at: anchor, ticksLeft: count - fade.comes - 1 });
      expect(both.far[next].ticksLeft).toBe(count);
      expect(both.far[next].at[0]).toBeCloseTo(read - 0.001, 9);
      // The old anchor stayed put, so from the new eye it is 1 mm farther away.
      const projected = (anchor[1] - y) * read / (anchor[0] + 0.001);
      const distance = both.far[next].at[1] - y - projected;
      expect(distance).toBeGreaterThanOrEqual(gap - 1e-9);
      expect(distance).toBeLessThan(gap + 0.001);
      expect(both.messages.find(m => m.id === next + '.dropped.far')).toMatchObject({
        at: both.far[next].at, showing: true, shownTicks: 0, goesInTicks: count,
      });
      expect(settle(xs, both, true, -0.001)).toEqual(both);
      expect(standing.far[first]).toEqual({ state: 'showing', at: anchor, ticksLeft: count - fade.comes });
      expect(one.far[first]).toEqual({ state: 'showing', at: anchor, ticksLeft: count });
    });
  }

  for (const prior of ['none', 'disc']) {
    it('allocates each new line just once with this line already present: ' + prior, () => {
      const { settle, ids, beyond, base, read, count, gap } = drops();
      const xs = { machete: beyond, lantern: beyond + 1, disc: beyond + 2 };
      const before = prior === 'disc' ? settle({ disc: xs.disc }) : undefined;
      const three = settle(xs, before, true);
      const rows = Object.values(three.far).map(f => f.at[1]).sort((a, b) => a - b);
      expect(rows).toHaveLength(3);
      rows.forEach((v, i) => expect(v).toBeCloseTo(base + i * gap, 9));
      for (const id of ids) {
        const line = three.far[id];
        expect([line.at[0], line.at[2], line.ticksLeft]).toEqual([read, 0, count]);
        expect(three.messages.find(m => m.id === id + '.dropped')?.showing).toBe(true);
        expect(three.messages.find(m => m.id === id + '.dropped.far')?.at).toEqual(line.at);
      }
      if (before) expect(three.far.disc).toEqual(before.far.disc);
      expect(settle(xs, three, true)).toEqual(three);
    });
  }

  it('allows for different depths without lifting a line on the opposite side', () => {
    const { settle, beyond, read, gap, y, base } = drops();
    const first = settle({ disc: beyond });
    const advance = read / 6;
    const both = settle({ disc: beyond, machete: beyond + 1 }, first, false, advance);
    const seen = (both.far.machete.at[1] - y) * (read - advance) / read;
    expect(seen - (base - y)).toBeCloseTo(gap, 9);
    const opposite = settle({ disc: beyond, machete: -beyond }, first);
    expect(opposite.far.machete.at).toEqual([-read, base, 0]);
    const beside = settle({ disc: beyond, machete: beyond + read }, first, false, read);
    expect(beside.far.machete.at).toEqual([2 * read, base, 0]);
    const almost = settle({ disc: beyond, machete: beyond + read }, first, false, read - 1e-6);
    expect(almost.far.machete.at[1]).toBe(base);
  });

  it('does not put a third line through a survivor when the bottom row goes', () => {
    const { settle, doActs, beyond, gap } = drops();
    const pair = settle({ machete: beyond, lantern: beyond + 1 });
    doActs({ verb: 'lose', thing: 'machete' });
    const next = settle({ lantern: beyond + 1, disc: beyond + 2 }, pair);
    expect(next.far.machete).toBeUndefined();
    expect(next.far.lantern.at).toEqual(pair.far.lantern.at);
    expect(Math.abs(next.far.disc.at[1] - next.far.lantern.at[1])).toBeGreaterThanOrEqual(gap - 1e-9);
  });

  it('frees a fading row on the very tick it disappears', () => {
    const { settle, doActs, beyond, base, gap, fade } = drops();
    const one = { disc: beyond };
    let last = settle(one);
    for (let i = 0; i < fade.comes; i++) last = settle(one, last);
    doActs(pick);
    for (let i = 0; i < fade.goes - 2; i++) last = settle(one, last);
    const xs = { ...one, machete: beyond + 1 };
    const finalTick = settle(xs, last);
    expect(finalTick.messages.find(m => m.id === 'disc.dropped.far')?.goesInTicks).toBe(1);
    expect(finalTick.far.machete.at[1]).toBeCloseTo(base + gap, 9);
    const cleared = settle(xs, settle(one, last));
    expect(cleared.messages.find(m => m.id === 'disc.dropped.far')?.at).toBeNull();
    expect(cleared.far.machete.at[1]).toBe(base);
  });

  for (const end of ['pickup', 'loss', 'timeout']) {
    it('reserves only a line that is still drawn after ' + end, () => {
      const { settle, doActs, beyond, base, count, gap, fade } = drops();
      const one = { disc: beyond };
      let last = settle(one);
      const elapsed = end === 'timeout' ? count - 1 : fade.comes;
      for (let i = 0; i < elapsed; i++) last = settle(one, last);
      if (end === 'pickup') doActs(pick);
      if (end === 'loss') doActs({ verb: 'lose', thing: 'disc' });
      const xs = { ...one, machete: beyond + 1 };
      const now = settle(xs, last);
      const tail = now.messages.find(m => m.id === 'disc.dropped.far');
      if (end === 'pickup') {
        expect(tail).toMatchObject({ at: last.far.disc.at, showing: false, goesInTicks: fade.goes - 1 });
        expect(now.far.machete.at[1]).toBeCloseTo(base + gap, 9);
        const following = settle(xs, now);
        expect(following.messages.find(m => m.id === tail?.id)?.goesInTicks).toBe(fade.goes - 2);
        expect(following.far.machete.at).toEqual(now.far.machete.at);
      } else {
        expect(tail).toMatchObject({ at: null, showing: false, goesInTicks: null });
        expect(now.far.machete.at[1]).toBeCloseTo(base, 9);
      }
      if (end === 'timeout') expect(now.far.disc).toMatchObject({ state: 'shown', ticksLeft: 0 });
      else expect(now.far.disc).toBeUndefined();
      expect(settle(xs, now, true)).toEqual(now);
    });
  }
});

describe('Missing tools at the first vine curtain', () => {
  // Table actions, not a blade swing or a timed walk between the dock and the curtain.
  const open = { verb: 'cut', thing: 'curtain' };
  const take = (thing: string) => ({ verb: 'take', thing });
  const leave = (thing: string) => ({ verb: 'set down', thing });
  const lose = (thing: string) => ({ verb: 'lose', thing });
  type Words = ReturnType<typeof wordsOf>;

  function dock() {
    const h = new Walk().to('landing.dock');
    const { world } = h;
    const { table } = world;
    let w = h.table;
    const act = (...inputs: Input[]) => {
      for (const input of inputs) {
        const result = step(table, w, input);
        if (!result.ok) throw new Error(w.at + ': ' + input.verb + ': ' + result.why);
        w = result.walker;
      }
      return w;
    };
    const shut = (missing: string[], ids: string[]) => {
      const before = structuredClone(w);
      const result = step(table, w, open);
      expect(result).toMatchObject({ ok: false, why: 'shut', act: 'boardwalk.curtain:cut:curtain' });
      expect(result.walker).toEqual(before);
      expect(result.events).toEqual([{ kind: 'shut', missing },
        ...ids.map(id => ({ kind: 'message', id, change: 'shows' }))]);
    };
    // These are synthetic sight lines. The table, not the eye position, records each legal move.
    const light = table.tools.find(t => t.id === 'lantern');
    const pose = h.hands.things.lantern.pose;
    const solid = shutSolid(world);
    if (!light || !pose || !solid) throw new Error('Missing dock tool or curtain');
    const grip = gripPoint(world, light, pose);
    const door = solid.centre;
    const y = h.state.walker.head.p[1];
    const near: Vec3 = [grip[0], y, grip[2]];
    const ahead: Vec3 = [door[0], y, door[2] + table.numbers.readDistanceM / 2];
    function settle(last?: Words, same = false) {
      const things = { ...h.hands.things };
      for (const id of ['machete', 'lantern']) {
        const place = w.tools[id];
        things[id] = { ...things[id], place, pose: place === 'lost' ? null : things[id].pose };
      }
      return wordsOf(world, w, things, w.at === 'boardwalk.curtain' ? ahead : near,
        last?.messages ?? [], last?.far ?? {}, same);
    }
    return { world, table, act, shut, settle };
  }

  function quiet(words: Words) {
    const rows = words.messages.filter(m => m.thing === 'lantern');
    expect(rows.map(m => m.id)).toContain('lantern.take');
    for (const m of rows) expect(m).toMatchObject({ showing: false, shownTicks: 0, goesInTicks: null });
    expect(words.far.lantern).toBeUndefined();
  }

  it('keeps the curtain closed without giving a false pickup instruction, then allows the cut', () => {
    const { world, table, act, shut } = dock();
    act(take('machete'), take('lantern'), walk, walk, lose('lantern'));
    shut(['lantern'], []);
    const ticks = ticksUntil(world, table.numbers.returnSeconds);
    const tick = wait(world.tickSeconds);
    for (let i = 1; i < ticks; i++) act(tick);
    expect(act().tools.lantern).toBe('lost');
    shut(['lantern'], []);
    const backOnBelt = step(table, act(), tick);
    expect(backOnBelt.ok).toBe(true);
    expect(backOnBelt.events).toEqual([{ kind: 'tool', tool: 'lantern', place: 'rides', how: 'came back' }]);
    expect(backOnBelt.walker.seconds.lantern).toBe(0);
    expect(step(table, backOnBelt.walker, open)).toMatchObject({ ok: true, walker: { at: 'boardwalk.cut' } });
  });

  it('distinguishes never taken from a reachable drop even before the usual delay', () => {
    const { act, shut, table } = dock();
    act(take('machete'), walk, walk);
    shut(['lantern'], ['lantern.leftBehind']);
    act(back, back, take('lantern'), leave('lantern'), walk, walk);
    expect(messagesShowing(table, act())).not.toContain('lantern.dropped');
    shut(['lantern'], ['lantern.dropped']);
    act(wait(table.numbers.dropSeconds));
    expect(messagesShowing(table, act())).toContain('lantern.dropped');
    shut(['lantern'], ['lantern.dropped']);
  });

  it('reports both missing tools in order while speaking only for those still available', () => {
    const { act, shut, settle } = dock();
    const both = ['machete', 'lantern'];
    act(walk, walk);
    shut(both, ['machete.leftBehind', 'lantern.leftBehind']);
    act(back, back, take('lantern'), leave('lantern'), walk, walk);
    shut(both, ['machete.leftBehind', 'lantern.dropped']);
    const before = settle(settle());
    expect(before.messages.find(m => m.id === 'lantern.dropped.shutWay')?.showing).toBe(true);
    act(lose('lantern'));
    shut(both, ['machete.leftBehind']);
    const after = settle(before, true);
    quiet(after);
    expect(after.messages.find(m => m.id === 'machete.leftBehind')?.showing).toBe(true);
    act(back, back, take('machete'), leave('machete'), walk, walk);
    shut(both, ['machete.dropped']);
    act(lose('machete'));
    shut(both, []);
  });

  for (const id of ['lantern.take', 'lantern.leftBehind']) {
    it('ends the ' + id + ' line on loss, including a second settle in the same tick', () => {
      const { act, settle, world, table } = dock();
      const { goes } = fadeTicksOf(world);
      if (id === 'lantern.leftBehind') act(walk, walk);
      const shown = settle(settle());
      const row = (words: Words) => words.messages.find(m => m.id === id);
      expect(row(shown)?.showing).toBe(true);
      expect(row(shown)?.shownTicks).toBeGreaterThan(0);
      if (id === 'lantern.leftBehind') act(back, back);
      act(take('lantern'));
      const held = settle(shown, true);
      expect(row(held)).toMatchObject({ showing: false, goesInTicks: goes - 1 });
      expect(row(settle(held, true))?.goesInTicks).toBe(goes - 1);
      const fading = settle(held);
      expect(row(fading)?.goesInTicks).toBe(goes - 2);
      // Control: an ordinary pickup continues to fade all the way to zero.
      let ordinary = fading;
      for (let i = 2; i < goes - 1; i++) ordinary = settle(ordinary);
      expect(row(ordinary)?.goesInTicks).toBe(1);
      expect(row(settle(ordinary))?.goesInTicks).toBeNull();
      act(lose('lantern'));
      // Compare different observation schedules of the same table transition.
      quiet(settle(shown));
      quiet(settle(fading));
      const gone = settle(held, true);
      quiet(gone);
      quiet(settle(gone, true));
      expect(act(wait(table.numbers.returnSeconds)).tools.lantern).toBe('rides');
      quiet(settle(gone));
    });
  }
});

for (const lost of [false, true]) {
  it('meets the disc ' + (lost ? 'return' : 'reminder') + ' deadline on the exact tick but not just short', () => {
    const { table, doActs, changes, hands } = route('causeway');
    const dt = hands.world.tickSeconds;
    const limit = lost ? table.numbers.returnSeconds : table.numbers.dropSeconds;
    const due = limit / dt;
    expect(Number.isSafeInteger(due)).toBe(true);
    expect(ticksUntil(hands.world, limit)).toBe(due);
    const start = doActs(lost ? { verb: 'lose', thing: 'disc' } : drop);
    expect(start.seconds.disc).toBe(0);
    function pending(w: Walker) {
      expect(w.tools.disc).toBe(lost ? 'lost' : 'down');
      expect(w.seconds.disc).toBeLessThan(limit);
      expect(messagesShowing(table, w)).not.toContain(line);
    }

    // Branch from the start without advancing the fixed-tick sequence.
    const short = limit - Number.EPSILON * limit;
    const direct = step(table, start, wait(short));
    expect(direct.ok).toBe(true);
    expect(direct.walker.seconds.disc).toBe(short);
    pending(direct.walker);
    const zero = step(table, direct.walker, wait(0));
    expect(zero.ok).toBe(true);
    expect(zero.walker).toEqual(direct.walker);
    expect(zero.events).toEqual([]);
    const early = step(table, start, wait(short - dt));
    expect(early.ok).toBe(true);
    const next = step(table, early.walker, wait(dt));
    expect(next.ok).toBe(true);
    expect(next.walker.seconds.disc).toBe(short - dt + dt);
    pending(next.walker);

    for (let i = 1; i < due; i++) doActs(wait(dt));
    pending(doActs());
    expect(changes).toEqual([]);
    const result = step(table, doActs(), wait(dt));
    expect(result.ok).toBe(true);
    reminder(table, result.walker, true, false, !lost);
    expect(result.walker.seconds.disc).toBe(lost ? 0 : limit);
    expect(result.events).toEqual([lost
      ? { kind: 'tool', tool: 'disc', place: 'down', how: 'came back' }
      : { kind: 'message', id: line, change: 'shows' }]);
  });
}

it('does not infer a different clock from a fractional wait', () => {
  const { doActs } = route('causeway');
  expect(doActs(drop, wait(0.2), wait(0.1)).seconds.disc).toBe(0.2 + 0.1);
});
