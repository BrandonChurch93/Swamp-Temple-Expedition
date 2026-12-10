// The small world of the engine's own tests (the lead's brief of Dec 3, 2026): a few stand-ins through the
// drawing contract, until the folders of the units deliver theirs. A room with a floor from an outline, two
// walls, a pool of water, a pillar, a log that swings with the tick, a box to take, and one line of words.
// Every size here is the test's own and stands in no world: nothing of it ships.
import { NO_TURN, builtWaterOf, turnAboutY, type DrawList, type DrawThing, type FolderDrawing, type PlanPoint, type Quat, type StandIn, type Standing, type Vec3 } from '../../../src/core/draw.ts';
import type { ColliderPicture } from '../../../src/core/standins.ts';
import type { World } from '../../../src/walk/contract.ts';

/** The small world reads nothing of the walk's world: its tests hand it this, empty and frozen. */
export const UNREAD_WORLD = Object.freeze({}) as unknown as World;

export interface SmallPart {
  /** How many ticks one swing of the log takes. */
  swingTicks: number;
  /** Whether the box has been taken: its words go when it has. */
  taken: boolean;
}

export const SMALL_FLOOR: PlanPoint[] = [[-4, -10], [4, -10], [4, 2], [-4, 2]];
export const SMALL_POOL: PlanPoint[] = [[-4, -16], [4, -16], [4, -10], [-4, -10]];
export const SMALL_PATH: Vec3[] = [[0, 0, 0], [0, 0, -6], [2, 0, -9], [2, -0.4, -14]];

/** The lines of the reading test: one sentence at the distance a message is read from, at the letter size of the config. */
export interface Reading {
  letterHeightM: number;
  readDistanceM: number;
  eyeHeightM: number;
  /** The value of the word `reading` in the address: READING_ASK.fade or READING_ASK.beside, or anything else for the two plain lines. */
  ask?: string | null;
}

/**
 * What the word `reading` may ask for beyond the two lines. `fade`: the upper line says how long it has stood (it
 * comes at tick 0) and the lower one in how many ticks it is gone (at tick READING_GONE_AT). `beside`: two small
 * things stand before the lower line: a post READING_POST_BEFORE_M before its left part, nearer than an arm, and a
 * wall READING_WALL_BEFORE_M before its right part, further than an arm. Each number is a length along the line from
 * the eyes to that part of the words. The drawer measures an arm along the view, and that line slants down and to the
 * side, so the wall's number stands well over the longest arm of the config (0.9 m): at 0.95 the wall was 0.90 m
 * before the words along the view, and the words were drawn over it.
 */
export const READING_ASK = { fade: 'fade', beside: 'beside' } as const;
export const READING_GONE_AT = 120;
export const READING_POST_BEFORE_M = 0.3;
export const READING_WALL_BEFORE_M = 1.2;
/** How far to the side of the line's middle the post and the wall stand at the line's own distance, in metres, and how wide and high each is seen there. */
export const READING_BESIDE = { postX: -0.2, wallX: 0.2, wideM: 0.12, highM: 0.2 } as const;

/** The sentence of the reading test: the test's own, with every letter of the alphabet in it. */
export const READING_TEXT = 'The quick brown fox jumps over the lazy dog.';
/** How far above and below the eyes the two lines of the reading test float, in metres: the upper against nothing, the lower against the floor. */
export const READING_OFF_M = 0.45;

/**
 * The word of the address by which a test asks the small world for a list the drawing contract refuses: `fault=<tick>`.
 * From that tick on the box stands twice in the list, as one part of the escape once did on the site.
 */
export const FAULT_WORD = 'fault';
/** The part that stands twice from the tick the word names. */
export const FAULT_PART = 'small.box';

/**
 * The word of the address by which a test asks the small world for one more sheet of water, on the floor before
 * the walker at the start and in sight from there (the pool lies behind the far wall, out of sight from every place
 * of the floor): `sheet=standin` hands it as a stand-in sheet, `sheet=built` as a built sheet of the same part,
 * shape and place (src/core/draw.ts, builtWaterOf). Without the word the list is as it was.
 */
export const SHEET_WORD = { key: 'sheet', standIn: 'standin', built: 'built' } as const;
/** That sheet: its part, its outline in plan, how high its surface lies over the floor, and its depth. The tests' own numbers. */
export const SMALL_SHEET: { part: string; outline: PlanPoint[]; surfaceY: number; depthM: number } = { part: 'small.puddle', outline: [[-0.6, -7.6], [0.6, -7.6], [0.6, -6.4], [-0.6, -6.4]], surfaceY: 0.05, depthM: 0.2 };

