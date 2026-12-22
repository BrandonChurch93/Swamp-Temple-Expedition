// A person at the desktop by keys, on a page that does not hold the mouse, beside the performer's whole take
// (./person.ts, PersonWay.keys): he turns and tilts the view by its four keys alone (src/capture/desktop.ts) and
// moves the mouse only to aim a hand, with that hand's key held; his pointer is a place on the page and never
// leaves it. Held here: so he still comes to every state the take stands in, from the landing to the last, with no
// set-back and never set beside the take; and a broken copy fails: on a page too small to aim a hand on he does not.
// It measures this follower, tick for tick with the take. It is no page run: no page is opened and nothing drawn.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { resolve } from 'node:path';
import { LOOK_DOWN_KEY, LOOK_UP_KEY, TURN_LEFT_KEY, TURN_RIGHT_KEY } from '../capture/desktop.ts';
import { lookOf } from '../capture/hand-rest.ts';
import { buildOf } from '../perform/numbers.ts';
import { perform } from '../perform/take.ts';
import type { TickInputs } from './contract.ts';
import { PERSON_PAGE, desktopNumbersOf, personFollows, personLines, type PersonRun } from './person.ts';
import { readWalkSources } from './sources-node.ts';
import { makeWorld } from './state.ts';
import { gatherSystems } from './systems.ts';
import { SLOW_TEST_MS } from './testworld.ts';
import { DesktopDevice, attachDesktop } from '../capture/desktop.ts';
import { mouseHold as freeMouse } from '../capture/mouse-free.ts';
import { makeState, stepState } from './state.ts';
import { folioAt, type HandsSlot } from '../hands/slot.ts';

// No test of this file fails by the machine's time alone (./testworld.ts): it steps the world tick by tick.
vi.setConfig({ testTimeout: SLOW_TEST_MS, hookTimeout: SLOW_TEST_MS });

const sources = readWalkSources(resolve(__dirname, '..', '..'));
const cfg = sources.config;
const world = makeWorld(sources, gatherSystems());
const n = desktopNumbersOf(world);
const step = n.keyTurnDegreesPerTick ?? 0;
const page = { pageWidthPx: PERSON_PAGE.widthPx, pageHeightPx: PERSON_PAGE.heightPx };
/** The keys that give the mouse to a hand, and the four of the view. */
const AIM = ['KeyE', 'KeyQ'];
const VIEW = [TURN_LEFT_KEY, TURN_RIGHT_KEY, LOOK_UP_KEY, LOOK_DOWN_KEY];

