// The seam to the one state, filled from src/walk/ (./world.ts): the state is made by makeState and stepped by
// stepState, the inputs of a tick are the walk's TickInputs and no other type, and the things to draw come from
// the folders' draw.ts files (src/core/draw.ts). Nothing here knows a device or draws a pixel.
import { markFaultsOf, turnAboutY, type DrawThing, type FolderDrawing, type PlanPoint, type StandInShape, type Vec3, type WaterMark } from '../core/draw.ts';
import { MAKE_LOOK, type LookFacts, type LookHook } from '../core/look-hook.ts';
import type { ViewCameras } from '../core/view-camera.ts';
import type { ColliderPicture } from '../core/standins.ts';
import type { PageConfig } from '../core/page-config.ts';
import type { Pose, Shape, System, TickInputs, World, WorldState } from '../walk/contract.ts';
import type { WalkSources } from '../walk/sources.ts';
import { enterPresets, floorAt, makeState, makeWorld, movingOf, setBackPresets, stepState, stillInputs } from '../walk/state.ts';
import { allActs, allStates } from '../walk/table.ts';
import { gatherSystems } from '../walk/systems.ts';
import { flashStrength } from './flash.ts';
import { gateApproach } from './gate-approach.ts';
import { batsAt, system as roots } from '../scenes/roots/system.ts';
import { discRows, UNIT as GATE, type GateSlot } from '../scenes/gate/system.ts';
import { wildCues } from './wild-cues.ts';
import { riverCues } from './river-cues.ts';
import { START_PRESET } from './presets.ts';
import { drawEach, DrawingRefused, gatherDrawings, gatherFolders, gatherHandsSlots, gatherRigSlots, partsAtFault, partsOfSlots, type WorldSeam } from './world.ts';

/** The keys an input of a list may hold beside its tick: the inputs of a tick, as the contract of src/walk/ has them. */
const INPUT_KEYS = ['head', 'hands', 'grip', 'move', 'turnDeg'] as const;

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);

/** A shape of the walk's ground as a stand-in shape at a pose: for the `colliders` view. */
function asCollider(shape: Shape): ColliderPicture {
  if (shape.kind === 'box') return { shape: { kind: 'box', size: shape.size }, pose: { p: shape.centre, q: turnAboutY(shape.turnYDeg) } };
  const across = 2 * shape.radiusM;
  return { shape: { kind: 'cylinder', size: [across, shape.heightM, across], axis: 'y' } as StandInShape, pose: { p: shape.centre, q: turnAboutY(0) } };
}

/** The top of a floor's shape as an outline at a height, seen from above: for the `path` view. */
function asFloor(shape: Shape, roundSides: number): { outline: PlanPoint[]; y: number } {
  if (shape.kind === 'round') {
    const outline: PlanPoint[] = [];
    for (let i = 0; i < roundSides; i += 1) {
      const a = (2 * Math.PI * i) / roundSides;
      outline.push([shape.centre[0] + shape.radiusM * Math.cos(a), shape.centre[2] + shape.radiusM * Math.sin(a)]);
    }
    return { outline, y: shape.centre[1] + shape.heightM / 2 };
  }
  const turn = (shape.turnYDeg * Math.PI) / 180;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const corner = (x: number, z: number): PlanPoint => [shape.centre[0] + c * x + s * z, shape.centre[2] - s * x + c * z];
  const [hx, hz] = [shape.size[0] / 2, shape.size[2] / 2];
  return { outline: [corner(-hx, -hz), corner(hx, -hz), corner(hx, hz), corner(-hx, hz)], y: shape.centre[1] + shape.size[1] / 2 };
}