export function smallWorld(unit: string, reading?: Reading, faultFrom: number | null = null, sheet: string | null = null): FolderDrawing<SmallPart> {
  const puddle: StandIn = { is: 'standin', part: SMALL_SHEET.part, unit, standIn: true, shape: { kind: 'water', outline: SMALL_SHEET.outline, depthM: SMALL_SHEET.depthM }, pose: { p: [0, SMALL_SHEET.surfaceY, 0], q: NO_TURN } };
  return {
    slot: 'small',
    draw(part, tick) {
      const swing = turnAboutY((360 * (tick % part.swingTicks)) / part.swingTicks);
      const list: DrawThing[] = [
        { is: 'standin', part: 'small.floor', unit, standIn: true, shape: { kind: 'floor', outline: SMALL_FLOOR, thicknessM: 0.3 }, pose: { p: [0, 0, 0], q: NO_TURN } },
        { is: 'standin', part: 'small.walls', unit, standIn: true, shape: { kind: 'wall', outline: [[-4, 2], [-4, -10], [4, -10]], heightM: 3, thicknessM: 0.4, closed: false }, pose: { p: [0, 0, 0], q: NO_TURN } },
        { is: 'standin', part: 'small.pool', unit, standIn: true, shape: { kind: 'water', outline: SMALL_POOL, depthM: 1 }, pose: { p: [0, -0.4, 0], q: NO_TURN } },
        // The sheet a test asks for by the word `sheet`: after the pool, so that the last thing of the list stays the box.
        ...(sheet === null ? [] : [sheet === SHEET_WORD.built ? builtWaterOf(puddle) : puddle]),
        { is: 'standin', part: 'small.bed', unit, standIn: true, shape: { kind: 'box', size: [8, 0.2, 6] }, pose: { p: [0, -1.5, -13], q: NO_TURN } },
        { is: 'standin', part: 'small.pillar', unit, standIn: true, shape: { kind: 'cylinder', size: [0.8, 3, 0.8], axis: 'y' }, pose: { p: [2.5, 1.5, -7], q: NO_TURN } },
        { is: 'standin', part: 'small.log', piece: 'trunk', unit, standIn: true, shape: { kind: 'cylinder', size: [0.45, 0.45, 1.6], axis: 'z' }, pose: { p: [-1.5, 1.2, -6], q: swing } },
        { is: 'standin', part: 'small.log', piece: 'spike', unit, standIn: true, shape: { kind: 'box', size: [0.75, 0.05, 0.05] }, pose: { p: [-1.5, 1.2, -6], q: swing } },
        { is: 'standin', part: 'small.box', unit, standIn: true, shape: { kind: 'box', size: [0.4, 0.4, 0.4] }, pose: { p: [0.8, 0.2, -3], q: turnAboutY(30) } },
      ];
      // Straight ahead of the start, at the reading distance from the eyes: one line against the dark above the walls, one against the floor.
      const [up, ahead] = reading ? [READING_OFF_M, -Math.sqrt(reading.readDistanceM * reading.readDistanceM - READING_OFF_M * READING_OFF_M)] : [0, 0];
      const read: DrawList = reading
        ? [
            { is: 'words', id: 'small.read.dark', unit, text: READING_TEXT, at: [0, reading.eyeHeightM + up, ahead], letterHeightM: reading.letterHeightM, ...(reading.ask === READING_ASK.fade ? { shownTicks: tick } : {}) },
            { is: 'words', id: 'small.read.bright', unit, text: READING_TEXT, at: [0, reading.eyeHeightM - up, ahead], letterHeightM: reading.letterHeightM, ...(reading.ask === READING_ASK.fade ? { goesInTicks: Math.max(0, READING_GONE_AT - tick) } : {}) },
          ]
        : [];
      if (reading && reading.ask === READING_ASK.beside) {
        // Each stands on the line from the eyes to a place of the lower line, so that it covers that place in the picture; its size is the same share of its distance.
        const before = (x: number, beforeM: number, part: string): DrawThing => {
          const to = [x, -up, ahead];
          const far = Math.hypot(to[0], to[1], to[2]);
          const share = (far - beforeM) / far;
          return { is: 'standin', part, unit, standIn: true, shape: { kind: 'box', size: [READING_BESIDE.wideM * share, READING_BESIDE.highM * share, 0.02] }, pose: { p: [to[0] * share, reading.eyeHeightM + to[1] * share, to[2] * share], q: NO_TURN } };
        };
        list.push(before(READING_BESIDE.postX, READING_POST_BEFORE_M, 'small.read.post'), before(READING_BESIDE.wallX, READING_WALL_BEFORE_M, 'small.read.wall'));
      }
      // The fault a test asks for: the last thing of the list, the box, once more.
      if (faultFrom !== null && tick >= faultFrom) list.push(list[list.length - 1]);
      return part.taken ? [...list, ...read] : [...list, ...read, { is: 'words', id: 'small.take', unit, text: 'Take the box.', at: [0.8, 1.1, -3], letterHeightM: 0.06, why: 'the box was never picked up' }];
    },
  };
}

