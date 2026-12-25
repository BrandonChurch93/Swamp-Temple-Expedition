// Regression cases for the two cut rows, not a real traversal. The test world supplies
// a table and the hands' plain floor. No room physics or picture is asserted here.
import { describe, expect, it } from 'vitest';
import type { Vec3 } from '../walk/contract.ts';
import { messagesShowing, step, withinReach, wordsWait } from '../walk/step.ts';
import type { Input, Walker, WalkTable } from '../walk/types.ts';
import { wordsMade } from './messages.ts';
import { buildOf } from './numbers.ts';
import { fadeTicksOf, letterHeightOf } from './numbers.ts';
import { ticksUntil, Walk } from './testing.ts';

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