/** A pose of a written input laid over the still one: its place, its turn, or both. */
function poseOver(still: Pose, written: unknown, what: string): Pose {
  if (written === undefined) return still;
  if (!isRecord(written)) throw new Error(`${what} is not a pose ({ p, q }).`);
  const strange = Object.keys(written).filter((k) => k !== 'p' && k !== 'q');
  if (strange.length) throw new Error(`${what} holds ${strange.map((k) => `\`${k}\``).join(', ')}, which a pose does not have ({ p, q }).`);
  const numbers = (v: unknown, n: number) => Array.isArray(v) && v.length === n && v.every((x) => typeof x === 'number' && Number.isFinite(x));
  if (written.p !== undefined && !numbers(written.p, 3)) throw new Error(`${what}: \`p\` is not three numbers.`);
  if (written.q !== undefined && !numbers(written.q, 4)) throw new Error(`${what}: \`q\` is not four numbers.`);
  return { p: (written.p as Vec3 | undefined) ?? still.p, q: (written.q as Pose['q'] | undefined) ?? still.q };
}

/** What the views and the drawer need beside the walk's own. */
export interface WalkSeamOptions {
  /** The sides of a round floor's outline in the `path` view (engine.standInRoundSidesCount). */
  roundSides: number;
  /** The slots of the rigs that move by themselves (the creatures' drawings): drawn in the rig's own set of greys. */
  rigSlots?: readonly string[];
  /** The look's hook, where src/world/ hands one in: the light by group at a tick, under which the built models stand, and what of the frame it draws. */
  look?: LookHook | null;
  /** The cameras of the judged views, as the build found them in the layout (vite.config.ts, showcaseWorld). */
  viewCameras?: ViewCameras | null;
  /** The slots of the walker's hands and tools (the hands' drawing): left out of the stills that sit beside a picture. */
  handsSlots?: readonly string[];
  /** The folder each drawing lies in, by its slot (gatherFolders): a still of a view of that folder's own unit shows its things held up. */
  folders?: Readonly<Record<string, string>>;
}

