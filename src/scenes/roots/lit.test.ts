// The murals lit (the deputy's note n3938 of Dec 10, 2026, on the lead's order that what a visitor cannot see
// comes first; kit/02-SUBJECT.md, line 100: the murals show the order of the rings clearly enough to read). The
// table's act `light murals` leaves the walker in the state he is in and takes nothing away, so until now the
// room drew the same before and after. A STAND-IN, named as one: from the tick the lantern meets the murals the
// hall's slot keeps the mark `lit`, on the way on and through a set-back, and from then on the room hands one line
// of words at the murals: the rings in the order the murals' paint has them (./dressing.ts, `muralPaint`), each
// with its turn. The line floats as a message does: on the line from his eyes, where the layout's path stops
// nearest the murals, to the murals, at the distance messages are read at, its letters as high as a message's.
// By node alone; nothing is drawn on a page.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { DrawList, Words } from '../../core/draw.ts';
import { lineLengthM } from '../../core/words-length.ts';
import type { PutBackContext, TickInputs, WorldState } from '../../walk/contract.ts';
import { readWalkSources } from '../../walk/sources-node.ts';
import { makeState, makeWorld, setBackPresets, slotOf, stepState, stillInputs } from '../../walk/state.ts';
import { actsFrom } from '../../walk/step.ts';
import { allActs } from '../../walk/table.ts';
import { actsOn, areaOf, follow, partId, slotAt, thingsOf, wayTo } from '../logrun/blockout.ts';
import { withHandAt } from '../logrun/checks.ts';
import { takesOf, type GoneSlot } from '../logrun/takes.ts';
import { BY_WALKER, TOOL_IN_HAND, TOOL_RIDES } from '../logrun/words.ts';
import { muralPaint } from './dressing.ts';
import { drawing, orderLine, orderPart } from './draw.ts';
import { mechanism, system, UNIT } from './system.ts';

type Lit = GoneSlot & { lit?: true };

const ROOT = resolve(__dirname, '../../..');
const sources = readWalkSources(ROOT);
const world = makeWorld(sources, [system]);
const seed = sources.config.seed;
const cfg = sources.config;
const area = areaOf(sources, UNIT);
/** The takes of the hall that take nothing away, and the table's row of the one there is: the lighting of the murals. */
const stays = takesOf(sources, world.table, UNIT).filter((t) => !t.gone);
const row = allActs(world.table).find((r) => r.area === area.id && stays.some((t) => actsOn(r, t.verb, t.thing)))!;
/** The murals: the layout's thing the take names. Their face toward the hall, and their middle. */
const murals = stays[0].parts[0];
const middle = murals.solid.centre;
/** Where he stands to light them: the point of the layout's path nearest the murals in plan, and his eyes there. */
const stop = [...area.path].sort((a, b) => Math.hypot(a.p[0] - middle[0], a.p[2] - middle[2]) - Math.hypot(b.p[0] - middle[0], b.p[2] - middle[2]))[0].p;
const eyes = [stop[0], stop[1] + cfg.walk.eyeHeightM, stop[2]];
const words = (list: DrawList): Words[] => list.filter((t): t is Words => t.is === 'words');
const others = (list: DrawList): DrawList => list.filter((t) => t.is !== 'words');

/** He stands at the stop in the state the act is done from, the tool of the row in his hand and no hand at the murals yet. */
function standing(): { rested: WorldState; rest: TickInputs } {
  const base = makeState(world, seed, UNIT);
  const tool = row.needs?.inHand?.[0];
  const tools = Object.fromEntries(Object.keys(base.walker.table.tools).map((t) => [t, t === tool ? TOOL_IN_HAND : TOOL_RIDES]));
  const placed = { ...base, walker: { ...base.walker, rig: { ...base.walker.rig, p: [...stop] }, feet: [...stop], table: { ...base.walker.table, at: row.from, tools } }, slots: { ...base.slots, [UNIT]: slotAt(mechanism, world, seed, row.from) } } as unknown as WorldState;
  const rest = stillInputs(world);
  return { rested: stepState(world, placed, rest).state, rest };
}
/** The same, and then every hand comes to the murals' middle for one tick: the table's acts of that tick, and the state after it. */
function lighting(): { state: WorldState; acts: string[]; rested: WorldState; rest: TickInputs } {
  const { rested, rest } = standing();
  const inputs = Object.keys(rest.hands).reduce((to, hand) => withHandAt(to, rested.walker.rig, hand, middle), rest);
  const stepped = stepState(world, rested, inputs);
  return { state: stepped.state, acts: stepped.events.flatMap((e) => (e.kind === 'table' && e.act !== undefined ? [e.act] : [])), rested, rest };
}