describe('a person at the desktop by keys, his pointer on the page, beside the whole take', () => {
  let inputs: TickInputs[] = [];
  let preset = '';
  let run: PersonRun;
  /** What he did at the device, read from its calls alone. */
  const seen = { moves: 0, movesWithNoAimKey: 0, turns: new Set<number>(), turnsWithNoKey: 0, tiltMost: 0, tiltsWithNoKey: 0, least: [0, 0], most: [0, 0], viewKeyTicks: 0 };

  beforeAll(() => {
    const performed = perform(world, buildOf(world).wholeTake, cfg.seed);
    inputs = performed.played.inputs;
    preset = performed.list.preset;
    const down = new Set<string>();
    const at = [PERSON_PAGE.widthPx / 2, PERSON_PAGE.heightPx / 2];
    seen.least = [...at];
    seen.most = [...at];
    let tilt: number | null = null;
    run = personFollows(world, cfg.seed, preset, inputs, { keys: page }, (_take, his, _given, hisInputs, calls) => {
      for (const call of calls) {
        if ('key' in call) {
          if (call.down) down.add(call.key);
          else down.delete(call.key);
        } else if ('move' in call) {
          seen.moves += 1;
          if (!AIM.some((code) => down.has(code))) seen.movesWithNoAimKey += 1;
          at[0] += call.move[0];
          at[1] += call.move[1];
          seen.least = [Math.min(seen.least[0], at[0]), Math.min(seen.least[1], at[1])];
          seen.most = [Math.max(seen.most[0], at[0]), Math.max(seen.most[1], at[1])];
        }
      }
      // The view: the turn of this tick and the tilt of his head, and whether a key of the view was down for them.
      seen.turns.add(Math.round(hisInputs.turnDeg * 1e6) / 1e6);
      if (hisInputs.turnDeg !== 0 && !(down.has(TURN_LEFT_KEY) || down.has(TURN_RIGHT_KEY))) seen.turnsWithNoKey += 1;
      const now = lookOf(hisInputs.head.q).pitchDeg;
      if (tilt !== null && Math.abs(now - tilt) > 1e-6) {
        seen.tiltMost = Math.max(seen.tiltMost, Math.abs(now - tilt));
        if (!(down.has(LOOK_UP_KEY) || down.has(LOOK_DOWN_KEY))) seen.tiltsWithNoKey += 1;
      }
      tilt = now;
      if (VIEW.some((code) => down.has(code))) seen.viewKeyTicks += 1;
    });
  });

  it('comes to every state the take stands in, in the take\'s order, and ends where it ends', () => {
    const only = run.states.filter((s) => s.by === 'take only').map((s) => `${s.state}: ${s.why}`);
    expect(only, personLines(run).join('\n')).toEqual([]);
    expect(run.states.slice(1).every((s) => s.by === 'person' && s.personTick !== null)).toBe(true);
    expect(run.endedIn).toBe(run.takeEndedIn);
    expect(run.ticks).toBe(inputs.length);
  });

  it('is never set beside the take, is set back nowhere, stands in no state the take does not, and the table refuses him nothing', () => {
    expect(run.setBeside).toBe(0);
    expect(run.setBacks).toEqual([]);
    expect(run.notSetBack).toEqual([]);
    expect(run.astray).toEqual([]);
    expect(run.refused).toBe(0);
  });

  it('turns and tilts the view by its four keys alone: a turn is the keys\' share of a tick or none, and none comes without a key of the view down', () => {
    expect(step).toBeGreaterThan(0);
    expect([...seen.turns].sort((a, b) => a - b)).toEqual([-step, 0, step]);
    expect(seen.turnsWithNoKey).toBe(0);
    expect(seen.tiltMost).toBeGreaterThan(0);
    expect(seen.tiltMost).toBeLessThanOrEqual(step + 1e-6);
    expect(seen.tiltsWithNoKey).toBe(0);
    expect(seen.viewKeyTicks).toBeGreaterThan(0);
  });

  it('moves the mouse only with a hand\'s key held, and his pointer, from the middle of the page, never leaves it', () => {
    expect(seen.moves).toBeGreaterThan(0);
    expect(seen.movesWithNoAimKey).toBe(0);
    expect(seen.least[0]).toBeGreaterThanOrEqual(0);
    expect(seen.least[1]).toBeGreaterThanOrEqual(0);
    expect(seen.most[0]).toBeLessThanOrEqual(PERSON_PAGE.widthPx - 1);
    expect(seen.most[1]).toBeLessThanOrEqual(PERSON_PAGE.heightPx - 1);
    // What the run says of the pointer is what the calls say.
    expect(run.pointer).toMatchObject({ page: [PERSON_PAGE.widthPx, PERSON_PAGE.heightPx], least: seen.least, most: seen.most });
  });

  it('a broken copy fails: on a page too small to aim a hand on, he does not come to every state', () => {
    const cramped = personFollows(world, cfg.seed, preset, inputs, { keys: { pageWidthPx: 2, pageHeightPx: 2 } });
    expect(cramped.states.filter((s) => s.by === 'take only').length).toBeGreaterThan(0);
    expect(cramped.pointer?.heldAtEdge).toBeGreaterThan(0);
  });
});

