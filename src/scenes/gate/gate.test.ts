// The gate (src/scenes/gate/): what it draws against world/layout.json, its floors to the door and through it,
// the vines over the door, the stone disc, the socket and the round door at every state of the table, the acts
// the scene reports (cut, fit, turn, and the hands' letting go of a part-turned disc) and none of another folder, and the same frame from the same tick. And the
// round door in the escape (the lead's ruling of Dec 3, 2026, 3:18 AM MT): it follows the walker to its last
// gap, the gate reports the walker through it once, and it slams shut behind him for good.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { faultsOf, standInsOf, type BuiltModel, type DrawList } from '../../core/draw.ts';
import { HINTS, HintWatch, type Hints } from '../../core/hint-line.ts';
import { settle } from '../../hands/slot.ts';
import { HANDS, handsOf, type HandName } from '../../hands/shapes.ts';
import { gatherSystems } from '../../walk/systems.ts';
import { areaOf, buildOf, partOf, pointAt, shapeOf, solidOf, thingOf } from '../area.ts';
import { cutBuildOf, cutRow } from '../cut.ts';
import { PIECES } from '../boardwalk/models.ts';
import { standInOf, stillStandIns } from '../standins.ts';
import { reachAt } from '../reach.ts';
import { makeState, makeWorld, movingOf, stillInputs } from '../../walk/state.ts';
import { step as moveTool } from '../../walk/step.ts';
import { allActs } from '../../walk/table.ts';
import { systems } from '../systems.ts';
import { actsIn, bladeHand, builtByCode, builtSheetsOf, cutFaults, drawn, fallTicks, farFrom, handAt, lastStateOf, layoutFaults, pathFaults, pathOf, refusedIn, ROOT, SEED, sources, stateIn, swing, tableBefore, tableIn, tick, walkTo, wayStates, world } from '../../../tests/scenes/checks.ts';
import type { TickEvent, TickInputs, Vec3, World, WorldState } from '../../walk/contract.ts';
import { bake as stoneBake, stoneOf } from './stone.ts';
import { pieces as vinePieces, vinesOf } from './vines.ts';
import { PUBLIC_DIR } from '../../core/public-dir.ts';
import { discBuilt } from './draw.ts';
import { cutToPaths, gatherConfigPaths, pathsForFolders } from '../../build/page-cut.ts';
import { turnedBy } from '../../walk/geometry.ts';
import { pointsOf, readGlb } from '../../../tests/scenes/glb.ts';
import { discSize } from './system.ts';
import { UNIT, closedShareAt, discRows, doorState, gapPoint, insideM, isThrough, rollTicks, shutRows, slamTicks, socketShape, system, type GateBuild, type GateSlot } from './system.ts';

const slotOf = (state: WorldState) => state.slots[UNIT] as GateSlot;
const modelsOf = (list: DrawList): BuiltModel[] => list.filter((t): t is BuiltModel => t.is === 'model');
const json = <T>(...path: string[]): T => JSON.parse(readFileSync(resolve(ROOT, ...path), 'utf8')) as T;
interface PartsRow { id: string; name: string; method: string; state: string; madeOf: { by: string; files: string[]; script?: { branch: string; commit: string; path: string } } }
const partsOf = json<{ tools: { parts: { madeBy: Record<string, string[]>; scriptMade: string; file: string } } }>('config', 'showcase.json').tools.parts;
const made = builtByCode();
const partsFile = json<{ unit: string; parts: PartsRow[] }>('src', 'scenes', UNIT, partsOf.file);
const door = thingOf(sources, UNIT, 'door');
const part = partOf(UNIT, door.name);
/** The parts whose made files are drawn while their row's word waits for the lead's look. None now: the round door left the set in the batch that landed its new take by its script (the deputy's notes n4118 and n4126 of Dec 11, 2026). The look that the lead's note n2940 of Dec 5, 2026, 6:01 AM MT, point 3, names for the door is put off to the quality pass by lead-0630 and the lead's mail of Dec 11, 2026, 6:42 AM MT (its term 5): owed, not waived. */
const wordWaits = new Set<string>();
const travel = door.travel as number[];
const { fit, turn, letGo } = discRows(world);
const socket = socketShape(sources).centre;
const front = socket[2] + (door.size as number[])[2];
const { through, follows, shut } = shutRows(world);
const shutBuild = buildOf<GateBuild>(sources, UNIT).shut;
const jamb = solidOf(areaOf(sources, UNIT), shutBuild.jamb);
/** How far from its rest the door stands at its last gap: the gap's width from the face of the jamb to the door's edge. */
const gapOff = jamb.centre[0] + (jamb.size as number[])[0] / 2 + shutBuild.gapM - (door.centre[0] - (door.size as number[])[0] / 2);
const body = sources.config.walk.bodyWidthM;
/** Just inside the door and just outside it, on the line through the gap: the body clear of the door by a hand's breadth. */
const clear = (door.size as number[])[2] / 2 + body / 2 + body / 4;
const doorOf = (state: WorldState, of: World = world) => doorState(state.slots[UNIT] as GateSlot, of);
/** A state with the table handed over as it stands in another of its states: the walker stays where he is. */
const handed = (state: WorldState, stateId: string): WorldState => ({ ...state, walker: { ...state.walker, table: tableIn(stateId) } });

/** Both hands at the socket, a hand's breadth either side of its centre, the line between them turned by `deg`. */
function atSocket(state: WorldState, deg: number, grip: boolean, hands: ('main' | 'other')[] = ['main', 'other']): TickInputs {
  const r = ((door.size as number[])[0] / 2) * 0.1;
  const rad = (deg * Math.PI) / 180;
  const at = (sign: number): Vec3 => [socket[0] + sign * r * Math.cos(rad), socket[1] + sign * r * Math.sin(rad), front];
  let inputs: TickInputs = { ...stillInputs(world), grip: { main: grip && hands.includes('main'), other: grip && hands.includes('other') } };
  if (hands.includes('main')) inputs = handAt(state, 'main', at(-1), inputs);
  if (hands.includes('other')) inputs = handAt(state, 'other', at(1), inputs);
  return inputs;
}

/** Grips the disc at the socket with both hands and turns it by `toDeg`, a few degrees a tick. */
function turnDisc(state: WorldState, toDeg: number, events: TickEvent[], hands: ('main' | 'other')[] = ['main', 'other']): WorldState {
  let now = state;
  const stepDeg = Math.sign(toDeg) * 5;
  for (let deg = 0; Math.abs(deg) <= Math.abs(toDeg); deg += stepDeg) now = tick(now, atSocket(now, deg, true, hands), events);
  return tick(now, atSocket(now, toDeg, false, hands), events);
}