describe('the murals lit: a mark in the hall\'s slot, and one line of words at the murals (note n3938)', () => {
  it('the table: one act of the hall takes nothing away, the lighting of the murals, and it leaves him in the state he is in', () => {
    expect(stays.map((t) => `${t.verb} ${t.thing}`)).toEqual(['light murals']);
    expect(row.by).toBe(BY_WALKER);
    expect(row.to).toBe(row.from);
    expect(murals.part).toBe(partId(UNIT, 'Murals on the right wall'));
  });

  it('the mark: none before; from the tick the lantern meets the murals the slot keeps `lit`, at the next ticks, on the way on and through a set-back', () => {
    const { state, acts, rested, rest } = lighting();
    expect(rested.walker.table.at).toBe(row.from);
    expect(slotOf<Lit>(rested, UNIT).lit).toBeUndefined();
    expect(acts).toEqual([row.id]);
    expect(slotOf<Lit>(state, UNIT).lit).toBe(true);
    // The next ticks, the hands at rest again: the mark stays, and the table hears nothing more.
    let later = state;
    for (let i = 0; i < 5; i++) { const stepped = stepState(world, later, rest); later = stepped.state; expect(stepped.events.filter((e) => e.kind === 'table')).toEqual([]); }
    expect(slotOf<Lit>(later, UNIT).lit).toBe(true);
    // On the way on, and put back by a set-back of the hall: the mark stays.
    const lit = slotOf<Lit>(later, UNIT);
    const on = actsFrom(world.table, row.from).find((r) => r.by === BY_WALKER && r.thing === undefined && r.to !== row.from)!;
    expect((follow(mechanism, lit, world, on.to) as Lit).lit).toBe(true);
    const back = setBackPresets(world).find((x) => x.row.to.split('.')[0] === UNIT)!;
    const put = system.putBack!(lit, { world, seed, tick: later.tick, before: later, walker: later.walker, row: back.row } as unknown as PutBackContext) as Lit;
    expect(put.at).toBe(back.row.to);
    expect(put.lit).toBe(true);
  });

  it('the mark is his who lit them: one who walks on without the lantern at the murals has none; a state made past the murals by the outline\'s way, which lights them, has it', () => {
    const { rested } = standing();
    const on = actsFrom(world.table, row.from).find((r) => r.by === BY_WALKER && r.thing === undefined && r.to !== row.from)!;
    expect((follow(mechanism, slotOf<Lit>(rested, UNIT), world, on.to) as Lit).lit).toBeUndefined();
    expect(slotOf<Lit>(makeState(world, seed, UNIT), UNIT).lit).toBeUndefined();
    const back = setBackPresets(world).find((x) => x.row.to.split('.')[0] === UNIT)!;
    expect(wayTo(world.table, seed, back.row.to).map((r) => r.id)).toContain(row.id);
    expect(slotOf<Lit>(makeState(world, seed, back.name), UNIT).lit).toBe(true);
  });

  it('the words: no line before the mark; with it one line at the murals, the rings in the order the paint has them, each with its turn; nothing else drawn changes', () => {
    const { state, rested } = lighting();
    const before = drawing.draw(slotOf<Lit>(rested, UNIT), rested.tick, world);
    const after = drawing.draw(slotOf<Lit>(state, UNIT), state.tick, world);
    expect(words(before)).toEqual([]);
    expect(words(after).length).toBe(1);
    expect(others(after)).toEqual(others(before));
    const line = words(after)[0];
    expect(line.unit).toBe(UNIT);
    expect(line.id.startsWith(`${UNIT}.`)).toBe(true);
    const paint = muralPaint()!;
    const parts = line.text.split(', ');
    expect(parts.length, line.text).toBe(paint.order.length);
    parts.forEach((part, i) => {
      const [turn, ...named] = part.split(' ');
      expect(turn, line.text).toBe(String(paint.signs[i].turn));
      expect(named.length, line.text).toBeGreaterThan(0);
      // Every word of the part is a word of the ring's own name in the paint, in the name's order.
      const name = paint.order[i].toLowerCase().split(/[^a-z0-9]+/);
      let from = 0;
      for (const word of named) { const at = name.indexOf(word.toLowerCase(), from); expect(at, `${part} of ${paint.order[i]}`).toBeGreaterThanOrEqual(0); from = at + 1; }
    });
    // No two rings read alike.
    expect(new Set(parts.map((part) => part.split(' ').slice(1).join(' '))).size).toBe(parts.length);
  });

  it('the line floats as a message does: on the line from his eyes at the stop to the murals, at the distance messages are read at, before the wall, its letters a message\'s height', () => {
    const { state } = lighting();
    const line = words(drawing.draw(slotOf<Lit>(state, UNIT), state.tick, world))[0];
    const far = Math.hypot(line.at[0] - eyes[0], line.at[1] - eyes[1], line.at[2] - eyes[2]);
    expect(far).toBeCloseTo(cfg.messages.readDistanceM, 9);
    // The engine's own key for the height of a message's capital (config/showcase.json, `engine.wordsLetterHeightM`).
    expect(line.letterHeightM).toBe((cfg as unknown as { engine: { wordsLetterHeightM: number } }).engine.wordsLetterHeightM);
    // Before the murals' face, on his side of it, and no lower than their lower edge nor higher than their upper.
    const face = middle[0] - Math.sign(middle[0] - stop[0]) * (murals.solid.size![0] / 2);
    expect(Math.sign(face - line.at[0])).toBe(Math.sign(middle[0] - stop[0]));
    expect(Math.abs(line.at[2] - middle[2])).toBeLessThan(murals.solid.size![2] / 2);
    expect(line.at[1]).toBeGreaterThan(middle[1] - murals.solid.size![1] / 2);
    expect(line.at[1]).toBeLessThan(middle[1] + murals.solid.size![1] / 2);
    // How high a capital stands in the desktop view from where he stands, as src/capture/interface.ts reckons it.
    const px = (line.letterHeightM * cfg.formats.preview.width) / (2 * far * Math.tan((cfg.formats.captureFovDegrees * Math.PI) / 360));
    // The whole line lies in the width of the desktop view when he looks at its middle from the stop.
    const longM = lineLengthM(line.text, line.letterHeightM);
    const seenM = 2 * far * Math.tan((cfg.formats.captureFovDegrees * Math.PI) / 360);
    expect(longM).toBeLessThan(seenM);
    // As he sees it from the stop, the line lies flat across his sight: every part of it stands before the murals'
    // face and in no thing of the hall that still stands. No letter is in stone.
    const flat = Math.hypot(line.at[0] - eyes[0], line.at[2] - eyes[2]);
    const across = [-(line.at[2] - eyes[2]) / flat, 0, (line.at[0] - eyes[0]) / flat];
    const gone = slotOf<Lit>(state, UNIT).gone;
    const stands = thingsOf(sources, UNIT).filter((t) => t.solid.size !== undefined && !gone.includes(t.part) && t.part !== murals.part);
    const inStone: string[] = [];
    for (let i = 0; i <= 40; i++) {
      const at = line.at.map((v, k) => v + across[k] * longM * (i / 40 - 0.5));
      if (Math.sign(face - at[0]) !== Math.sign(middle[0] - stop[0])) inStone.push(`behind the murals' face at ${(i / 40).toFixed(3)} of the line`);
      for (const t of stands) if (t.solid.centre.every((c, k) => Math.abs(at[k] - c) < t.solid.size![k] / 2)) inStone.push(`${t.name} at ${(i / 40).toFixed(3)} of the line`);
    }
    expect(inStone).toEqual([]);
    console.log(`LIT "${line.text}" at [${line.at.map((v) => v.toFixed(3)).join(', ')}], ${far.toFixed(3)} m from his eyes at the stop [${stop.join(', ')}]: a capital ${line.letterHeightM} m high, ${px.toFixed(1)} px at ${cfg.formats.preview.width} by ${cfg.formats.preview.height}; the line ${longM.toFixed(3)} m long of ${seenM.toFixed(3)} m the view is wide there, ${((longM / seenM) * cfg.formats.preview.width).toFixed(0)} px`);
    expect(px).toBeGreaterThan(21);
  });

  // The lead's ruling of Dec 11, 2026, 9:43 PM MT, on ask 48 (the deputy's note n4304): the case below stays as it
  // is. Since the line is drawn only in the state the murals are lit in (the cases at the end of this file), it
  // proves a draw no walk of the table today reaches: the hall on its way down while the walker is still in the
  // state of the lighting. So it proves nothing about the walk.
  it('goes down with the hall, as its things do', () => {
    const { state } = lighting();
    const slot = slotOf<Lit>(state, UNIT);
    const up = words(drawing.draw(slot, state.tick, world))[0];
    const down = words(drawing.draw({ ...slot, sink: { fromM: 0, downM: 1.5 } }, state.tick, world))[0];
    expect(down.at).toEqual([up.at[0], up.at[1] - 1.5, up.at[2]]);
  });

  it('fails on a broken copy: a slot without the mark has no line, and a paint in another order gives another line', () => {
    const { state } = lighting();
    const { lit: _lit, ...unlit } = slotOf<Lit>(state, UNIT);
    expect(words(drawing.draw(unlit, state.tick, world))).toEqual([]);
    const paint = muralPaint()!;
    const line = words(drawing.draw(slotOf<Lit>(state, UNIT), state.tick, world))[0];
    expect(orderLine(paint)).toBe(line.text);
    const turned = { ...paint, order: [...paint.order].reverse(), signs: [...paint.signs].reverse().map((s, i) => ({ ...s, turn: i + 1, dots: i + 1 })) };
    const names = (text: string): string[] => text.split(', ').map((part) => part.split(' ').slice(1).join(' '));
    expect(names(orderLine(turned))).toEqual(names(line.text).reverse());
    expect(orderLine(turned)).not.toBe(line.text);
  });

  it('has its row in the folder\'s parts.json, once: a stand-in under the words\' own heading, saying in the lead\'s words what it departs from and when it goes out; the line drawn carries the row\'s id', () => {
    const file = JSON.parse(readFileSync(resolve(ROOT, 'src/scenes', UNIT, 'parts.json'), 'utf8')) as { parts: { id: string; name: string; method: string; state: string; madeOf: { by: string; files: string[] } }[] };
    const rows = file.parts.filter((r) => r.id === orderPart.part);
    expect(rows).toEqual([{ id: orderPart.part, name: orderPart.name, method: orderPart.method, state: 'stand-in', madeOf: { by: 'stand-in', files: [`src/scenes/${UNIT}/draw.ts`] } }]);
    for (const said of ['STAND-IN at 4', 'departs from the interface sentence', 'out when the built murals read or if the project\'s owner says no']) expect(rows[0].name).toContain(said);
    expect(rows[0].method).toBe('Words in the world');
    const { state } = lighting();
    expect(words(drawing.draw(slotOf<Lit>(state, UNIT), state.tick, world)).map((w) => w.id)).toEqual([orderPart.part]);
    // At rest nothing draws the part: the folder's list holds its row as a part of the unit's own (roots.test.ts).
    expect(words(drawing.draw(undefined, 0, world))).toEqual([]);
  });
});