// Another person: no mouse, not even for the hands, and no performer. Replay a fixed
// sequence through the keyboard listeners. No drawing or browser is involved here.
// Each row begins with the simulation tick. Press in order; '-' means release.
// Never move the next press in response to where the walker ended up.
const expeditionKeys: readonly [number, ...string[]][] = [
  // Landing: glide in, take both tools and step onto the boards.
  [1, 'KeyW'], [635, '-KeyW', 'ArrowRight'], [685, '-ArrowRight', 'KeyF'], [686, '-KeyF', 'ArrowRight', 'KeyK'],
  [724, '-KeyK'], [726, '-ArrowRight', 'KeyG'], [727, '-KeyG', 'ArrowLeft', 'KeyI'], [765, '-KeyI'],
  [817, '-ArrowLeft', 'KeyW'], [887, 'ArrowLeft'], [892, '-ArrowLeft'],
  // Boardwalk: stop, three strokes, hands home, walk through.
  [1320, 'ArrowLeft'], [1331, '-ArrowLeft'], [1532, 'ArrowLeft'], [1537, '-ArrowLeft'], [1677, 'ArrowRight'],
  [1695, '-ArrowRight'], [1724, '-KeyW', 'KeyW'], [1732, '-KeyW'], [1734, 'KeyE', 'KeyJ'], [1764, '-KeyJ'],
  [1772, 'KeyL'], [1802, '-KeyL'], [1810, 'KeyJ'], [1840, '-KeyJ'], [1848, '-KeyE'], [1920, 'KeyR'],
  [1921, '-KeyR'], [2001, 'KeyW'],
  // Crossing: climb down, wade, stow and collect the disc.
  [3544, '-KeyW', 'KeyD'], [3637, '-KeyD', 'KeyW'], [3740, '-KeyW', 'KeyK'], [3792, '-KeyK', 'KeyF'],
  [3793, '-KeyF'], [3797, 'KeyG'], [3798, '-KeyG', 'KeyI'], [3850, '-KeyI', 'KeyC'], [3853, 'KeyF'],
  [3854, '-KeyF'], [3858, 'KeyG'], [3859, '-KeyG'], [3863, '-KeyC'], [3866, 'KeyA'], [3978, '-KeyA', 'KeyW'],
  // Causeway: set the disc down, clear the way, collect it again.
  [4311, '-KeyW', 'KeyC', 'KeyK'], [4341, '-KeyK', 'KeyF'], [4342, '-KeyF'], [4346, 'KeyG'], [4347, '-KeyG'],
  [4351, '-KeyC', 'KeyK'], [4373, '-KeyK', 'KeyF'], [4374, '-KeyF', 'KeyI'], [4426, '-KeyI'],
  [4428, 'KeyE', 'KeyJ'], [4458, '-KeyJ'], [4466, 'KeyL'], [4496, '-KeyL'], [4504, 'KeyJ'], [4534, '-KeyJ'],
  [4542, 'KeyL'], [4572, '-KeyL'], [4580, '-KeyE'], [4652, 'KeyR'], [4653, '-KeyR'], [4733, 'KeyK'],
  [4785, '-KeyK', 'KeyF'], [4786, '-KeyF', 'KeyI'], [4808, '-KeyI', 'KeyC'], [4811, 'KeyF'], [4812, '-KeyF'],
  [4816, 'KeyG'], [4817, '-KeyG'], [4821, '-KeyC', 'KeyI'], [4851, '-KeyI', 'KeyW'],
  // Gate: second stand, vines, fit and turn the disc.
  [5598, '-KeyW', 'KeyC', 'KeyK'], [5628, '-KeyK', 'KeyF'], [5629, '-KeyF'], [5633, 'KeyG'], [5634, '-KeyG'],
  [5638, '-KeyC', 'KeyK'], [5660, '-KeyK', 'KeyF'], [5661, '-KeyF', 'KeyI'], [5713, '-KeyI'],
  [5715, 'KeyE', 'KeyJ'], [5745, '-KeyJ'], [5753, 'KeyL'], [5783, '-KeyL'], [5791, 'KeyJ'], [5821, '-KeyJ'],
  [5829, 'KeyL'], [5859, '-KeyL'], [5867, '-KeyE'], [5939, 'KeyR'], [5940, '-KeyR'], [6020, 'KeyK'],
  [6072, '-KeyK', 'KeyF'], [6073, '-KeyF', 'KeyI'], [6095, '-KeyI', 'KeyC'], [6098, 'KeyF'], [6099, '-KeyF'],
  [6103, 'KeyG'], [6104, '-KeyG'], [6108, '-KeyC', 'KeyI'], [6138, '-KeyI', 'KeyR'], [6139, '-KeyR', 'KeyW'],
  [6172, '-KeyW', 'KeyF'], [6173, '-KeyF'], [6177, 'KeyG'], [6178, '-KeyG'], [6182, 'KeyF'], [6183, '-KeyF'],
  [6187, 'KeyG'], [6188, '-KeyG'], [6192, 'KeyQ'], [6193, '-KeyQ', 'KeyN'], [6194, '-KeyN'], [6199, 'KeyG'],
  [6200, '-KeyG'], [6203, 'KeyR'], [6204, '-KeyR'], [6207, 'KeyG'], [6208, '-KeyG'], [6211, 'KeyQ'],
  [6212, '-KeyQ', 'KeyN'], [6213, '-KeyN'], [6218, 'KeyG'], [6219, '-KeyG'], [6222, 'KeyR'], [6223, '-KeyR'],
  [6226, 'KeyG'], [6227, '-KeyG'], [6230, 'KeyQ'], [6231, '-KeyQ', 'KeyN'], [6232, '-KeyN'], [6237, 'KeyG'],
  [6238, '-KeyG'], [6241, 'KeyR'], [6242, '-KeyR'], [6245, 'KeyG'], [6246, '-KeyG'], [6249, 'KeyQ'],
  [6250, '-KeyQ', 'KeyN'], [6251, '-KeyN'], [6256, 'KeyG'], [6257, '-KeyG'], [6260, 'KeyR'], [6261, '-KeyR'],
  [6264, 'KeyG'], [6265, '-KeyG'], [6268, 'KeyQ'], [6269, '-KeyQ', 'KeyN'], [6270, '-KeyN'], [6275, 'KeyF'],
  [6276, '-KeyF'], [6280, 'KeyG'], [6281, '-KeyG'], [6585, 'KeyW'],
  // Log Run: one setback at the sill, then across.
  [6706, '-KeyW'], [6718, 'KeyD'], [6765, '-KeyD'], [6886, 'KeyW'], [7160, 'KeyA'], [7172, '-KeyA'],
  [7234, '-KeyW', 'KeyW'],
  // Hall of Roots: raise the lantern, then clear the webs.
  [7600, '-KeyW', 'KeyR'], [7601, '-KeyR', 'KeyK'], [7653, '-KeyK', 'KeyF'], [7654, '-KeyF'], [7658, 'KeyG'],
  [7659, '-KeyG'], [7663, 'KeyI'], [7715, '-KeyI', 'ArrowRight'], [7775, '-ArrowRight', 'KeyE', 'KeyJ'],
  [7805, '-KeyJ'], [7814, '-KeyE', 'KeyR'], [7815, '-KeyR'], [7899, 'KeyW'], [7939, '-KeyW', 'KeyI'],
  [7949, '-KeyI', 'KeyQ', 'KeyM'], [7950, '-KeyM'], [7953, 'KeyM'], [7954, '-KeyM'], [7957, 'KeyM'],
  [7958, '-KeyM'], [7961, 'KeyM'], [7962, '-KeyM'], [7965, '-KeyQ'], [8048, 'KeyR'], [8049, '-KeyR'],
  [8133, 'KeyK'], [8143, '-KeyK', 'ArrowLeft'], [8203, '-ArrowLeft', 'KeyA'], [8282, '-KeyA', 'KeyW'],
  [8448, '-KeyW', 'KeyE', 'KeyJ'], [8478, '-KeyJ'], [8487, '-KeyE', 'KeyR'], [8488, '-KeyR'], [8572, 'KeyW'],
  [8876, '-KeyW', 'KeyE', 'KeyJ'], [8906, '-KeyJ'], [8915, '-KeyE', 'KeyR'], [8916, '-KeyR'], [9000, 'KeyS'],
  // The spider: step back, wait for each opening.
  [9468, '-KeyS'], [9492, 'KeyS'], [9525, '-KeyS'], [9594, 'KeyW'], [9727, '-KeyW'], [9731, 'KeyE', 'KeyJ'],
  [9761, '-KeyJ', '-KeyE'], [9770, 'KeyS'], [9803, '-KeyS'], [9883, 'KeyW'], [9916, '-KeyW'],
  [9920, 'KeyE', 'KeyL'], [9950, '-KeyL', '-KeyE'], [9959, 'KeyS'], [9992, '-KeyS'], [10072, 'KeyW'],
  [10105, '-KeyW'], [10109, 'KeyE', 'KeyJ'], [10139, '-KeyJ', '-KeyE'], [10148, 'KeyS'], [10181, '-KeyS'],
  [10261, 'KeyW'], [10294, '-KeyW'], [10298, 'KeyE', 'KeyL'], [10328, '-KeyL', '-KeyE'], [10337, 'KeyR'],
  [10338, '-KeyR'], [10422, 'KeyK'], [10474, '-KeyK', 'KeyF'], [10475, '-KeyF', 'KeyI'], [10527, '-KeyI', 'KeyW'],
  // Flooded Room: four rings, then the side passage.
  [11287, '-KeyW', 'KeyC'], [11291, 'KeyE'], [11292, '-KeyE', 'KeyM'], [11293, '-KeyM'], [11295, 'KeyM'],
  [11296, '-KeyM'], [11298, 'KeyM'], [11299, '-KeyM'], [11301, 'KeyM'], [11302, '-KeyM'], [11304, 'KeyM'],
  [11305, '-KeyM'], [11307, 'KeyM'], [11308, '-KeyM'], [11310, 'KeyM'], [11311, '-KeyM'], [11313, 'KeyM'],
  [11314, '-KeyM'], [11316, 'KeyF'], [11317, '-KeyF'], [11321, 'KeyF'], [11322, '-KeyF'], [11327, '-KeyC', 'KeyR'],
  [11328, '-KeyR'], [11333, 'KeyD'], [11435, '-KeyD', 'KeyW'], [11837, '-KeyW', 'ArrowRight'],
  [11852, '-ArrowRight', 'KeyK'], [11872, '-KeyK', 'KeyE'], [11873, '-KeyE', 'KeyM'], [11874, '-KeyM'],
  [11876, 'KeyM'], [11877, '-KeyM'], [11879, 'KeyM'], [11880, '-KeyM'], [11882, 'KeyM'], [11883, '-KeyM'],
  [11885, 'KeyM'], [11886, '-KeyM'], [11888, 'KeyM'], [11889, '-KeyM'], [11891, 'KeyM'], [11892, '-KeyM'],
  [11894, 'KeyM'], [11895, '-KeyM'], [11897, 'KeyF'], [11898, '-KeyF'], [11902, 'KeyF'], [11903, '-KeyF'],
  [11908, 'KeyR'], [11909, '-KeyR', 'ArrowLeft'], [11924, '-ArrowLeft', 'KeyI'], [11936, '-KeyI', 'KeyW'],
  [11987, '-KeyW', 'KeyA'], [12006, '-KeyA', 'KeyF'], [12007, '-KeyF'], [12011, 'KeyF'], [12012, '-KeyF'],
  [12017, 'KeyA'], [12216, '-KeyA', 'KeyF'], [12217, '-KeyF'], [12221, 'KeyF'], [12222, '-KeyF'], [12227, 'KeyI'],
  [12235, '-KeyI'], [12336, 'KeyS'], [12446, '-KeyS', 'KeyA'],
  // Side Room: read the journal, release and leave.
  [12748, '-KeyA', 'ArrowLeft'], [12808, '-ArrowLeft', 'KeyR'], [12809, '-KeyR', 'KeyK'], [12833, '-KeyK', 'KeyC'],
  [12834, 'KeyE'], [12835, '-KeyE', 'KeyM'], [12836, '-KeyM'], [12838, 'KeyM'], [12839, '-KeyM'], [12841, 'KeyM'],
  [12842, '-KeyM'], [12844, 'KeyM'], [12845, '-KeyM'], [12848, 'KeyF'], [12849, '-KeyF', '-KeyC'], [12850, 'KeyI'],
  [12874, '-KeyI'], [13148, 'KeyF'], [13149, '-KeyF'], [13153, 'KeyR'], [13154, '-KeyR', 'ArrowRight'],
  [13214, '-ArrowRight', 'KeyD'], [13533, '-KeyD', 'KeyW'], [13642, '-KeyW', 'KeyD'], [13742, '-KeyD', 'KeyW'],
  // Heart: open the roots, free a hand, take the idol.
  [14098, '-KeyW', 'KeyA'], [14113, '-KeyA', 'KeyW'], [14202, '-KeyW', 'KeyK'], [14254, '-KeyK', 'KeyF'],
  [14255, '-KeyF', 'KeyI'], [14307, '-KeyI', 'KeyE', 'KeyJ'], [14337, '-KeyJ'], [14346, '-KeyE', 'KeyR'],
  [14347, '-KeyR'], [14431, 'KeyK'], [14483, '-KeyK', 'KeyF'], [14484, '-KeyF', 'KeyI'], [14536, '-KeyI', 'KeyE'],
  [14537, '-KeyE', 'KeyM'], [14538, '-KeyM'], [14540, 'KeyM'], [14541, '-KeyM'], [14543, 'KeyM'], [14544, '-KeyM'],
  [14546, 'KeyM'], [14547, '-KeyM'], [14549, 'KeyM'], [14550, '-KeyM'], [14552, 'KeyM'], [14553, '-KeyM'],
  [14555, 'KeyM'], [14556, '-KeyM'], [14558, 'KeyM'], [14559, '-KeyM'], [14561, 'KeyM'], [14562, '-KeyM'],
  [14564, 'KeyM'], [14565, '-KeyM'], [14567, 'KeyM'], [14568, '-KeyM'], [14570, 'KeyM'], [14571, '-KeyM'],
  // Escape: return by the hall and the stair.
  [14573, 'KeyF'], [14574, '-KeyF', 'ArrowRight'], [14694, '-ArrowRight', 'KeyW'], [15289, '-KeyW', 'KeyA'],
  [15415, '-KeyA', 'KeyW'], [15875, '-KeyW', 'KeyD'], [15975, '-KeyD', 'KeyW'], [17636, '-KeyW', 'KeyD'],
  [17704, '-KeyD', 'KeyW'], [18463, '-KeyW', 'KeyD'], [18485, '-KeyD', 'KeyW'], [18671, '-KeyW', 'KeyA'],
  [18728, '-KeyA', 'KeyW'],
  // Board the boat, turn and ride until it settles.
  [19637, '-KeyW', 'ArrowLeft'], [19757, '-ArrowLeft'],
];