/** The one part of the small rig, and where its box stands: its near face 2.5 m ahead of the start, its top below the eyes. */
export const SMALL_RIG: { slot: string; part: string; size: Vec3; at: Vec3 } = { slot: 'smallrig', part: 'small.rig', size: [1.2, 0.9, 1.0], at: [-0.9, 0.45, -3.0] };

/**
 * The word of the address by which a test hands the seam the cameras of the judged views, as the build found them
 * in world/layout.json. The small world lies at a place of its own, so its other tests look from the walker's eyes.
 */
export const VIEW_CAMERAS = 'cameras';

/**
 * The word of the address by which a test gives a view of the config a state, as the config's `views.<view>.state`
 * does on the site: `<view>:<preset>:<tick>`. The states of the config itself name presets of the world, which the
 * small world has none of, and are left out of it.
 */
export const VIEW_STATE = 'state';

/**
 * The word of the address by which a test tells the seam that the small rig's slot is the slot of the walker's
 * hands and tools, as the site tells it of the hands' folder, and names the view whose still leaves them out, as
 * the build names the views that sit beside a picture: `<view>`.
 */
export const HANDS_OUT_OF = 'handsOutOf';

/**
 * The word of the address that adds the small rig to the page, and its value that tells the seam it is a rig that
 * moves by itself. `model` adds no small rig: it tells the seam that the slot of the built model (`model` in the
 * address) is such a rig, as the site does where a creature's folder hands in a built model for its part.
 */
export const RIG_WORD = { key: 'rig', told: 'told', untold: 'untold', model: 'model' } as const;
/** The word of the address by which the small rig says that its part waits in the world (the contract's `waiting`), as the hands' folder says of a tool on its post. */
export const WAITS_WORD = 'waits';

/**
 * A rig that moves by itself, as the tests have one: a box on the floor that turns with the tick, handed in by a
 * drawing of its own, as a creature's folder hands in its rig. It has no part in the state: the tick alone moves it.
 */
export function smallRig(unit: string, carried: string | null = null, waits = false, stands = false, holds = false): FolderDrawing<Standing | undefined> {
  return {
    // With `holds` the rig knows the contract's `heldUp`: its part held up is a place of the tests' own, its box then 2 m in front of that place and its light over it.
    ...(holds ? { heldUp: () => HELD_AT } : {}),
    // With `stands` the rig knows the contract's `stand`: its part on a walker who stands at a place is that place, and its box is then 2 m in front of him, its light over him.
    ...(stands ? { stand: (_part: Standing | undefined, _world: World, standing: Standing) => standing } : {}),
    // With `waits` the rig says its one part is not on the walker: it waits in the world, as a tool on its post does.
    ...(waits ? { waiting: () => [SMALL_RIG.part] } : {}),
    slot: SMALL_RIG.slot,
    draw(part, tick) {
      return [{ is: 'standin', part: SMALL_RIG.part, piece: 'body', unit, standIn: true, shape: { kind: 'box', size: SMALL_RIG.size }, pose: { p: part ? rigBefore(part) : SMALL_RIG.at, q: turnAboutY(90 * tick) } }];
    },
    ...(carried === null ? {} : { light: (part: Standing | undefined, _tick: number, _world: World, standing?: Standing) => (carried === CARRIED_WORD.out ? null : standing ? carriedOn(standing) : part ? carriedBy(part) : CARRIED_AT) }),
  };
}

/**
 * The word of the address that makes the small rig hand in the place of a light it carries, as the hands' folder
 * does for the lantern: `lit` gives a place, `out` gives null (none carried or lit). Without the word the rig has
 * no such function, as no folder of the repo had before the field.
 */
export const CARRIED_WORD = { key: 'carried', lit: 'lit', out: 'out' } as const;
/** Where the small rig's light is by the state: half a metre in front of the small model, where the small look's own flame stands. */
export const CARRIED_AT: Vec3 = [-0.7, 1.3, -2.5];
/** Where it rides on a walker who stands at a place in plan: over that place, and higher the further he is turned, so that the place tells that x, z and the heading all arrived. The tests' own numbers. */
export const carriedOn = (standing: Standing): Vec3 => [standing.x, 1 + Math.abs(standing.yawDeg) / 360, standing.z];
/** The word of the address by which the small rig knows the contract's `stand`, as the hands' folder does. */
export const STANDS_WORD = 'stands';
/** The word of the address by which the small rig knows the contract's `heldUp`, as the hands' folder does: its part held up into the walker's own view. */
export const HOLDS_WORD = 'holds';
/** The small rig's part held up: the tests' own numbers, away from where the state and a place have it. */
export const HELD_AT: Standing = { x: 0.5, z: 0.25, yawDeg: 20 };
/**
 * The word of the address by which a test names the view that is the small rig's own, as the build names the unit
 * of each view beside no picture, and tells the seam that the rig's folder is that unit's: `<view>`.
 */