/** The seam over a world of src/walk/ and the drawings of the folders. */
export function walkSeam(world: World, drawings: readonly FolderDrawing[], options: WalkSeamOptions): WorldSeam<WorldState, TickInputs> {
  const config = world.sources.config;
  const units = Object.keys(config.units);
  const still = stillInputs(world);
  const lacks = new Map<string, string | null>();
  const backs = setBackPresets(world);
  // The states a preset of their own name starts the world in (enterPresets, src/walk/state.ts): the walk's names.
  const enters = enterPresets(world);
  // The states of the table that no act leaves for another: where the walk has ended (the seam's `ended`).
  const lastStates = new Set(allStates(world.table).filter((row) => !allActs(world.table).some((act) => act.from === row.id && act.to !== row.id)).map((row) => row.id));
  /** Where a preset puts the walker, and in which words; or why the state has no place of its own for the name. */
  const placeOf = (preset: string): { p: Vec3; where: string } | { no: string } => {
    const areas = world.sources.layout.areas;
    const back = backs.find((b) => b.name === preset);
    if (back) return { p: [back.row.point[0], back.row.point[1], back.row.point[2]], where: `the set-back point of ${back.row.id}` };
    const enter = enters.find((e) => e.name === preset);
    if (enter) {
      // The walk alone knows where such a state has the walker (a stop of its unit's path): the state is asked.
      try {
        const { feet } = makeState(world, config.seed, preset).walker;
        return { p: [feet[0], feet[1], feet[2]], where: `the place the state ${enter.row.id} of the table starts the world at` };
      } catch (e) {
        return { no: `The walk makes no state for it: ${(e as Error).message}` };
      }
    }
    const area = preset === START_PRESET ? areas.find((a) => a.path.length > 0) : areas.find((a) => a.unit === preset && a.path.length > 0);
    if (area) return { p: [area.path[0].p[0], area.path[0].p[1], area.path[0].p[2]], where: `the first point of the path of the area "${area.name}"` };
    if (preset === START_PRESET) return { no: 'world/layout.json has no area with a path, so the start has no place.' };
    if (Object.hasOwn(config.units, preset)) return { no: `The unit "${preset}" has no area with a path in world/layout.json, so the preset has no place of its own: the walk would start it where the start is.` };
    return { no: `The walk makes no state of its own for the name "${preset}": it would start it as it starts another.` };
  };
  const handsSlots = options.handsSlots ?? [];
  const folders = options.folders ?? {};
  const visitorEvents = riverCues(world, world.systems.includes(roots) ? wildCues(world, batsAt) : undefined);
  // What stands at every tick, made once: the solids and the floors of the ground, and the performer's path.
  const solids = world.ground.solids.map((s) => asCollider(s.shape));
  const floors = world.ground.floors.map((f) => asFloor(f.shape, options.roundSides));
  const path = world.sources.layout.areas.filter((a) => a.path.length > 1).map((a) => a.path.map((point) => [point.p[0], point.p[1], point.p[2]] as Vec3));
  return {
    drawings: drawings.map((d) => d.slot),
    presetLacks(preset) {
      if (!lacks.has(preset)) {
        const place = placeOf(preset);
        let why: string | null = null;
        if ('no' in place) why = place.no;
        else {
          // The state first: a floor that moves (a boat) is known only in a state, and the walker of a preset may
          // stand on one where the ground hands in no floor under it (addendum 013, rule 3: the bed is no floor).
          let state: WorldState | null = null;
          try {
            state = makeState(world, config.seed, preset);
          } catch (e) {
            why = `The walk makes no state for it: ${(e as Error).message}`;
          }
          // The floor is asked where that state puts the walker's feet (the boat he starts in lies out on the water,
          // not at the first point of the path). Where no state can be made, the ground alone is asked at the place.
          const feet = state === null ? place.p : state.walker.feet;
          const floors = [...world.ground.floors, ...(state === null ? [] : movingOf(world, state).flatMap((m) => m.moving.floors))];
          if (floorAt({ floors }, feet[0], feet[2]) === null) {
            const there = feet[0] === place.p[0] && feet[2] === place.p[2] ? `at ${place.where}` : `where the state of the preset puts the walker, away from ${place.where}`;
            why = `No folder hands in a floor ${there} yet (x ${feet[0]}, z ${feet[2]}), on the ground or moving in that state: the walker would stand on nothing, and the view would be empty there.`;
          }
        }
        lacks.set(preset, why);
      }
      return lacks.get(preset) as string | null;
    },
    presetBuilt(preset) {
      return this.presetLacks(preset) === null;
    },
    // The names are the walk's (setBackPresets, src/walk/state.ts): none is written here.
    setBacks: backs.map(({ name, row }) => ({ name, what: `the set-back point of ${row.id}: the walker as he is put back to ${row.to}` })),
    // The names are the walk's here too (enterPresets): a state's own id.
    enters: enters.map(({ name, row }) => ({ name, what: `the world started in the state ${row.id} of the table: ${row.what}` })),
    make: (seed, preset) => makeState(world, seed, preset),
    step: (state, inputs) => stepState(world, state, inputs),
    desktopInput: (state, input) => gateApproach(world, state, input),
    ...(visitorEvents ? { visitorEvents } : {}),
    still: () => stillInputs(world),
    read(written) {
      const at = `The input at tick ${String(written.tick)}`;
      const strange = Object.keys(written).filter((k) => k !== 'tick' && !(INPUT_KEYS as readonly string[]).includes(k));
      if (strange.length) throw new Error(`${at} holds ${strange.map((k) => `\`${k}\``).join(', ')}, which the inputs of a tick do not have (${INPUT_KEYS.join(', ')}).`);
      const part = (name: string): Record<string, unknown> => {
        const v = written[name];
        if (v === undefined) return {};
        if (!isRecord(v)) throw new Error(`${at}: \`${name}\` is not an object.`);
        return v;
      };
      const hands = part('hands');
      const grip = part('grip');
      const move = part('move');
      const flag = (v: unknown, or: boolean, what: string): boolean => {
        if (v === undefined) return or;
        if (typeof v !== 'boolean') throw new Error(`${at}: \`${what}\` is not true or false.`);
        return v;
      };
      const share = (v: unknown, what: string): number => {
        if (v === undefined) return 0;
        if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`${at}: \`${what}\` is not a number.`);
        return v;
      };
      return {
        head: poseOver(still.head, written.head, `${at}: \`head\``),
        hands: { main: poseOver(still.hands.main, hands.main, `${at}: \`hands.main\``), other: poseOver(still.hands.other, hands.other, `${at}: \`hands.other\``) },
        grip: { main: flag(grip.main, false, 'grip.main'), other: flag(grip.other, false, 'grip.other') },
        move: { forward: share(move.forward, 'move.forward'), right: share(move.right, 'move.right'), run: flag(move.run, false, 'move.run') },
        turnDeg: share(written.turnDeg, 'turnDeg'),
      };
    },
    look: options.look ?? null,
    viewCameras: options.viewCameras ?? null,
    picture(state, leave) {
      const moving = movingOf(world, state).flatMap((m) => m.moving.shapes.filter((shape) => shape.solid || shape.touch).map((shape) => asCollider(shape.shape)));
      // A still beside no picture whose view names a place: a walker stands there, in place of the state's own.
      // His feet are on the floor under the place (the ground's, or one that moves in this state), his eyes at the
      // config's eye height over it, looking straight ahead, and each folder that knows how (`stand`: the hands') hands in its
      // part as it is on him. No still is drawn from a place where nobody could stand: that stops it, in words.
      const stood = leave?.stood;
      let slots = state.slots;
      let eyes = state.walker.head;
      let stoodAt: Vec3 | undefined;
      if (stood) {
        const under = floorAt({ floors: [...world.ground.floors, ...movingOf(world, state).flatMap((m) => m.moving.floors)] }, stood.x, stood.z);
        if (under === null) throw new Error(`No floor lies under the place the still is taken from (x ${stood.x}, z ${stood.z}) at tick ${state.tick}, on the ground or moving in that state: a walker cannot stand there.`);
        stoodAt = [stood.x, under, stood.z];
        eyes = { p: [stood.x, under + config.walk.eyeHeightM, stood.z], q: turnAboutY(stood.yawDeg) };
        slots = { ...state.slots };
        for (const d of drawings) {
          if (typeof d.stand !== 'function') continue;
          const there = d.stand(state.slots[d.slot], world, stood);
          if (there !== null) slots[d.slot] = there;
        }
      }
      // A still beside no picture whose view names a unit: the folder of that unit hands in its part held up into
      // the walker's own view, where its drawing knows how (`heldUp`: the hands'). Its things and its light are
      // then drawn so held; the state is not moved, and the picture names the slots.
      let heldUp: string[] | undefined;
      if (leave?.shows !== undefined && !leave.hands) {
        for (const d of drawings) {
          if (typeof d.heldUp !== 'function' || folders[d.slot] !== leave.shows) continue;
          if (slots === state.slots) slots = { ...state.slots };
          slots[d.slot] = d.heldUp(slots[d.slot], state.tick, world);
          heldUp = [...(heldUp ?? []), d.slot];
        }
      }
      // A frame of a session in a headset: the folder whose things are on the walker's hands hands in its part with
      // each hand the device tracks where the device has it at this frame, where its drawing knows how (`tracked`:
      // the hands'). Its things and its light are then drawn so; the state is not moved, and the picture names the
      // slots. Never in a still that leaves the hands out, stands a walker elsewhere or holds his things up.
      let tracked: string[] | undefined;
      if (leave?.tracked !== undefined && !leave.hands && !stood && leave.shows === undefined) {
        for (const d of drawings) {
          if (typeof d.tracked !== 'function') continue;
          if (slots === state.slots) slots = { ...state.slots };
          slots[d.slot] = d.tracked(slots[d.slot], state.tick, world, leave.tracked, { rig: state.walker.rig, ...(state.walker.sunkM ? { sunkM: state.walker.sunkM } : {}) });
          tracked = [...(tracked ?? []), d.slot];
        }
      }
      const all = drawEach(drawings, slots, state.tick, world, units);
      // A still that sits beside a picture: what the hands' folder hands in is not drawn, and the picture names it.
      // What that folder says is not on the walker (`waiting`: on its post, on its hook, lying) stays, and is named too.
      const waits = new Set<string>();
      if (leave?.hands) for (const d of drawings) if (handsSlots.includes(d.slot) && typeof d.waiting === 'function') for (const part of d.waiting(state.slots[d.slot], state.tick, world)) waits.add(part);
      const stays = (thing: DrawThing): boolean => thing.is !== 'words' && waits.has(thing.part);
      const ofHands = leave?.hands ? all.filter((e) => handsSlots.includes(e.slot)).map((e) => ({ slot: e.slot, list: e.list.filter((thing) => !stays(thing)) })) : [];
      const kept = leave?.hands ? all.filter((e) => handsSlots.includes(e.slot)).map((e) => ({ slot: e.slot, list: e.list.filter(stays) })) : [];
      const each = leave?.hands ? all.map((e) => (handsSlots.includes(e.slot) ? { slot: e.slot, list: e.list.filter(stays) } : e)) : all;
      // The light the walker carries: where the folder that hands one in says its flame is, at this state or, for a
      // still that sits beside a picture, on a walker standing at the camera's place. No folder hands one: no field.
      let carried: Vec3 | null | undefined;
      let carriedBy: 'state' | 'eyes' | 'stands' | undefined;
      const standing = leave?.standing;
      for (const d of drawings) {
        if (typeof d.light !== 'function') continue;
        // On a walker who stands at a place of his own the light is where his part has it: the lantern that is seen.
        let at = standing ? null : d.light(slots[d.slot], state.tick, world);
        if (standing) {
          const part = state.slots[d.slot];
          // A place where the ground has a floor, to ask the folder at: under the camera, under the state's walker, or on the path.
          const asked: [number, number][] = [[standing.x, standing.z], [state.walker.feet[0], state.walker.feet[2]], ...path.flat().map((p): [number, number] => [p[0], p[2]])];
          const ref = asked.find(([x, z]) => floorAt(world.ground, x, z) !== null);
          // Is the lantern on the walker? A folder that knows `stand` says so without a name: what is on him turns
          // with him, and what hangs or lies in the world does not. Turned once round by half, the light of his
          // part stays where it was only where the lantern is not on him.
          let onWalker = true;
          if (ref && typeof d.stand === 'function') {
            const one = d.stand(part, world, { x: ref[0], z: ref[1], yawDeg: standing.yawDeg });
            const other = d.stand(part, world, { x: ref[0], z: ref[1], yawDeg: standing.yawDeg + 180 });
            if (one !== null && other !== null) {
              const a = d.light(one, state.tick, world);
              const b = d.light(other, state.tick, world);
              onWalker = !(a === null || b === null ? a === b : a[0] === b[0] && a[1] === b[1] && a[2] === b[2]);
            }
          }
          if (!onWalker) {
            // It hangs or lies in the world: the light is at the lantern, where the state has it.
            at = d.light(part, state.tick, world);
            carriedBy = 'state';
          } else if (standing.eyesY === undefined) {
            // He carries it, and the camera is not his eyes: he stands on the floor at the camera's place in plan,
            // and the light is where his part has it there: the lantern as the walker's still of the pair shows it.
            const st = { x: standing.x, z: standing.z, yawDeg: standing.yawDeg };
            const there = typeof d.stand === 'function' ? d.stand(part, world, st) : null;
            at = there === null ? d.light(part, state.tick, world, st) : d.light(there, state.tick, world);
            carriedBy = 'stands';
          } else if (ref) {
            // He carries it, and the camera is his eyes: the folder is asked where a floor lies, and the place it
            // gives is carried over from the eyes of the walker it stood there to the eyes at the camera. The
            // light keeps one offset from the camera in every such view, whatever lies under it in plan.
            const on = d.light(part, state.tick, world, { x: ref[0], z: ref[1], yawDeg: standing.yawDeg });
            const eyesThere = (floorAt(world.ground, ref[0], ref[1]) as number) + config.walk.eyeHeightM;
            at = on === null ? null : [standing.x + (on[0] - ref[0]), standing.eyesY + (on[1] - eyesThere), standing.z + (on[2] - ref[1])];
            carriedBy = 'eyes';
          } else {
            at = d.light(part, state.tick, world, { x: standing.x, z: standing.z, yawDeg: standing.yawDeg });
            carriedBy = 'eyes';
          }
        }
        if (at !== null && !(Array.isArray(at) && at.length === 3 && at.every((n) => typeof n === 'number' && Number.isFinite(n)))) throw new DrawingRefused(`The drawing of the slot "${d.slot}" hands over a place of the carried light that is neither three numbers nor null at tick ${state.tick}.`, d.slot, state.tick, []);
        carried = at === null ? null : [at[0], at[1], at[2]];
      }
      // The marks on the water: what each folder that moves something through it says of this part of the state, one
      // folder's after the other in the folders' own order. The engine keeps none from one picture to the next, so the
      // picture of a tick is the same alone and inside a take. No folder has the member: no field.
      let marks: WaterMark[] | undefined;
      for (const d of drawings) {
        if (typeof d.marks !== 'function') continue;
        const list = d.marks(slots[d.slot], state.tick, world);
        const faults = markFaultsOf(list, state.tick, units);
        if (faults.length) throw new DrawingRefused(`The drawing of the slot "${d.slot}" hands over marks on the water the drawing contract finds fault in at tick ${state.tick}:\n${faults.map((f) => `- ${f}`).join('\n')}`, d.slot, state.tick, partsAtFault(list, faults));
        marks = [...(marks ?? []), ...list.map((m): WaterMark => ({ part: m.part, unit: m.unit, at: [m.at[0], m.at[1], m.at[2]], bornTick: m.bornTick, strength: m.strength, ...(m.headingDeg === undefined ? {} : { headingDeg: m.headingDeg }), ...(m.speedMps === undefined ? {} : { speedMps: m.speedMps }) }))];
      }
      return {
        ...(carried === undefined ? {} : { carriedLight: carried }),
        ...(marks === undefined ? {} : { waterMarks: marks }),
        ...(carried === undefined || carriedBy === undefined ? {} : { carriedBy }),
        ...(leave?.hands ? { handsLeftOut: { parts: partsOfSlots(ofHands, handsSlots).sort(), words: ofHands.flatMap((e) => e.list).filter((thing) => thing.is === 'words').length, waiting: partsOfSlots(kept, handsSlots).sort() } } : {}),
        tick: state.tick,
        things: each.flatMap((e) => e.list),
        rigParts: partsOfSlots(each, options.rigSlots ?? []),
        ...(stoodAt === undefined ? {} : { stoodAt }),
        ...(heldUp === undefined ? {} : { heldUp }),
        ...(tracked === undefined ? {} : { tracked }),
        // The camera is the walker's eyes: the head of the state, in the world's frame; or of the walker who stands at a place of his own.
        eyes,
        // The rig a session stands its eyes on: the state's, at this tick, lower by what the walk names under a low roof (walker.sunkM); the state's own rig stays the point on the floor.
        rig: { p: state.walker.sunkM ? [state.walker.rig.p[0], state.walker.rig.p[1] - state.walker.sunkM, state.walker.rig.p[2]] : state.walker.rig.p, q: turnAboutY(state.walker.rig.yawDeg) },
        colliders: [...solids, ...moving],
        walker: { feet: state.walker.feet, headY: state.walker.head.p[1], widthM: config.walk.bodyWidthM },
        path,
        floor: floors,
        readDistanceM: config.messages.readDistanceM,
        ...(options.look ? { lights: carried === undefined ? options.look.lights(state.tick, world) : options.look.lights(state.tick, world, carried) } : {}),
      };
    },
    plain: (state) => JSON.parse(JSON.stringify({ walker: state.walker, slots: state.slots })) as Record<string, unknown>,
    discTurn(state) {
      // Only the Gate registers a pair of free hands gripping the fitted disc.
      // Continue the visitor's partial turn, including one begun with the mouse.
      const gate = state.slots[GATE] as GateSlot | undefined;
      if (gate?.disc !== 'fitted' || !Number.isFinite(gate.handsDeg) || !Number.isFinite(gate.turnedDeg)) return 0;
      // A restored grip must still belong to this turn, with both belt tools stowed.
      const { at, tools } = state.walker.table;
      const { turn } = discRows(world);
      if (at !== turn.from || turn.thing === undefined || tools[turn.thing] !== 'done' ||
          turn.needs?.riding?.some(tool => tools[tool] !== 'rides')) return 0;
      return gate.turnedDeg < 0 ? -1 : 1;
    },
    // The end is the table's own: a state that no act of the table leaves for another (the last look back done).
    ended: (state) => lastStates.has(state.walker.table.at),
    // The set-back's flash (./flash.ts): the share of the walk's own count that is still to come.
    flash: (state) => flashStrength(state.walker.flashTicks, Math.round(world.table.numbers.flashSeconds / world.tickSeconds)),
  };
}