describe('a whole walk using only key presses, releases and natural repeats', () => {
  type State = ReturnType<typeof makeState>;
  type Vines = { swings: number; cut: boolean; fallenTicks: number };
  type Hand = { holds: string | null };
  function inHand(s: State) {
    return s.slots.hands as {
      hands: { main: Hand; other: Hand };
      journal?: { hand: string; startTick: number };
    };
  }
  function tools(s: State) {
    const h = inHand(s).hands;
    return [h.main.holds, h.other.holds];
  }
  function curtain(s: State) { return (s.slots.boardwalk as { curtain: Vines }).curtain; }
  function boatM(s: State) { return (s.slots.escape as { boatM: number }).boatM; }
  function solid(unit: string, name: string) {
    const obj = sources.layout.areas.find(a => a.unit === unit)?.solids.find(v => v.name === name);
    if (!obj) throw new Error(unit + ': missing ' + name);
    return obj;
  }
  const endOfWalk = 21255;
  const boat = solid('escape', 'Flat boat, waiting').line!;
  // The boat's way is measured on the horizontal plane. Looking back is not its last movement.
  const distance = boat.slice(1).reduce((m, p, i) =>
    m + Math.hypot(p[0] - boat[i][0], p[2] - boat[i][2]), 0);

  function play(last: number, omitLastBoardwalkSwing: boolean, loseW = false) {
    const d = new DesktopDevice(n), win = Object.assign(new EventTarget(), { isContentEditable: false });
    const doc = Object.assign(new EventTarget(), {
      defaultView: win, documentElement: new EventTarget(), hidden: false, hasFocus: () => true,
    });
    const canvas = Object.assign(new EventTarget(), { ownerDocument: doc });
    let menus = 0;
    const off = attachDesktop(d, canvas as unknown as HTMLCanvasElement, {
      free: true, hold: freeMouse, onList() { ++menus; },
    });
    const held = new Map<string, number>();
    let row = 0, edges = 0, repeats = 0;
    function dispatch(code: string, down: boolean, repeat: boolean) {
      const e = Object.assign(new Event(down ? 'keydown' : 'keyup', { cancelable: true }), {
        code, key: code, repeat,
      });
      return !win.dispatchEvent(e);
    }
    function key(t: number, code: string, down: boolean, repeat = false) {
      const consumed = dispatch(code, down, repeat);
      // Grip and reach are individual presses. Their repeats and releases belong to the page.
      const pressOnly = /^Key[FGNM]$/.test(code);
      if (consumed !== (!pressOnly || (down && !repeat))) throw new Error('key ownership: ' + t + ' ' + code);
      if (repeat) { ++repeats; return; }
      if (held.has(code) === down) throw new Error('unbalanced input: ' + t + ' ' + code);
      if (down) held.set(code, t);
      else held.delete(code);
      ++edges;
    }
    // Only the first stale repeat is addressed to the field. No keyup or focus
    // event reaches the walk. Remove W from the repeat generator, not the device.
    const lostAt = 2016, resumeAt = lostAt + 2 * cfg.clock.tickHz;
    const stale: number[] = [];
    function interrupt(t: number) {
      if (t === lostAt) {
        expect([...held]).toEqual([['KeyW', 2001]]);
        held.delete('KeyW');
      }
      if (t >= lostAt && t < resumeAt && (t - lostAt) % 3 === 0) {
        win.isContentEditable = t === lostAt;
        try {
          expect(dispatch('KeyW', true, true)).toBe(false);
          stale.push(t);
        } finally {
          win.isContentEditable = false;
        }
      }
      if (t === resumeAt) key(t, 'KeyW', true);
    }
    function next(t: number) {
      while (row < expeditionKeys.length && expeditionKeys[row][0] === t) {
        const [, ...changes] = expeditionKeys[row++];
        for (const change of changes) {
          if (omitLastBoardwalkSwing && ((t === 1810 && change === 'KeyJ') || (t === 1840 && change === '-KeyJ'))) continue;
          const up = change.startsWith('-');
          key(t, up ? change.slice(1) : change, !up);
        }
      }
      if (loseW) interrupt(t);
      for (const [code, from] of held) if (t - from >= 12 && (t - from) % 3 === 0) key(t, code, true, true);
      return d.take();
    }

    let s = makeState(world, cfg.seed, 'start');
    const visits: [number, string][] = [], faults: [number, string][] = [];
    const strokes: [number, number][] = [], reading: number[] = [], ride: number[] = [];
    const changes: [number, string][] = [];
    const area = new Set<string>(), lit: number[] = [];
    // Observe this walker, not the guide. A held book alone does not prove the page finished turning.
    const illuminated: number[] = [], opened: number[] = [], turned: number[] = [];
    const closed: number[] = [], shutCue: number[] = [];
    const steps: { feet: number[]; at: string; tools: (string | null)[]; forward: number; held: boolean }[] = [];
    let atRest: number[] | undefined, midLook = 0;
    try {
      for (let t = 1; t <= last; ++t) {
        const before = s, input = next(t), frame = stepState(world, s, input);
        s = frame.state;
        if (s.tick !== t) throw new Error('lost tick ' + t);
        const at = s.walker.table.at;
        if (t >= 2015 && t <= 2286) steps.push({
          feet: [...s.walker.feet], at, tools: tools(s), forward: input.move.forward, held: d.hasKeysDown,
        });
        area.add(at.split('.')[0]);
        if (at !== before.walker.table.at) visits.push([t, at]);
        for (const e of frame.events) {
          if (e.kind === 'refused' || e.kind === 'setBack') faults.push([t, e.kind]);
          if (e.kind === 'table') {
            if (e.act === 'roots.murals:light:murals' && e.event.kind === 'beat' &&
                e.event.creature === 'insects' && e.event.does === -1 &&
                !(before.slots.roots as { lit?: boolean }).lit && (s.slots.roots as { lit?: boolean }).lit) illuminated.push(t);
            if (e.act === 'sideroom.cell:read:journal' && e.event.kind === 'moved' && e.event.to === 'sideroom.read') opened.push(t);
            if (e.act === 'free:close:journal' && e.event.kind === 'free' && e.event.cues.includes('P08')) closed.push(t);
          }
          if (e.kind === 'cue' && e.from === 'free:close:journal' && e.cue === 'P08') shutCue.push(t);
          if (e.kind === 'table' && e.event.kind === 'moved' && e.act) changes.push([t, e.act]);
        }
        if (t === 726) expect(tools(s)).toEqual(['machete', 'lantern']);
        if (curtain(s).swings !== curtain(before).swings) strokes.push([t, curtain(s).swings]);
        if (omitLastBoardwalkSwing) {
          if (curtain(s).cut || curtain(s).fallenTicks || at === 'boardwalk.end') throw new Error('passed on two swings at ' + t);
          if (t >= 2001 && input.move.forward !== 1) throw new Error('no attempt to pass at ' + t);
        }
        if (t === 6269) {
          expect(s.slots.gate).toMatchObject({ turnedDeg: 90, vines: { cut: true, swings: 4 } });
          expect(s.slots.causeway).toMatchObject({ vines: { cut: true, swings: 4 } });
        }
        if ((s.slots.roots as { lit?: boolean }).lit && lit.length === 0) lit.push(t);
        const book = inHand(s).journal;
        if (book) {
          if (book.hand !== 'main' || book.startTick !== 12848 || !s.walker.grip.main || at !== 'sideroom.read') {
            throw new Error('lost the journal at ' + t);
          }
          reading.push(t);
          const page = (s.slots.hands as HandsSlot).journal;
          if (!page) throw new Error('missing page at ' + t);
          if (folioAt(page, t, world).turn01 === 1) turned.push(t);
        }
        if (t === 14573 || t === 19636 || t === endOfWalk) expect(tools(s)).toEqual(['idol', 'lantern']);
        if (t === 20314) midLook = boatM(s);
        if (t >= 19636 && boatM(s) > boatM(before)) ride.push(t);
        if (t === 21195) {
          expect(boatM(s)).toBeCloseTo(distance, 9);
          atRest = [...s.walker.feet];
        }
      }
      expect(menus).toBe(0);
      return { s, visits, faults, strokes, changes, area: [...area], lit, reading, ride, atRest, midLook,
        illuminated, opened, turned, closed, shutCue,
        steps, stale, edges, repeats, row, down: [...held.keys()], deviceHeld: d.hasKeysDown };
    } finally {
      off();
      expect(d.hasKeysDown).toBe(false);
    }
  }

  it('finds both tools, recovers at the logs, reads the clues and rides to the actual end with the idol', () => {
    expect([cfg.seed, cfg.clock.tickHz]).toEqual([1936, 60]);
    const r = play(endOfWalk, false);
    expect([r.edges, r.row, r.repeats, r.down, r.deviceHeld]).toEqual([508, expeditionKeys.length, 5500, [], false]);
    expect(r.area).toEqual(['landing', 'boardwalk', 'crossing', 'causeway', 'gate', 'logrun', 'roots', 'flooded', 'sideroom', 'heart', 'escape']);
    expect(r.faults).toEqual([[6667, 'setBack']]);
    expect(r.strokes).toEqual([[1734, 1], [1772, 2], [1810, 3]]);
    expect(r.visits).toContainEqual([2166, 'boardwalk.end']);
    expect(r.visits).toContainEqual([6269, 'gate.open']);
    expect(r.visits).toContainEqual([7217, 'logrun.past']);
    expect(r.lit).toEqual([7962]);
    expect(r.changes.filter(([, a]) => a.endsWith(':hit:spider')).map(([t]) => t)).toEqual([9732, 9921, 10110, 10299]);
    expect(r.changes.filter(([, a]) => a.includes(':pull:ring '))).toEqual([
      [11316, 'flooded.under:pull:ring 1'], [11897, 'flooded.catch1:pull:ring 2'],
      [12006, 'flooded.catch2:pull:ring 3'], [12216, 'flooded.catch3:pull:ring 4'],
    ]);
    expect(r.reading).toEqual(Array.from({ length: 300 }, (_, i) => i + 12848));
    expect(r.illuminated).toEqual(r.lit);
    expect(r.s.slots.roots).toMatchObject({ lit: true });
    expect(r.opened).toEqual([12848]);
    // The last 144 ticks belong to the fully turned page, followed by a single real release.
    expect(r.turned).toEqual(Array.from({ length: 144 }, (_, i) => i + 13004));
    expect(r.closed).toEqual([13148]);
    expect(r.shutCue).toEqual(r.closed);
    expect(r.visits.slice(-2)).toEqual([[19636, 'escape.boat'], [20314, 'escape.away']]);
    expect(r.midLook).toBeGreaterThan(0);
    expect(r.midLook).toBeLessThan(distance);
    expect(r.ride).toEqual(Array.from({ length: 1560 }, (_, i) => i + 19636));
    expect(boatM(r.s)).toBeCloseTo(distance, 9);
    expect(r.s.walker.feet).toEqual(r.atRest);
    expect(r.s.walker.table.at).toBe('escape.away');
  });

  it('still walks forward, but cannot pass the intact curtain if only the third swing is removed', () => {
    const r = play(2166, true);
    const v = solid('boardwalk', 'Vine curtain across the boardwalk');
    const face = v.centre[2] + v.size![2] / 2 + cfg.walk.bodyWidthM / 2;
    expect(r.strokes).toEqual([[1734, 1], [1772, 2]]);
    expect(r.down).toEqual(['KeyW']);
    expect(r.deviceHeld).toBe(true);
    expect(r.faults).toEqual([]);
    expect(curtain(r.s)).toMatchObject({ swings: 2, cut: false, fallenTicks: 0 });
    expect(r.s.walker.table.at).toBe('boardwalk.curtain');
    expect(tools(r.s)).toEqual(['machete', 'lantern']);
    expect(r.s.walker.feet[2]).toBeGreaterThanOrEqual(face);
    expect(r.s.walker.feet[2] - face).toBeLessThanOrEqual(cfg.walk.walkSpeedMps / cfg.clock.tickHz);
  });

  it('stops when a field takes W and resumes with one normal step, not the lost two seconds', () => {
    const normal = play(2166, false);
    const delayed = play(2286, false, true);
    expect(normal.stale).toEqual([]);
    expect(delayed.stale).toEqual(Array.from({ length: 40 }, (_, i) => 2016 + 3 * i));
    for (const [r, end] of [[normal, 2166], [delayed, 2286]] as const) {
      expect(r.faults).toEqual([]);
      expect(r.strokes).toEqual([[1734, 1], [1772, 2], [1810, 3]]);
      expect(r.visits.slice(-2)).toEqual([[1810, 'boardwalk.cut'], [end, 'boardwalk.end']]);
      expect(r.down).toEqual(['KeyW']);
      expect(r.deviceHeld).toBe(true);
      expect(r.steps).toHaveLength(end - 2015 + 1);
      for (const row of r.steps) expect(row.tools).toEqual(['machete', 'lantern']);
    }

    const first = normal.steps[0];
    expect(first).toMatchObject({ at: 'boardwalk.cut', forward: 1, held: true });
    expect(delayed.steps[0]).toEqual(first);
    expect(delayed.steps.slice(1, 121)).toEqual(Array.from({ length: 120 }, () =>
      ({ ...first, forward: 0, held: false })));

    // Compare the route, not absolute time: scenery keeps running during the interruption.
    const resumed = delayed.steps.slice(121);
    expect(resumed).toHaveLength(151);
    expect(resumed).toEqual(normal.steps.slice(1));
    // Speed is horizontal, even on a sloping deck. The replay above still compares all three axes.
    const stride = Math.hypot(resumed[0].feet[0] - first.feet[0], resumed[0].feet[2] - first.feet[2]);
    expect(stride).toBeCloseTo(cfg.walk.walkSpeedMps / cfg.clock.tickHz, 9);
    expect(resumed[0].feet[2]).toBeLessThan(first.feet[2]);
    expect(resumed.every(r => r.forward === 1 && r.held)).toBe(true);
    expect(resumed[150].at).toBe('boardwalk.end');
  });
});