// The deputy's note n4271 of Dec 11, 2026, point 1: "a stand-in never shows in another unit's picture". The mark
// `lit` is kept for the rest of the walk, and the line was drawn wherever the mark was: its start stood in the
// stills of the spider and of the escape, whose camera stands in this hall, 1 m from the stop at the murals.
// From here the line is drawn only in the state of the table the act that lights is done in; the mark is as it was.
describe('the line of the order is drawn only in the state the murals are lit in (note n4271)', () => {
  it('with the mark, of every state of the table the line is drawn in one: the state the lighting is done in', () => {
    const { state } = lighting();
    const lit = slotOf<Lit>(state, UNIT);
    expect(lit.at).toBe(row.from);
    expect(words(drawing.draw(lit, state.tick, world)).map((w) => w.id)).toEqual([orderPart.part]);
    const states = [...new Set(allActs(world.table).flatMap((r) => [r.from, r.to]))];
    expect(states.length).toBeGreaterThan(1);
    expect(states.filter((at) => words(drawing.draw({ ...lit, at }, state.tick, world)).length > 0)).toEqual([row.from]);
  });

  it('the stills of other units whose worlds are made past the lighting (spider.test, escape.test): the mark is there and no line is drawn', () => {
    const views = (JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { views: Record<string, { unit: string; state: { preset: string } }> }).views;
    for (const id of ['spider.test', 'escape.test']) {
      expect(views[id].unit, id).not.toBe(UNIT);
      const made = makeState(world, seed, views[id].state.preset);
      const slot = slotOf<Lit>(made, UNIT);
      expect(slot.lit, id).toBe(true);
      expect(slot.at, id).not.toBe(row.from);
      expect(words(drawing.draw(slot, made.tick, world)), id).toEqual([]);
    }
  });

  it('fails on a broken copy: without the mark the state of the lighting has no line either', () => {
    const { state } = lighting();
    const { lit: _lit, ...unlit } = slotOf<Lit>(state, UNIT);
    expect(unlit.at).toBe(row.from);
    expect(words(drawing.draw(unlit, state.tick, world))).toEqual([]);
  });
});