describe('the gate', () => {
  it('draws every thing of its area of the layout at its size and place, as a stand-in under its part id or, where a model is built for it, as that model and no stand-in beside it; and with them the built dressing, which stands for none of them', () => {
    const list = drawn(UNIT, makeState(world, SEED, UNIT));
    const models = modelsOf(list);
    expect(faultsOf(list, Object.keys(sources.config.units))).toEqual([]);
    expect(models.length).toBeGreaterThan(0);
    expect(models.every((m) => m.unit === UNIT && m.standIn === partsFile.parts.some((row) => row.id === m.part && row.state === Object.keys(partsOf.madeBy)[0]))).toBe(true);
    expect(standInsOf(list).filter((s) => models.some((m) => m.part === s.part)).map((s) => s.part)).toEqual([]);
    // The things of the layout a model is built for: a tree and nothing else (the roof tree; `models.test.ts` holds
    // its model to the layout's cylinder). Its stand-in is made here, to count it among the things of the layout
    // at its size and place; the scene draws the model in its stead.
    const built = areaOf(sources, UNIT).solids.filter((solid) => models.some((m) => m.part === partOf(UNIT, solid.name)));
    // And the stone the bake laid (./stone.ts; `stone.test.ts` holds each file to its thing's box).
    const stone = new Set(stoneOf(sources).map((m) => m.part));
    expect(stone.size).toBeGreaterThan(0);
    // And the vines over the door, in their made files (./vines.ts; `vines.test.ts` holds them to the thing's box).
    const vines = new Set(vinesOf(sources).map((m) => m.part));
    expect(vines.size).toBe(1);
    expect(built.filter((solid) => !stone.has(partOf(UNIT, solid.name)) && !vines.has(partOf(UNIT, solid.name))).map((solid) => solid.kind)).toEqual(['tree']);
    expect(layoutFaults(UNIT, [...standInsOf(list), ...built.map((solid) => standInOf(UNIT, solid))])).toEqual([]);
    // And no thing of the layout is left out without a model: the stand-ins alone lack exactly those.
    expect(layoutFaults(UNIT, standInsOf(list)).length).toBe(built.length);
  });

  it('lists in parts.json every part it draws: a model as built by the script of the bake, with its files; the rest as stand-ins under a heading of the kit', () => {
    const lists = wayStates().map((s) => drawn(UNIT, stateIn(UNIT, s)));
    const models = lists.flatMap(modelsOf);
    const standIns = new Set(lists.flatMap((list) => standInsOf(list).map((t) => t.part)));
    const wholeStandIns = new Set(lists.flatMap((list) => standInsOf(list).filter((t) => t.piece === undefined).map((t) => t.part)));
    const headings = new Set([...readFileSync(resolve(ROOT, 'kit', '03-METHOD.md'), 'utf8').matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1].trim()));
    const ids = partsFile.parts.map((p) => p.id);
    // The one exception to a row that reads built with no made file (the lead's ruling of Dec 11, 2026, 12:13 AM MT, on ruling W3): a row whose part is
    // drawn as a built sheet of water and nowhere as a stand-in, decided with the scenes check's own helper of ruling W3 (builtSheetsOf).
    const builtAlone = [...new Set(lists.flatMap((list) => builtSheetsOf(list).map((t) => t.part)))].filter((id) => !standIns.has(id)).sort();
    const builtStates = Object.keys(partsOf.madeBy).filter((state) => partsOf.madeBy[state].includes(partsOf.scriptMade));
    /** The rows with no made file that read built or name a script, but for the admitted: what the loop's last branch holds, as a list. */
    const builtWithNoFile = (rows: PartsRow[], admitted: readonly string[] = builtAlone): string[] => rows.filter((row) => !models.some((m) => m.part === row.id) && !admitted.includes(row.id) && (builtStates.includes(row.state) || row.madeOf.script !== undefined)).map((row) => row.id);
    /** The faults of a row whose made files are drawn while its word waits: what the loop's first branch holds, as a list, for a live row and for a specimen alike. */
    const waitingFaults = (row: PartsRow, files: readonly string[]): string[] => [
      ...(wholeStandIns.has(row.id) ? [`${row.id} is a model and a stand-in`] : []),
      ...files.filter((f) => !row.madeOf.files.includes(f)).map((f) => `${row.id} does not name ${f}`),
      ...(builtStates.includes(row.state) ? [`${row.id} is called ${row.state} on no word`] : []),
      ...(row.madeOf.script !== undefined ? [`${row.id} is given a script`] : []),
    ];
    const filesOf = (id: string): string[] => [...new Set(models.filter((m) => m.part === id).map((m) => m.file))];
    expect(partsFile.unit).toBe(UNIT);
    expect(new Set(ids).size).toBe(ids.length);
    for (const row of partsFile.parts) {
      const files = [...new Set(models.filter((m) => m.part === row.id).map((m) => m.file))];
      expect(row.id.startsWith(`${UNIT}.`) && !/\s/.test(row.id), row.id).toBe(true);
      expect(headings.has(row.method), `${row.id}: ${row.method}`).toBe(true);
      expect(row.name, row.id).toBeTruthy();
      expect(row.madeOf.files.length, row.id).toBeGreaterThan(0);
      expect(row.madeOf.files.filter((f) => !existsSync(resolve(ROOT, f))), row.id).toEqual([]);
      expect(partsOf.madeBy[row.state], `${row.id}: ${row.state}`).toContain(row.madeOf.by);
      if (files.length && wordWaits.has(row.id)) {
        // The thing in pieces (the vines over the door) and the front's dressing (the roots and the moss over the tiers): its made files are laid and drawn, and its row's word waits for the lead's look
        // (the lead's note n2630 of Dec 4, 2026, 8:10 PM MT, point 1): it reads a stand-in, names the files the page draws, and names no script.
        // (The stone disc in the door's seat is the hands' built file under the hands' own part, ./draw.ts, discBuilt: it is no piece of the door's part; the whole thing is what has no stand-in.)
        expect(wholeStandIns.has(row.id), `${row.id} is a model and a stand-in`).toBe(false);
        expect(files.filter((f) => !row.madeOf.files.includes(f)), row.id).toEqual([]);
        expect(Object.keys(partsOf.madeBy).filter((state) => partsOf.madeBy[state].includes(partsOf.scriptMade)), row.id).not.toContain(row.state);
        expect(row.madeOf.script, row.id).toBeUndefined();
        expect(waitingFaults(row, files), row.id).toEqual([]);
      } else if (files.length) {
        expect(row.madeOf.by, row.id).toBe(partsOf.scriptMade);
        expect(standIns.has(row.id), `${row.id} is a model and a stand-in`).toBe(false);
        expect(files.filter((f) => !row.madeOf.files.includes(f)), row.id).toEqual([]);
        expect(row.madeOf.script?.branch, row.id).toBeTruthy();
        expect(row.madeOf.script?.path, row.id).toBeTruthy();
        expect(row.madeOf.script?.commit ?? '', row.id).toMatch(/^[0-9a-f]{7,40}$/);
      } else if (builtAlone.includes(row.id)) {
        // The exception: drawn as a built sheet of water and nowhere as a stand-in, the row reads built, by code, and names no script. A first pass, unjudged.
        expect([row.state, row.madeOf.by], row.id).toEqual([made.state, made.by]);
        expect(row.madeOf.script, row.id).toBeUndefined();
      } else {
        expect(standIns.has(row.id), `${row.id} is in parts.json and is never drawn`).toBe(true);
        expect(Object.keys(partsOf.madeBy).filter((state) => partsOf.madeBy[state].includes(partsOf.scriptMade)), row.id).not.toContain(row.state);
        expect(row.madeOf.script, row.id).toBeUndefined();
      }
    }
    // While a live row of this room waits with its made files drawn, the case keeps it. Only where none waits does it make its specimen: a built row of this room
    // turned back to waiting on a copy in memory, never in the register file, and held by the same function as a live row (the lead's word of Dec 11, 2026,
    // 6:42 AM MT, term 1): no skip, no second path. And the negatives stay (term 2): a waiting row called built on no word, a waiting row given a script,
    // a waiting row that does not name a file the page draws for it.
    const waits = Object.keys(partsOf.madeBy)[0];
    const live = partsFile.parts.find((row) => wordWaits.has(row.id) && filesOf(row.id).length > 0);
    const turned = partsFile.parts.find((row) => !wordWaits.has(row.id) && filesOf(row.id).length > 0 && builtStates.includes(row.state) && row.madeOf.script !== undefined)!;
    expect(turned).toBeDefined();
    const specimen: PartsRow = live ?? { ...turned, state: waits, madeOf: { by: partsOf.madeBy[waits][0], files: turned.madeOf.files } };
    const specimenFiles = filesOf(specimen.id);
    expect(partsFile.parts.includes(specimen)).toBe(live !== undefined);
    expect(specimenFiles.length).toBeGreaterThan(0);
    expect([specimen.state, partsOf.madeBy[specimen.state].includes(specimen.madeOf.by)], specimen.id).toEqual([waits, true]);
    expect(waitingFaults(specimen, specimenFiles), specimen.id).toEqual([]);
    expect(waitingFaults({ ...specimen, state: turned.state }, specimenFiles)).toEqual([`${specimen.id} is called ${turned.state} on no word`]);
    expect(waitingFaults({ ...specimen, madeOf: { ...specimen.madeOf, script: turned.madeOf.script } }, specimenFiles)).toEqual([`${specimen.id} is given a script`]);
    expect(waitingFaults({ ...specimen, madeOf: { ...specimen.madeOf, files: specimen.madeOf.files.filter((f) => !specimenFiles.includes(f)) } }, specimenFiles)).toEqual(specimenFiles.map((f) => `${specimen.id} does not name ${f}`));
    // The exception is the unit's waters and no other row. A row with no made file that is no such water, made to read built, is caught: a water's own
    // row under an id the unit draws nothing for. And with the exception withheld each water's row, reading built, is caught.
    expect(builtAlone).toEqual(stillStandIns(sources, UNIT).filter((t) => t.shape.kind === 'water').map((t) => t.part).sort());
    expect(builtAlone.length).toBeGreaterThan(0);
    expect(builtWithNoFile(partsFile.parts)).toEqual([]);
    const stranger = { ...partsFile.parts.find((row) => row.id === builtAlone[0])!, id: `${UNIT}.no-thing-of-the-layout` };
    expect(builtWithNoFile([...partsFile.parts, stranger])).toEqual([stranger.id]);
    expect(builtWithNoFile(partsFile.parts, []).sort()).toEqual(builtAlone);
    // The stone disc in the door's seat is the hands' thing, drawn from the hands' built file under the hands' own part id (./draw.ts, discBuilt): its row stands in the hands' list of parts, not in this folder's.
    // It is the disc and no other thing of the hands (the lead's word of Dec 9, 2026, 12:23 AM MT, point 1 c): its id among the hands' things is written here once; the unit and the file are the config's.
    const DISC = 'disc';
    const named = json<{ tools: { parts: { handsUnit: string } }; hands: { build: { toolModels: Record<string, string> } } }>('config', 'showcase.json');
    const lent = discBuilt(sources);
    expect(lent).not.toBeNull();
    expect(json<{ parts: { id: string }[] }>('src', lent!.unit, partsOf.file).parts.map((p) => p.id)).toContain(lent!.part);
    expect(lent).toEqual({ part: `${named.tools.parts.handsUnit}.${DISC}`, unit: named.tools.parts.handsUnit, file: `${PUBLIC_DIR}/${named.hands.build.toolModels[DISC]}` });
    expect(models.filter((m) => m.part === lent!.part).every((m) => m.unit === lent!.unit && m.standIn === false && m.file === lent!.file && existsSync(resolve(ROOT, m.file)))).toBe(true);
    // And no stand-in is drawn under the lent part at any state (point 1 a).
    expect(standIns.has(lent!.part)).toBe(false);
    expect([...new Set([...models.map((m) => m.part), ...standIns])].filter((part) => part !== lent!.part && !ids.includes(part))).toEqual([]);
  });

  // The page carries the config cut to the keys the folders list (src/build/page-cut.ts), and the cases above read the whole config: a disc found in the whole config alone is no disc on the page (the lead's word of Dec 9, 2026, 1:32 AM MT).
  const named = json<unknown>('config', 'showcase.json');
  it('hands the built disc back from the config as the page carries it (cut to the keys the folders list)', async () => {
    const cut = cutToPaths(named, pathsForFolders(await gatherConfigPaths(ROOT)));
    const onPage = discBuilt({ ...sources, config: cut as never });
    expect(onPage).not.toBeNull();
    expect(onPage).toEqual(discBuilt(sources));
  });

  // The pose of the built disc in the door (the lead's word of Dec 9, 2026, 2:00 AM MT): its carved face looks out of the door toward the forecourt, and it is there as wide and as thick as the disc of the layout.
  // It is read from the file's own points, each turned as the drawn model's pose turns it, and no axis of the file is named here: the carved face is the one whose points lie at more heights than the other's, and the other is flat (one height).
  it('poses the built disc with its carved face out of the door toward the forecourt, as wide and as thick as the disc of the layout, at every state that has it', () => {
    const lent = discBuilt(sources)!;
    const glb = readGlb(resolve(ROOT, lent.file));
    const hung = new Set((glb.json.nodes ?? []).flatMap((node) => node.children ?? []));
    const points = (glb.json.nodes ?? []).flatMap((node, i) => (hung.has(i) ? [] : pointsOf(glb, node.name ?? '')));
    const { acrossM, thickM } = discSize(sources);
    const mm = (v: number): number => Math.round(v * 1000) / 1000;
    // Outward along each line of the layout: below zero is outside the door (./system.ts, insideM), where the forecourt lies. The one line that leads out is the door's line through.
    const outward = [0, 1, 2].map((k) => -Math.sign(insideM(sources, door.centre.map((v, j) => v + (j === k ? 1 : 0)))) || 0);
    const through = outward.findIndex((v) => v !== 0);
    const posed: Record<string, unknown> = {};
    const wanted: Record<string, unknown> = {};
    for (const stateId of wayStates()) {
      const state = stateIn(UNIT, stateId);
      if (slotOf(state).disc !== 'none') wanted[stateId] = { across: [acrossM, acrossM], through: thickM, heightsOfTheFaceIn: 1, moreHeightsOut: true };
      for (const disc of modelsOf(drawn(UNIT, state)).filter((m) => m.file === lent.file)) {
        const turned = points.map((p) => turnedBy([p[0], p[1], p[2]], disc.pose.q));
        const size = [0, 1, 2].map((k) => mm(turned.reduce((most, p) => Math.max(most, p[k]), -Infinity) - turned.reduce((least, p) => Math.min(least, p[k]), Infinity)));
        // A point's height toward the outside, from the file's middle, to a tenth of a millimetre: counted over the middle of each face (nearer the line through than half the way to the rim), where the rounded edge has no points.
        const middle = turned.filter((p) => Math.hypot(...p.filter((_, k) => k !== through)) < acrossM / 4);
        const heights = (out: boolean): number => new Set(middle.map((p) => Math.round(p[through] * outward[through] * 1e4)).filter((h) => (out ? h > 0 : h < 0))).size;
        posed[stateId] = { across: size.filter((_, k) => k !== through), through: size[through], heightsOfTheFaceIn: heights(false), moreHeightsOut: heights(true) > heights(false) };
      }
    }
    expect(posed).toEqual(wanted);
  });

  it('holds the walker on its floors from the forecourt through the open door, and stops him at the door while it is shut', () => {
    const open = stateIn(UNIT, lastStateOf(UNIT));
    expect(pathFaults(open, [pointAt(sources, UNIT, -1), ...pathOf(UNIT)])).toEqual([]);
    const shut = pathFaults(stateIn(UNIT, turn.from), pathOf(UNIT));
    expect(shut.length).toBe(1);
    expect(shut[0]).toMatch(/does not reach/);
  });

  it('has the vines whole before the cut and cut from it on, at every state the route stands in', () => {
    // The vines are made files (./vines.ts): the one piece the state names is drawn, and no other and no stand-in.
    const standing = (things: DrawList, cut: boolean) => things.length === 1 && things[0].is === 'model' && things[0].piece === (cut ? PIECES.cut : PIECES.whole);
    expect(cutFaults(UNIT, (slot) => (slot as GateSlot).vines, standing)).toEqual([]);
  });

  it('hands over nothing to do at the socket while the walker is on the way back for the disc', () => {
    // The states of the way back: where the table leads from the socket other than by the fit, until it is at the socket again.
    const acts = allActs(world.table);
    const back: string[] = [];
    const open = acts.filter((a) => a.from === fit.from && a.id !== fit.id && a.to !== fit.from).map((a) => a.to);
    while (open.length > 0) {
      const id = open.pop() as string;
      if (id === fit.from || back.includes(id)) continue;
      back.push(id);
      open.push(...acts.filter((a) => a.from === id).map((a) => a.to));
    }
    expect(back.length).toBeGreaterThan(0);
    expect(back).not.toContain(fit.to);
    const before = tableIn(fit.from);
    const without = { ...before, tools: { ...before.tools, [fit.thing as string]: 'found' as const } };
    for (const stateId of back) {
      const state = stateIn(UNIT, { ...without, at: stateId });
      expect(slotOf(state).disc, stateId).toBe('none');
      expect(doorOf(state).stands, stateId).toBe('shut');
      expect(reachAt(world, state).filter((r) => r.unit === UNIT && r.part === part), stateId).toEqual([]);
    }
    // At the socket again, with or without it: the fit is what a hand does there.
    expect(reachAt(world, stateIn(UNIT, without)).filter((r) => r.unit === UNIT && r.part === part).map((r) => `${r.verb} ${r.thing} ${r.by}`)).toEqual([`${fit.verb} ${fit.thing} scene`]);
  });

  it('has the disc, the socket and the door as the table says, at every state the route stands in', () => {
    const way = wayStates();
    const seen = new Set<string>();
    way.forEach((stateId, i) => {
      const wanted = i >= way.indexOf(turn.to) ? 'home' : i >= way.indexOf(fit.to) ? 'fitted' : 'none';
      seen.add(wanted);
      const state = stateIn(UNIT, stateId);
      expect(slotOf(state).disc, stateId).toBe(wanted);
      // In the escape the door is the gate's too: at its last gap for a walker who stands outside, and shut once he is through.
      const by = shut.has(stateId) ? [0, 0, 0] : stateId === follows ? [gapOff, 0, 0] : wanted === 'home' ? travel : [0, 0, 0];
      const centre = door.centre.map((v, k) => v + by[k]);
      expect(doorOf(state).stands, stateId).toBe(shut.has(stateId) ? 'shut for good' : stateId === follows ? 'at the last gap' : wanted === 'home' ? 'aside' : 'shut');
      expect(doorOf(state).offset, stateId).toEqual(by);
      // The door: drawn once at its place, as its made file moved by its way (./stone.ts) and with no grey stand-in of the whole door, and solid there for the walk.
      const things = standInsOf(drawn(UNIT, state)).filter((t) => t.part === part);
      expect(things.filter((t) => t.piece === undefined).length, stateId).toBe(0);
      const whole = modelsOf(drawn(UNIT, state)).filter((t) => t.part === part);
      expect(whole.length, stateId).toBe(1);
      expect(whole[0].pose.p, stateId).toEqual(by);
      const solid = movingOf(world, state).filter((m) => m.system === UNIT).flatMap((m) => m.moving.shapes).filter((s) => s.id === part);
      expect(solid.length, stateId).toBe(1);
      expect(solid[0].solid, stateId).toBe(true);
      expect(solid[0].shape.centre, stateId).toEqual(centre);
      expect({ ...solid[0].shape, centre: door.centre }, stateId).toEqual(shapeOf(door));
      // The disc: in the door once it is fitted, and it goes with the door: the hands' built file under the hands' own part (./draw.ts, discBuilt), and no grey cylinder of it under the door's part.
      // It is found by its part or by its file (the lead's word of Dec 9, 2026, 12:23 AM MT, point 1 b), and each thing found is held to the part, the unit, the file and to being no stand-in.
      const lent = discBuilt(sources)!;
      const disc = drawn(UNIT, state).flatMap((t) => (t.is !== 'words' && (t.part === lent.part || (t.is === 'model' && t.file === lent.file)) ? [t] : []));
      expect(things.filter((t) => t.piece === 'disc').length, stateId).toBe(0);
      for (const found of disc) expect(found, stateId).toMatchObject({ is: 'model', part: lent.part, unit: lent.unit, standIn: false, file: lent.file });
      expect(disc.length, stateId).toBe(wanted === 'none' ? 0 : 1);
      if (disc.length) expect([disc[0].pose.p[0], disc[0].pose.p[1]], stateId).toEqual([centre[0], centre[1]]);
      // What a hand can do at the socket: fit it where the fit leads from, turn it where the turn leads from, and
      // nothing in any other state (on the way back for the disc, behind the open door); each the scene's to report.
      const reach = reachAt(world, state).filter((r) => r.unit === UNIT && r.part === part);
      expect(reach.map((r) => `${r.verb} ${r.thing} ${r.by}`), stateId).toEqual(stateId === fit.from ? [`${fit.verb} ${fit.thing} scene`] : stateId === turn.from ? [`${turn.verb} ${turn.thing} scene`] : []);
      if (stateId === fit.from) expect(wanted).toBe('none');
      if (stateId === turn.from) expect(wanted).toBe('fitted');
    });
    expect([...seen].sort()).toEqual(['fitted', 'home', 'none']);
  });

  it('cuts the vines by the swings of the hand that holds the machete, and reports the cut once', () => {
    const { row } = cutRow(world, UNIT);
    const build = cutBuildOf(sources, UNIT);
    const start = stateIn(UNIT, tableBefore(row.id));
    const events: TickEvent[] = [];
    const almost = swing(start, UNIT, bladeHand(UNIT), build.swings - 1, events);
    expect(slotOf(almost).vines).toMatchObject({ cut: false, swings: build.swings - 1 });
    expect(actsIn(events)).toEqual([]);
    const cut = swing(almost, UNIT, bladeHand(UNIT), 3, events);
    expect(slotOf(cut).vines.cut).toBe(true);
    expect(actsIn(events)).toEqual([row.id]);
  });

  it('fits the disc when the hands that hold it let go of it at the socket, and reports the fit once and no act of the hands', () => {
    const start = stateIn(UNIT, tableBefore(fit.id));
    expect(slotOf(start).disc).toBe('none');
    const events: TickEvent[] = [];
    // Let go away from the socket: nothing is fitted.
    let away = tick(start, { ...stillInputs(world), grip: { main: true, other: true } }, events);
    away = tick(away, stillInputs(world), events);
    expect(slotOf(away).disc).toBe('none');
    // Held at the socket and not let go: nothing is fitted.
    let held = tick(start, atSocket(start, 0, true), events);
    held = tick(held, atSocket(held, 0, true), events);
    expect(slotOf(held).disc).toBe('none');
    expect(actsIn(events)).toEqual([]);
    let fitted = tick(held, atSocket(held, 0, false), events);
    for (let i = 0; i < 5; i++) fitted = tick(fitted, atSocket(fitted, 0, i % 2 === 0), events);
    expect(slotOf(fitted).disc).toBe('fitted');
    expect(fitted.walker.table.at).toBe(fit.to);
    expect(actsIn(events)).toEqual([fit.id]);
  });

  for (const tool of ['machete', 'lantern']) {
    for (const dropped of [false, true]) {
      for (const direction of [-1, 1]) {
        it('resumes the same turn (' + direction + ') after stowing the ' + (dropped ? 'dropped ' : 'held ') + tool, () => {
          let state = stateIn(UNIT, tableBefore(turn.id));
          const events: TickEvent[] = [];
          const release = letGo!;
          const home = buildOf<GateBuild>(sources, UNIT).disc.turnHomeDeg;
          expect(turn.needs?.riding).toContain(tool);
          // Keep the live grip and gate slot. Only the table handles the tool in this scene harness.
          const move = (verb: 'hold' | 'set down' | 'pick up' | 'stow') => {
            const result = moveTool(world.table, state.walker.table, { verb, thing: tool });
            expect(result.ok, result.why).toBe(true);
            state = { ...state, walker: { ...state.walker, table: result.walker } };
          };
          const grip = (deg: number) => { state = tick(state, atSocket(state, direction * deg, true), events); };
          const checkRelease = () => {
            const cues = events.flatMap((e) => e.kind === 'cue' && e.from === release.id ? [[e.cue, e.p]] : []);
            expect(cues).toEqual(release.cues.map((cue) => [cue, socket]));
          };

          grip(0);
          grip(60);
          const angle = slotOf(state).turnedDeg;
          expect(angle).toBeCloseTo(direction * 60, 6);
          // First interrupt a turn, then a fresh grip at rest on that same partial turn.
          for (const moving of [true, false]) {
            if (!moving) grip(0);
            expect(slotOf(state).handsDeg).not.toBeNull();
            expect(slotOf(state).turning).toBe(moving);
            move('hold');
            if (dropped) move('set down');
            expect(state.walker.table.tools[tool]).toBe(dropped ? 'down' : 'hand');
            grip(120);
            const resting = { disc: 'fitted', turnedDeg: angle, handsDeg: null, turning: false, rolledTicks: 0 };
            expect(slotOf(state)).toMatchObject(resting);
            expect(actsIn(events)).toEqual([release.id]);
            checkRelease();
            state = turnDisc(state, direction * 120, events);
            expect(slotOf(state)).toMatchObject(resting);
            expect(state.walker.table.at).toBe(turn.from);
            expect(actsIn(events)).toEqual([release.id]);
            expect(refusedIn(events)).toEqual([]);
            checkRelease();
            if (dropped) move('pick up');
            move('stow');
            expect(state.walker.table.tools[tool]).toBe('rides');
          }

          grip(0);
          expect(slotOf(state).turnedDeg).toBe(angle);
          grip(home - 60 - 5);
          expect(slotOf(state).turnedDeg).toBeCloseTo(direction * (home - 5), 6);
          grip(home - 60 + 5);
          expect(slotOf(state)).toMatchObject({ disc: 'home', turnedDeg: direction * home, rolledTicks: 0 });
          expect(state.walker.table.at).toBe(turn.to);
          expect(actsIn(events)).toEqual([release.id, turn.id]);
          const total = rollTicks(world);
          for (let i = 0; i < total; i++) state = tick(state, stillInputs(world), events);
          expect(slotOf(state).rolledTicks).toBe(total);
          expect(doorOf(state)).toMatchObject({ stands: 'aside', offset: travel });
          const path = pathOf(UNIT);
          const end = path[path.length - 1];
          expect(farFrom(walkTo(state, end, { events }), end)).toBeLessThan(0.06);
          expect(actsIn(events).filter((id) => id === release.id || id === turn.id)).toEqual([release.id, turn.id]);
          expect(refusedIn(events)).toEqual([]);
          checkRelease();
        });
      }
    }
  }

  describe('two palms on the fitted disc', () => {
    const of = makeWorld(sources, [...systems, ...gatherSystems().filter((s) => s.name === HANDS)]);
    const home = buildOf<GateBuild>(sources, UNIT).disc.turnHomeDeg;
    const take = of.table.free.find((row) => row.verb === 'pick up' && row.thing === 'stone')!;
    const stoneOfHand = (state: WorldState) => handsOf(state).stones!.stones.find((s) => s.unit === 'boardwalk')!;

    // Put one loose stone in reach of either palm, or inject an interruption while
    // turning. The positions are synthetic; both systems and the grip edges are real.
    function withStone(state: WorldState, held?: HandName): WorldState {
      const slot = handsOf(state), part = slot.stones!, stone = stoneOfHand(state);
      const at: Vec3 = [socket[0], socket[1], front];
      const placed = held ? { ...stone, is: 'held' as const, hand: held, at: state.walker.hands[held].p } : { ...stone, at };
      const stones = { ...part, stones: part.stones.map((s) => s === stone ? placed : s) };
      return { ...state, slots: { ...state.slots, [HANDS]: { ...slot, stones } } };
    }

    const start = () => stateIn(UNIT, tableBefore(turn.id), of);
    const discAndStone = (events: TickEvent[]) => actsIn(events).filter((id) => [take.id, turn.id, letGo!.id].includes(id));

    it('uses a closing pair once, at the socket, not also for a loose pickup', () => {
      const events: TickEvent[] = [];
      let state = withStone(start());
      for (const deg of [0, home - 5, home + 5]) {
        state = tick(state, atSocket(state, deg, true), events, of);
        expect(stoneOfHand(state).is).toBe('lies');
      }
      expect(slotOf(state)).toMatchObject({ disc: 'home', turnedDeg: home, rolledTicks: 0 });
      expect(state.walker.table.at).toBe(turn.to);
      expect(discAndStone(events)).toEqual([turn.id]);
      expect(refusedIn(events)).toEqual([]);
    });

    for (const busy of ['main', 'other'] as const) {
      const sign = busy === 'main' ? 1 : -1;
      it('lets the ' + busy + ' hand take a stone alone, then waits for its release', () => {
        const events: TickEvent[] = [];
        let state = withStone(start());
        state = tick(state, atSocket(state, 0, true, [busy]), events, of);
        const grip = (deg: number, closed = true) => { state = tick(state, atSocket(state, sign * deg, closed), events, of); };
        for (const deg of [0, 60, home + 5, 0]) {
          grip(deg);
          expect(stoneOfHand(state)).toMatchObject({ is: 'held', hand: busy });
          expect(handsOf(state).hands[busy].holds).toBeNull();
          expect(slotOf(state)).toMatchObject({ disc: 'fitted', turnedDeg: 0, handsDeg: null, turning: false, rolledTicks: 0 });
          expect(state.walker.table.at).toBe(turn.from);
          expect(discAndStone(events)).toEqual([take.id]);
        }
        grip(0, false);
        expect(stoneOfHand(state)).toMatchObject({ is: 'flies', flownTicks: 0 });
        grip(0);
        expect(slotOf(state).handsDeg).not.toBeNull();
        grip(home - 5);
        expect(slotOf(state).turnedDeg).toBeCloseTo(sign * (home - 5), 6);
        grip(home + 5);
        expect(slotOf(state)).toMatchObject({ disc: 'home', turnedDeg: sign * home, rolledTicks: 0 });
        expect(state.walker.table.at).toBe(turn.to);
        expect(discAndStone(events)).toEqual([take.id, turn.id]);
        expect(refusedIn(events)).toEqual([]);
      });

      it('rests at the last angle once if the ' + busy + ' palm becomes occupied', () => {
        const events: TickEvent[] = [];
        let state = start();
        const grip = (deg: number, closed = true) => { state = tick(state, atSocket(state, sign * deg, closed), events, of); };
        grip(0);
        grip(60);
        const angle = slotOf(state).turnedDeg;
        expect(angle).toBeCloseTo(sign * 60, 6);
        state = withStone(state, busy);
        for (const deg of [home + 5, 120, 0]) {
          grip(deg);
          expect(slotOf(state)).toMatchObject({ disc: 'fitted', turnedDeg: angle, handsDeg: null, turning: false, rolledTicks: 0 });
          expect(discAndStone(events)).toEqual([letGo!.id]);
        }
        grip(0, false);
        grip(0);
        expect(slotOf(state).turnedDeg).toBe(angle);
        grip(home - 60 - 5);
        expect(slotOf(state).turnedDeg).toBeCloseTo(sign * (home - 5), 6);
        grip(home - 60 + 5);
        expect(slotOf(state)).toMatchObject({ disc: 'home', turnedDeg: sign * home, rolledTicks: 0 });
        expect(discAndStone(events)).toEqual([letGo!.id, turn.id]);
        const cues = events.flatMap((e) => e.kind === 'cue' && e.from === letGo!.id ? [[e.cue, e.p]] : []);
        expect(cues).toEqual(letGo!.cues.map((cue) => [cue, socket]));
        expect(refusedIn(events)).toEqual([]);
      });

      it('respects a prior claim on the ' + busy + ' closing grip for that tick alone', () => {
        const first = makeWorld(sources, [{
          name: 'prior-claim', make: () => null,
          step(slot, ctx) {
            if (ctx.gripped[busy]) ctx.claimedGrip![busy] = true;
            return slot;
          },
        }, ...systems]);
        const events: TickEvent[] = [];
        let state = stateIn(UNIT, tableBefore(turn.id), first);
        state = tick(state, atSocket(state, 0, true), events, first);
        expect(slotOf(state).handsDeg).toBeNull();
        state = tick(state, atSocket(state, 45, true), events, first);
        expect(slotOf(state).handsDeg).toBeCloseTo(45, 6);
        expect(slotOf(state).turnedDeg).toBe(0);
        expect(actsIn(events)).toEqual([]);
        expect(refusedIn(events)).toEqual([]);
      });
    }
  });

  it('turns the disc home with both hands, reports the turn once, and rolls the door aside by the ticks of the slot', () => {
    const start = stateIn(UNIT, tableBefore(turn.id));
    expect(slotOf(start).disc).toBe('fitted');
    const events: TickEvent[] = [];
    // One hand turns nothing; both hands short of home turn it and do not lock it.
    expect(slotOf(turnDisc(start, 180, events, ['main'])).turnedDeg).toBe(0);
    const short = turnDisc(start, 60, events);
    expect(slotOf(short)).toMatchObject({ disc: 'fitted' });
    expect(Math.abs(slotOf(short).turnedDeg)).toBeCloseTo(60, 6);
    expect(actsIn(events).filter((id) => id !== letGo?.id)).toEqual([]);
    // On from where it stands, to home.
    let home = turnDisc(short, 60, events);
    expect(slotOf(home).disc).toBe('home');
    expect(home.walker.table.at).toBe(turn.to);
    expect(actsIn(events).filter((id) => id !== letGo?.id)).toEqual([turn.id]);
    // The door rolls: part of the way after part of its ticks, all the way after all, and the walker goes through.
    const total = rollTicks(world);
    const offsetOf = (state: WorldState) => movingOf(world, state).filter((m) => m.system === UNIT).flatMap((m) => m.moving.shapes).find((s) => s.id === part)!.shape.centre[0] - door.centre[0];
    const rolled = slotOf(home).rolledTicks;
    expect(offsetOf(home)).toBeCloseTo((travel[0] * rolled) / total, 9);
    for (let i = rolled; i < Math.floor(total / 2); i++) home = tick(home, stillInputs(world), events);
    expect(offsetOf(home)).toBeCloseTo((travel[0] * Math.floor(total / 2)) / total, 9);
    for (let i = 0; i < total; i++) home = tick(home, stillInputs(world), events);
    expect(offsetOf(home)).toBeCloseTo(travel[0], 9);
    expect(slotOf(home).rolledTicks).toBe(total);
    const path = pathOf(UNIT);
    expect(farFrom(walkTo(home, path[path.length - 1], { events }), path[path.length - 1])).toBeLessThan(0.06);
    expect(actsIn(events).filter((id) => id !== turn.id && id !== letGo?.id && !id.startsWith(turn.to))).toEqual([]);
  });

  it('says once, at the socket and with its cue, that hands which turned the disc some way let go of it before it locks, and at no other letting go', () => {
    // The row is the table's: the act that changes no state, of the mechanism the turn sets off, in the state the turn starts from.
    expect(letGo).toBeDefined();
    const row = letGo as NonNullable<typeof letGo>;
    expect(row.holds).toEqual([turn.from]);
    expect(row.cues.length).toBeGreaterThan(0);
    const start = stateIn(UNIT, tableBefore(turn.id));
    const said = (events: TickEvent[]) => events.filter((e) => e.kind === 'cue' && e.from === row.id);
    // One hand on it turns nothing and lets go of nothing that moved.
    let events: TickEvent[] = [];
    turnDisc(start, 180, events, ['main']);
    expect(actsIn(events)).toEqual([]);
    // Both hands that grip it and do not turn it let go of a disc that never moved.
    events = [];
    let still = tick(start, atSocket(start, 0, true), events);
    for (let i = 0; i < 3; i++) still = tick(still, atSocket(still, 0, true), events);
    still = tick(still, atSocket(still, 0, false), events);
    expect(actsIn(events)).toEqual([]);
    expect(said(events)).toEqual([]);
    // Turned some way and let go: said once, in the tick the hands open, at the middle of the socket; the state stays, the disc rests where it was turned to.
    events = [];
    const short = turnDisc(start, 60, events);
    expect(actsIn(events)).toEqual([row.id]);
    expect(said(events).map((e) => (e.kind === 'cue' ? e.cue : ''))).toEqual(row.cues);
    for (const e of said(events)) expect(e.kind === 'cue' ? e.p : undefined).toEqual([socket[0], socket[1], socket[2]]);
    expect(short.walker.table.at).toBe(turn.from);
    expect(slotOf(short)).toMatchObject({ disc: 'fitted', turning: false, handsDeg: null });
    expect(Math.abs(slotOf(short).turnedDeg)).toBeCloseTo(60, 6);
    expect(refusedIn(events)).toEqual([]);
    // Not again while it rests, and not by hands that take hold of it again without turning it.
    events = [];
    let rests = short;
    for (let i = 0; i < 5; i++) rests = tick(rests, stillInputs(world), events);
    rests = tick(rests, atSocket(rests, 60, true), events);
    rests = tick(rests, atSocket(rests, 60, true), events);
    rests = tick(rests, atSocket(rests, 60, false), events);
    expect(actsIn(events)).toEqual([]);
    // Hands that slip off the socket while they turn it have let go as well.
    events = [];
    let slips = tick(rests, atSocket(rests, 60, true), events);
    slips = tick(slips, atSocket(slips, 70, true), events);
    slips = tick(slips, { ...stillInputs(world), grip: { main: true, other: true } }, events);
    slips = tick(slips, { ...stillInputs(world), grip: { main: true, other: true } }, events);
    expect(actsIn(events)).toEqual([row.id]);
    // Turned home, it locks: the turn is said, and the hands that open after it let go of a locked disc.
    events = [];
    const home = turnDisc(short, 60, events);
    expect(slotOf(home).disc).toBe('home');
    expect(actsIn(events)).toEqual([turn.id]);
    expect(said(events)).toEqual([]);
  });

  it('rolls the door shut after the walker in the escape: by where he is, to its last gap and never back', () => {
    // By the place alone: aside while he is far inside, at the last gap from where the config says, and between them in between.
    expect(closedShareAt(sources, gapPoint(sources, shutBuild.fromInsideM + 1))).toBe(0);
    expect(closedShareAt(sources, gapPoint(sources, shutBuild.fromInsideM))).toBe(0);
    expect(closedShareAt(sources, gapPoint(sources, (shutBuild.fromInsideM + shutBuild.atGapInsideM) / 2))).toBeCloseTo(0.5, 9);
    expect(closedShareAt(sources, gapPoint(sources, shutBuild.atGapInsideM))).toBe(1);
    expect(closedShareAt(sources, gapPoint(sources, -1))).toBe(1);
    expect(insideM(sources, gapPoint(sources, 3))).toBeCloseTo(3, 9);
    // Made at the state for a walker who stands at a place: the door stands where that place puts it.
    const base = stateIn(UNIT, follows);
    const madeAt = (byM: number) => doorState(system.make({ world, seed: SEED, preset: UNIT, table: base.walker.table, walker: { ...base.walker, feet: gapPoint(sources, byM) }, stream: () => { throw new Error('no stream is asked for'); } }), world);
    expect(madeAt(shutBuild.fromInsideM)).toMatchObject({ stands: 'rolling shut', offset: travel });
    expect(madeAt(shutBuild.fromInsideM).clearM).toBeCloseTo(shutBuild.gapM + travel[0] - gapOff, 9);
    const half = madeAt((shutBuild.fromInsideM + shutBuild.atGapInsideM) / 2);
    expect(half.stands).toBe('rolling shut');
    expect(half.offset[0]).toBeCloseTo((travel[0] + gapOff) / 2, 9);
    expect(madeAt(shutBuild.atGapInsideM)).toMatchObject({ stands: 'at the last gap', offset: [gapOff, 0, 0] });
    expect(madeAt(shutBuild.atGapInsideM).clearM).toBeCloseTo(shutBuild.gapM, 9);
    expect(shutBuild.gapM).toBeGreaterThan(body);
    // Tick by tick, with the stretch it rolls over brought onto the gate's own sill: it follows him in, and stays when he goes back.
    const near = { fromInsideM: clear + body / 2, atGapInsideM: clear };
    const config = JSON.parse(JSON.stringify(sources.config)) as typeof sources.config;
    Object.assign((config.units as unknown as Record<string, { build: GateBuild }>)[UNIT].build.shut, near);
    const of = makeWorld({ ...sources, config }, systems);
    const events: TickEvent[] = [];
    let now = walkTo(stateIn(UNIT, lastStateOf(UNIT), of), gapPoint(sources, near.fromInsideM), { of });
    expect(farFrom(now, gapPoint(sources, near.fromInsideM))).toBeLessThan(0.06);
    expect(doorOf(now, of).stands).toBe('aside');
    now = tick(handed(now, follows), stillInputs(of), events, of);
    expect(doorOf(now, of).stands).toBe('rolling shut');
    const offsets = [doorOf(now, of).offset[0]];
    expect(offsets[0]).toBeGreaterThan((travel[0] + gapOff) / 2);
    for (let i = 0; i < 400 && farFrom(now, gapPoint(sources, near.atGapInsideM)) > 0.05; i++) offsets.push(doorOf((now = walkTo(now, gapPoint(sources, near.atGapInsideM), { of, events, maxTicks: 1 })), of).offset[0]);
    expect(offsets.length).toBeGreaterThan(3);
    offsets.forEach((x, i) => { if (i > 0) expect(x).toBeLessThanOrEqual(offsets[i - 1]); });
    expect(new Set(offsets).size).toBeGreaterThan(3);
    now = walkTo(now, gapPoint(sources, near.atGapInsideM - 0.06), { of, events });
    expect(doorOf(now, of)).toMatchObject({ stands: 'at the last gap', offset: [gapOff, 0, 0] });
    now = walkTo(now, gapPoint(sources, near.fromInsideM), { of, events });
    expect(farFrom(now, gapPoint(sources, near.fromInsideM))).toBeLessThan(0.06);
    expect(doorOf(now, of)).toMatchObject({ stands: 'at the last gap', offset: [gapOff, 0, 0] });
    expect(actsIn(events)).toEqual([]);
  });

  it('lets the walker through the last gap, reports him through once, and slams the door shut behind him for good', () => {
    const inside = gapPoint(sources, clear);
    const outside = gapPoint(sources, -clear);
    expect(isThrough(sources, inside)).toBe(false);
    expect(isThrough(sources, gapPoint(sources, 0))).toBe(false);
    expect(isThrough(sources, outside)).toBe(true);
    // In through the open door on the way in: the gate reports nothing of the escape, and the door stays aside.
    const before: TickEvent[] = [];
    let now = walkTo(stateIn(UNIT, lastStateOf(UNIT)), inside, { events: before });
    expect(farFrom(now, inside)).toBeLessThan(0.06);
    now = walkTo(walkTo(now, outside, { events: before }), inside, { events: before });
    expect(actsIn(before).filter((id) => id === through.id)).toEqual([]);
    expect(doorOf(now).stands).toBe('aside');
    // The table stands where the door follows him: it is at its last gap, and nothing is reported while he is inside.
    const events: TickEvent[] = [];
    now = tick(handed(now, follows), stillInputs(world), events);
    expect(doorOf(now)).toMatchObject({ stands: 'at the last gap', offset: [gapOff, 0, 0] });
    for (let i = 0; i < 5; i++) now = tick(now, stillInputs(world), events);
    expect(actsIn(events)).toEqual([]);
    // Out through the gap: the door never narrows it while he is in it, and he is reported through once, by the gate.
    let least = doorOf(now).clearM;
    for (let i = 0; i < 400 && farFrom(now, outside) > 0.05; i++) {
      now = walkTo(now, outside, { events, maxTicks: 1 });
      if (now.walker.table.at === follows) least = Math.min(least, doorOf(now).clearM);
    }
    expect(farFrom(now, outside)).toBeLessThan(0.06);
    expect(least).toBeCloseTo(shutBuild.gapM, 9);
    expect(actsIn(events)).toEqual([through.id]);
    expect(refusedIn(events)).toEqual([]);
    expect(now.walker.table.at).toBe(through.to);
    // It slams by the ticks of the slot, and stays shut: he does not get back in.
    const total = slamTicks(world);
    expect(['slamming', 'shut for good']).toContain(doorOf(now).stands);
    for (let i = 0; i < total; i++) now = tick(now, stillInputs(world), events);
    expect(doorOf(now)).toMatchObject({ stands: 'shut for good', offset: [0, 0, 0] });
    expect(doorOf(now).shape).toEqual(shapeOf(door));
    const back = walkTo(now, inside, { events, maxTicks: 600 });
    expect(insideM(sources, back.walker.feet)).toBeLessThan(0);
    expect(doorOf(back)).toMatchObject({ stands: 'shut for good', offset: [0, 0, 0] });
    expect(actsIn(events)).toEqual([through.id]);
  });

  it('draws the same frame from the same tick', () => {
    const run = () => {
      let state = swing(stateIn(UNIT, tableBefore(cutRow(world, UNIT).row.id)), UNIT, bladeHand(UNIT), cutBuildOf(sources, UNIT).swings);
      const frames = [JSON.stringify(drawn(UNIT, state))];
      for (let i = 0; i < fallTicks(world, UNIT) + 2; i++) frames.push(JSON.stringify(drawn(UNIT, (state = tick(state, stillInputs(world))))));
      state = turnDisc(stateIn(UNIT, tableBefore(turn.id)), 120, []);
      for (let i = 0; i < rollTicks(world) + 2; i++) frames.push(JSON.stringify(drawn(UNIT, (state = tick(state, stillInputs(world))))));
      return frames;
    };
    const a = run();
    expect(run()).toEqual(a);
    // The door is at another place at every tick of its rolling.
    expect(new Set(a).size).toBeGreaterThan(rollTicks(world));
    expect(a[a.length - 1]).toEqual(a[a.length - 2]);
  });
});