export const OWN_VIEW = 'ownView';
/** Where the rig's box is on a walker who stands at a place: 2 m in front of him, at the height it has at its own place. */
export const rigBefore = (standing: Standing): Vec3 => [standing.x - 2 * Math.sin((standing.yawDeg * Math.PI) / 180), SMALL_RIG.at[1], standing.z - 2 * Math.cos((standing.yawDeg * Math.PI) / 180)];
/** Where the rig's light is by the part of such a walker: over him, a metre higher than `carriedOn` has it, so that the place tells which way it was asked. */
export const carriedBy = (standing: Standing): Vec3 => [standing.x, 2 + Math.abs(standing.yawDeg) / 360, standing.z];
/**
 * The word of the address by which a test gives a view of the config a place, as the config's `views.<view>.place`
 * does on the site: `<view>:<x>:<z>` and, for a point to look at, `:<x>:<y>:<z>` after it; or `<view>:of:<other view>`.
 */
export const VIEW_PLACE = 'place';

/** What stops the walker in the small world, as the `colliders` view is handed it. */
/**
 * A built model in the small world: the address names its file (`model=<path from the root of the repo>`), and
 * it stands before the walker at the start, a little to the left, with its face to him. `piece` gives it a label
 * and `node` names the one node of the file it draws. `files` names a file for a tier beside it, as
 * `<tier>:<path>` with a comma between: the thing hands them in as its `files`, the same at every tier. `also`
 * names the file of a second model, handed in after the first and standing at the very same place: where their
 * faces lie in one plane, the frame shows which of the two was drawn later.
 */
export const MODEL_WORD = { key: 'model', piece: 'piece', node: 'node', far: 'far', dome: 'dome', bones: 'bones', files: 'files', also: 'also' } as const;
/** The label of the second model that the word `also` adds. */
export const ALSO_PIECE = 'also';
/**
 * How the word `bones` of the address sets a bone of the small model: `<name>:<degrees>` turns the bone by so
 * many degrees about its own z at every tick; `<name>:tick` leaves it out at the first tick and turns it by
 * BONE_DEGREES_A_TICK degrees a tick from then on, so that a frame tells its tick by the bend.
 */
export const BONE_WITH_TICK = 'tick';
export const BONE_DEGREES_A_TICK = 5;
const turnAboutZ = (degrees: number): Quat => [0, 0, Math.sin((degrees * Math.PI) / 360), Math.cos((degrees * Math.PI) / 360)];
export const SMALL_MODEL: { slot: string; part: string; at: Vec3 } = { slot: 'smallmodel', part: 'small.model', at: [-0.7, 1.3, -3] };

export function smallModel(unit: string, file: string, piece: string | null = null, node: string | null = null, bones: string | null = null, files: string | null = null, also: string | null = null): FolderDrawing<undefined> {
  const [bone, how] = bones === null ? [null, ''] : bones.split(':');
  const byTier = files === null ? {} : { files: Object.fromEntries(files.split(',').map((one) => [one.slice(0, one.indexOf(':')), one.slice(one.indexOf(':') + 1)])) };
  return {
    slot: SMALL_MODEL.slot,
    draw(_part, tick) {
      const set = bone === null || (how === BONE_WITH_TICK && tick === 0) ? {} : { bones: { [bone]: { q: turnAboutZ(how === BONE_WITH_TICK ? BONE_DEGREES_A_TICK * tick : Number(how)) } } };
      const first = { is: 'model' as const, part: SMALL_MODEL.part, unit, standIn: false as const, file, ...byTier, ...(piece === null ? {} : { piece }), ...(node === null ? {} : { node }), ...set, pose: { p: SMALL_MODEL.at, q: NO_TURN } };
      return also === null ? [first] : [first, { is: 'model' as const, part: SMALL_MODEL.part, unit, standIn: false as const, file: also, piece: ALSO_PIECE, pose: { p: SMALL_MODEL.at, q: NO_TURN } }];
    },
  };
}

export const SMALL_COLLIDERS: ColliderPicture[] = [
  { shape: { kind: 'wall', outline: [[-4, 2], [-4, -10], [4, -10]], heightM: 3, thicknessM: 0.4, closed: false }, pose: { p: [0, 0, 0], q: NO_TURN } },
  { shape: { kind: 'cylinder', size: [0.8, 3, 0.8], axis: 'y' }, pose: { p: [2.5, 1.5, -7], q: NO_TURN } },
];