import { faultsOf, wordsForEyes } from '../../core/draw.ts';
import { facing } from '../../core/letters.ts';
import { turned } from '../../walk/geometry.ts';

describe('reading the lit order from lantern reach', () => {
  const reader: Words['at'] = [1.693925428225371, 1.65, -15.998222651919669];
  function litOrder(): Words {
    const { state } = lighting();
    return words(drawing.draw(slotOf<Lit>(state, UNIT), state.tick, world))[0];
  }

  it('keeps each painted turn and its direction, including the far ring on the right wall', () => {
    const line = litOrder();
    expect(line.text).toBe('1 under, 2 right wall far, 3 back right, 4 back left');
    const paint = muralPaint()!;
    expect(orderLine({ ...paint, signs: [...paint.signs].reverse() })).toBe(line.text.split(', ').reverse().join(', '));
    expect(line.capNearM).toBe(cfg.messages.readDistanceM);
  });

  it('fits both ends from top to bottom at the close pause, where fixed-size letters overflow', () => {
    const line = litOrder();
    const near = wordsForEyes(line, reader);
    const { right, up } = facing(line.at, reader);
    // The walker looks a little past a right turn from -z, pitched fifteen degrees up.
    const [fx, fz] = turned(0, -1, -91);
    const pitch = 15 * Math.PI / 180;
    const c = Math.cos(pitch), s = Math.sin(pitch);
    const { preview, captureFovDegrees } = cfg.formats;
    const tanX = Math.tan(captureFovDegrees * Math.PI / 360);
    const tanY = tanX * preview.height / preview.width;
    const fits = (w: Words): boolean => {
      const half = lineLengthM(w.text, w.letterHeightM) / 2;
      for (const end of [-half, half]) for (const edge of [-w.letterHeightM / 2, w.letterHeightM / 2]) {
        const [x, y, z] = w.at.map((v, i) => v - reader[i] + right[i] * end + up[i] * edge);
        const forward = x * fx + z * fz;
        const depth = forward * c + y * s;
        if (!(depth > 0 && Math.abs(-x * fz + z * fx) < depth * tanX && Math.abs(y * c - forward * s) < depth * tanY)) return false;
      }
      return true;
    };
    expect(fits(line)).toBe(false);
    expect(fits(near)).toBe(true);
    const distance = Math.hypot(...line.at.map((v, i) => v - reader[i]));
    expect(near.letterHeightM).toBeGreaterThan(0);
    expect(near.letterHeightM).toBeLessThan(line.letterHeightM);
    const angular = near.letterHeightM / distance;
    expect(angular).toBeCloseTo(line.letterHeightM / cfg.messages.readDistanceM, 12);
    expect(angular * preview.width / (2 * tanX)).toBeGreaterThan(21);
  });

  it('only sizes the current picture, not the source, the nominal view or ordinary messages', () => {
    const line = litOrder();
    const original = { ...line, at: [...line.at] };
    const close = wordsForEyes(line, reader);
    expect(close).toEqual({ ...original, letterHeightM: close.letterHeightM });
    expect(close.at).toBe(line.at);
    expect(wordsForEyes(line, reader)).toEqual(close);
    expect(wordsForEyes(line, eyes)).toBe(line);
    expect(wordsForEyes(line, [line.at[0], line.at[1] + 2 * cfg.messages.readDistanceM, line.at[2]])).toBe(line);
    const { capNearM: _cap, ...ordinary } = line;
    expect(wordsForEyes(ordinary, reader)).toBe(ordinary);
    const centre = wordsForEyes(line, line.at);
    expect(centre.letterHeightM).toBeGreaterThan(0);
    expect(Number.isFinite(centre.letterHeightM)).toBe(true);
    expect(line).toEqual(original);
  });

  it('rejects a nonpositive or nonfinite near distance in the draw list', () => {
    const line = litOrder();
    expect(faultsOf([line], [UNIT])).toEqual([]);
    for (const capNearM of [0, -1, NaN, Infinity]) {
      expect(faultsOf([{ ...line, capNearM }], [UNIT])).toEqual([expect.stringContaining('capNearM')]);
    }
  });
});