/** Makes the world of the walk from its sources and the systems, and lays the seam over it. */
export function seamFrom(sources: WalkSources, systems: readonly System[], drawings: readonly FolderDrawing[], config: PageConfig, rigSlots: readonly string[] = [], look: LookHook | null = null, viewCameras: ViewCameras | null = null, handsSlots: readonly string[] = [], folders: Readonly<Record<string, string>> = {}): WorldSeam {
  return walkSeam(makeWorld(sources, systems), drawings, { roundSides: config.engine.standInRoundSidesCount, rigSlots, look, viewCameras, handsSlots, folders }) as WorldSeam;
}

type LookFile = { makeLook?: (facts: LookFacts) => LookHook };

/** Where the look hands in its hook: one file of the quality team's folder, found by its place as the drawings are. */
const lookFound = import.meta.glob<LookFile>('../world/index.ts', { eager: true });

/**
 * The look's hook, made from its facts, or null while src/world/index.ts is not there or exports no `makeLook`.
 * What the look throws while it is made (a look file it cannot read) stops the page's start, in its words.
 */
export function gatherLook(facts: LookFacts, files: Record<string, LookFile> = lookFound): LookHook | null {
  for (const path of Object.keys(files).sort()) {
    const make = files[path][MAKE_LOOK];
    if (make === undefined) continue;
    const where = path.replace(/^\.\.\//, 'src/');
    if (typeof make !== 'function') throw new Error(`${where} exports a \`${MAKE_LOOK}\` that is no function (src/core/look-hook.ts).`);
    const look = make(facts);
    if (!look || typeof look.lights !== 'function') throw new Error(`\`${MAKE_LOOK}\` of ${where} gives a look with no \`lights\` (src/core/look-hook.ts, LookHook).`);
    return look;
  }
  return null;
}

/**
 * What the page's start asks for: the sources as the build handed them over (vite.config.ts, showcaseWorld),
 * the systems and the drawings of the folders as they are gathered by their place.
 */
export async function loadWorld(config: PageConfig): Promise<WorldSeam | null> {
  const { sources, lookFile, viewCameras } = await import('virtual:showcase-world');
  const look = gatherLook({ config: sources.config as unknown as Record<string, unknown>, layout: sources.layout, inventory: sources.inventory, lookFile });
  return seamFrom(sources, gatherSystems(), gatherDrawings(), config, gatherRigSlots(), look, viewCameras, gatherHandsSlots(), gatherFolders());
}