describe('freeing both hands for the fitted disc, on display only', () => {
  const tickHz = 1 / world.tickSeconds;
  const first = 'Turn the disc with both hands.';
  const again = 'Regrip and turn the same way.';
  function view(machete: string, lantern: string, turnedDeg = 0, where = 'gate.fitted') {
    const tools = { disc: 'done', machete, lantern };
    const lies = Object.fromEntries(Object.entries(tools).filter(([, place]) => place === 'down').map(([id]) => [id, where]));
    const tool = (place: string) => ({ place, pose: { p: [1, 0, -2] } });
    const palm = (id: string, place: string) => ({ closed: place === 'hand', holds: place === 'hand' ? id : null });
    const hands = {
      things: { disc: { place: 'done' }, machete: tool(machete), lantern: tool(lantern) },
      hands: { main: palm('machete', machete), other: palm('lantern', lantern) },
      blade: machete === 'hand' ? { hand: 'main' } : null, light: lantern === 'hand' ? { hand: 'other' } : null,
    };
    const gate = { disc: 'fitted', turnedDeg, handsDeg: null, turning: false, rolledTicks: 0, closing: 'no' };
    return { walker: { table: { at: 'gate.fitted', tools, lies } }, slots: { hands, gate } };
  }
  for (const headset of [false, true]) {
    function delayed(state: unknown, hints: Hints = HINTS) {
      const watch = new HintWatch(hints), wait = HINTS.afterSeconds * tickHz;
      watch.shown(state, 0, tickHz, headset);
      return watch.shown(state, wait, tickHz, headset);
    }
    it(`stows what is in hand first, including before any movement (headset: ${headset})`, () => {
      for (const angle of [0, 19, -23]) {
        expect(delayed(view('hand', 'rides', angle))).toBe('Stow the machete.');
        expect(delayed(view('down', 'hand', angle))).toBe('Stow the lantern.');
        expect(delayed(view('hand', 'hand', angle))).toBe('Stow the machete.');
        expect(delayed(view('down', 'down', angle))).toBe('Pick up your machete.');
        expect(delayed(view('rides', 'rides', angle))).toBe(angle === 0 ? first : again);
        for (const place of ['gate.vines', 'gate.socket', 'gate.fitted']) {
          expect(delayed(view('rides', 'down', angle, place))).toBe('Pick up your lantern.');
        }
      }
      const switched = view('hand', 'rides').slots.hands;
      const { main, other } = switched.hands;
      const hands = { ...switched, hands: { main: other, other: main }, blade: { hand: 'other' } };
      const state = view('hand', 'rides');
      expect(delayed({ ...state, slots: { ...state.slots, hands } })).toBe('Stow the machete.');
    });

    it(`tracks the table through drop, pickup, stow and turn without changing the wait (headset: ${headset})`, () => {
      // Use the gate's own released angle and settle each grasp against the resulting table.
      const partial = turnDisc(stateIn(UNIT, tableBefore(turn.id)), -20, []);
      const gate = slotOf(partial);
      expect(gate.turnedDeg).toBeCloseTo(-20, 6);
      expect(gate).toMatchObject({ disc: 'fitted', turning: false, handsDeg: null });
      let walker = partial.walker.table;
      expect(walker.at).toBe('gate.fitted');
      let hands = settle(world, null, partial.walker, walker, true);
      const watch = new HintWatch(), wait = HINTS.afterSeconds * tickHz;
      expect(wait).toBe(12 * tickHz);
      let time = partial.tick;
      for (const [verb, words] of [['hold', 'Stow the lantern.'], ['set down', 'Pick up your lantern.'],
        ['pick up', 'Stow the lantern.'], ['stow', again]] as const) {
        const next = moveTool(world.table, walker, { verb, thing: 'lantern' });
        expect(next.ok, next.why).toBe(true);
        walker = next.walker;
        const body = { ...partial.walker, table: walker, grip: { main: false, other: walker.tools.lantern === 'hand' } };
        hands = settle(world, hands, body, walker, false);
        const state = { walker: body, slots: { hands, gate } };
        const before = JSON.stringify(state);
        expect(watch.shown(state, time, tickHz, headset)).toBeNull();
        expect(watch.shown(state, time + wait - 1, tickHz, headset)).toBeNull();
        expect(watch.shown(state, time + wait, tickHz, headset)).toBe(words);
        expect(watch.after(state, time + wait, tickHz)).toBe(first);
        expect(JSON.stringify(state)).toBe(before);
        expect(moveTool(world.table, walker, { verb: turn.verb, thing: turn.thing }).ok).toBe(verb === 'stow');
        time += wait + 1;
      }
      const events: TickEvent[] = [];
      const finished = turnDisc({ ...partial, walker: { ...partial.walker, table: walker } }, -95, events);
      expect(actsIn(events)).toEqual([turn.id]);
      expect(refusedIn(events)).toEqual([]);
      expect(slotOf(finished).disc).toBe('home');
      expect(finished.walker.table.at).toBe(turn.to);
      expect(watch.shown(finished, time, tickHz, headset)).not.toBe(again);
    });

    it(`never prescribes an unproved action and reads the current grip (headset: ${headset})`, () => {
      const state = view('rides', 'down', -14), { gate, hands } = state.slots;
      for (const slots of [undefined, { gate }, { hands }, { gate, hands: { ...hands, light: { hand: 'other' } } },
        { gate: { ...gate, disc: 'home' }, hands }, { gate: { ...gate, turnedDeg: NaN }, hands },
        { gate: { ...gate, handsDeg: 0 }, hands }, { gate: { ...gate, turning: true }, hands },
        { gate, hands: { ...hands, journal: {} } }, { gate, hands: { ...hands, spanner: { hand: 'main' } } },
        { gate, hands: { ...hands, stones: { stones: [{ is: 'held', hand: 'other' }] } } },
        { gate, hands: { ...hands, hands: { main: hands.hands.main } } }]) {
        expect(delayed({ ...state, slots })).toBeNull();
      }
      const badDrop = view('down', 'rides');
      badDrop.slots.hands.things.machete.pose.p[1] = Infinity;
      expect(delayed(badDrop)).toBeNull();
      const stale = view('rides', 'hand');
      stale.slots.hands.things.lantern.place = 'rides';
      expect(delayed(stale)).toBeNull();
      const absent = view('hand', 'rides');
      absent.walker.table.tools.disc = 'down';
      expect(delayed(absent)).toBeNull();
      expect(delayed(view('down', 'rides', 0, 'causeway.open'))).toBeNull();
      for (const place of ['lost', 'found', 'other']) expect(delayed(view(place, 'rides'))).toBeNull();
      const watch = new HintWatch(), wait = HINTS.afterSeconds * tickHz, held = view('hand', 'rides');
      watch.shown(held, 0, tickHz, headset);
      expect(watch.shown(held, wait, tickHz, headset)).toBe('Stow the machete.');
      held.slots.hands.hands.main.closed = false;
      expect(watch.shown(held, wait, tickHz, headset)).toBeNull();
      held.slots.hands.hands.main.closed = true;
      expect(watch.shown(held, wait, tickHz, headset)).toBe('Stow the machete.');
      expect(watch.shown(held, 0, tickHz, headset)).toBeNull();
      expect(watch.shown(held, wait - 1, tickHz, headset)).toBeNull();
      expect(watch.shown(held, wait, tickHz, headset)).toBe('Stow the machete.');
    });

    it(`uses supplied words only and keeps tell priority (headset: ${headset})`, () => {
      const held = view('rides', 'hand'), down = view('down', 'rides');
      const rows = HINTS.rows.filter(r => r.act !== 'stow lantern');
      expect(delayed(held, { ...HINTS, rows })).toBeNull();
      expect(delayed(down, { ...HINTS, toolRecovery: undefined })).toBeNull();
      const custom = HINTS.rows.map(r => r.act === 'stow lantern' ? { ...r, words: 'Hook the lamp.' } : r);
      expect(delayed(held, { ...HINTS, rows: custom })).toBe('Hook the lamp.');
      const plain = HINTS.rows.map(r => r.act === 'turn disc' ? { ...r, recovery: undefined } : r);
      expect(delayed(held, { ...HINTS, rows: plain })).toBe('Stow the lantern.');
      expect(delayed(view('rides', 'rides', 24), { ...HINTS, rows: plain })).toBe(first);
      const tells = [{ tell: 'first', states: ['gate.fitted'], words: 'First.', standIn: true }];
      expect(delayed(held, { ...HINTS, tells })).toBe('First.');
      expect(delayed(down, { ...HINTS, tells })).toBe('First.');
    });
  }
});

it('carries one nested hands cylinder with the fitted disc through turning and door travel', () => {
  const lent = discBuilt(sources)!;
  const { acrossM, thickM } = discSize(sources);
  const discs = (state: WorldState) => {
    const list = drawn(UNIT, state);
    expect(standInsOf(list).filter((s) => s.part === lent.part || (s.part === part && s.piece === 'disc'))).toEqual([]);
    return modelsOf(list).filter((m) => m.part === lent.part || m.file === lent.file);
  };
  const check = (state: WorldState) => {
    const models = discs(state);
    expect(models).toHaveLength(1);
    const [model] = models;
    expect(model).toMatchObject({ ...lent, standIn: false });
    expect(model.piece).toBeUndefined();
    expect(model.failedStandIn).toEqual({
      is: 'standin', part: lent.part, unit: lent.unit, standIn: true,
      shape: { kind: 'cylinder', axis: 'y', size: [acrossM, thickM, acrossM] },
      pose: model.pose,
    });
    expect(model.failedStandIn?.piece).toBeUndefined();
    return model.pose;
  };

  const start = stateIn(UNIT, tableBefore(fit.id));
  expect(discs(start)).toEqual([]);
  const fitted = stateIn(UNIT, tableBefore(turn.id));
  expect(slotOf(fitted).disc).toBe('fitted');
  const at = check(fitted);
  const events: TickEvent[] = [];
  const turned = turnDisc(fitted, 60, events);
  expect(check(turned).q).not.toEqual(at.q);
  let moving = turnDisc(turned, 60, events);
  expect(slotOf(moving).disc).toBe('home');
  const total = rollTicks(world);
  for (let i = slotOf(moving).rolledTicks; i < Math.floor(total / 2); i++) moving = tick(moving, stillInputs(world));
  const by = travel[0] * slotOf(moving).rolledTicks / total;
  expect(Math.abs(by)).toBeGreaterThan(0);
  expect(check(moving).p[0]).toBeCloseTo(at.p[0] + by, 9);
});
