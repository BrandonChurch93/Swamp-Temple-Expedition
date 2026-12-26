// The drawing contract (kit/08-BUILD-ORDER.md, Phase 2; kit/05-ARCHITECTURE.md, The state): the types by
// which a folder tells the engine what stands in the world at a tick. The picture is a function of the
// state and the tick, so this list is the only thing that feeds it. No three.js type crosses this line:
// everything here is plain data, in metres, in the frame of world/layout.json (+y up, -z into the site).
//
// FOR THE BUILDER OF A FOLDER. What you write, and how the engine finds it:
//
// 1. One file named `draw.ts` at the top of your folder: `src/scenes/<unit>/draw.ts`,
//    `src/creatures/<id>/draw.ts`, `src/hands/draw.ts`. It exports one constant named `drawing`:
//
//        import type { FolderDrawing } from '../../core/draw.ts';
//        export const drawing: FolderDrawing<MyPartOfTheState> = {
//          slot: 'gate',                              // the name of your slot in the one state (the contract of src/walk/)
//          draw(part, tick, world) { return [...]; }, // your part of the state, the tick and the world in, the things to draw out
//        };
//
//    `world` is the `World` of src/walk/contract.ts: made once, the same for the whole walk. Its `sources`
//    are the loaded and checked config, world/layout.json, world/inventory.json and the sound list, the
//    same ones the walk steps on: take the sizes of a room from there, and load no file by yourself.
//
// 2. The engine gathers every such file by its place, at build time (one pattern over the three folders
//    above, kept in the engine). A new unit's folder with a `draw.ts` is drawn with no edit of the engine,
//    and you never edit src/core/ or src/capture/ to be seen. The engine imports nothing else of yours.
// 3. `draw` is a pure function of its three arguments. It reads no clock, no random number, no device and
//    no variable of a module that changes: the same part of the state, the same tick and the same world
//    give the same list, on any machine, alone or after any other tick. What moves, moves in the state.
// 4. Every thing names its `part` (the id of its row in parts/PARTS.json) and its `unit` (a key of `units`
//    in config/showcase.json). A stand-in carries `standIn: true` in the data: the `standins` view,
//    info() and the checks read the flag from this same list, and there is no second list.
// 5. A stand-in is plain and unlit (kit/03-METHOD.md, line 71): you give its shape, size and pose and
//    nothing for the look. The engine picks the grey. No colour, surface or light crosses this line.
//    A pose is the walk's own `Pose { p, q }` (src/walk/contract.ts), and so are `Vec3` and `Quat`: a pose
//    of the state is handed to a thing to draw as it stands. The shapes here are a stand-in's own: a
//    `BoxShape` of this file is centred on its pose, and is not the `BoxShape` of the walk's ground.
// 6. A creature's grey rig and a hand are sets of stand-ins, one a piece, each with its own pose at the
//    tick: give them the same `part` and a `piece` name each ("thigh.L2", "blade").
// 7. Keep `part` and `piece` the same from tick to tick for the same thing: the engine keeps what it has
//    built under those two names and only moves it. A thing that is gone is left out of the list.
// 8. Words that float in the world are data too (`Words`): the text, the place, the height of the letters.
//    The engine turns them to the walker and draws them in the look of `messages.look`.
// 9. Later, built by nobody now: a `BuiltModel` names the file of a built model. It will join the same
//    list in the place of the stand-ins of its part, and the part's flag goes with them.
// 10. Water that flies (a torrent, spray) is a `Particles`: one source as plain data, and no particle. The
//    engine reckons where each particle is from the source and the tick alone (./particles.ts), so the
//    same tick is the same picture and nothing is kept from one picture to the next.
//
// THE KEYS OF THE CONFIG A FOLDER READS. The page carries a cut of config/showcase.json and never the
// whole file (addendum 005, rule 9). A folder whose code runs on the page names what it reads, in one file
// named `config-paths.ts` at the top of the folder (`src/walk/config-paths.ts`, `src/hands/config-paths.ts`,
// `src/scenes/config-paths.ts` or `src/scenes/<unit>/config-paths.ts`, `src/creatures/config-paths.ts`,
// `src/perform/config-paths.ts`), which exports one constant and imports nothing:
//
//        export const configPaths: readonly string[] = ['walk.walkSpeedMps', 'danger.flashSeconds', 'hands.items'];
//
// Each entry is a path of keys from the top of the config, joined by dots. A path to a number or a text
// carries that key; a path to an object or a list carries it whole. Name the smallest thing you read. The
// build gathers every such file by its place, as it gathers a `draw.ts`, and the page's cut is the union
// of the lists and the engine's own: a key in no list is not on the page, and code that reads it there
// fails loudly at the start. Until a folder has its list, the page carries whole the top objects that
// folder's code reads. world/layout.json, world/inventory.json and the sound list go to the page whole.
//
// A change to this file is a message to the lead first: three folders build against it.

import type { Pose, Quat, Vec3, World } from '../walk/contract.ts';

// One vocabulary with the one state: a place or a size is the walk's `Vec3` ([x, y, z] in metres), a turn
// its `Quat` (a unit quaternion [x, y, z, w]; no turn is [0, 0, 0, 1]), a pose its `Pose { p, q }`.
export type { Pose, Quat, Vec3 };

/** A point of an outline, seen from above: x and z in the thing's own frame, in metres. */
export type PlanPoint = readonly [number, number];

/** No turn. Frozen: it is one constant for every list, and nothing may write to it. */
export const NO_TURN: Quat = Object.freeze([0, 0, 0, 1]) as unknown as Quat;

/** A turn about the upright axis, in degrees, as world/layout.json gives it (`turn_y_deg`). */
export function turnAboutY(degrees: number): Quat {
  const half = (degrees * Math.PI) / 360;
  return [0, Math.sin(half), 0, Math.cos(half)];
}

/** A box, centred on its pose: its full sizes along its own x, y and z. */
export interface BoxShape {
  kind: 'box';
  size: Vec3;
}

/**
 * A cylinder, centred on its pose, round about one of its own axes. `size` is its full extent along its
 * own x, y and z, as world/layout.json gives it: the extent along `axis` is its length, the other two
 * are its widths across (they may differ: an oval).
 */
export interface CylinderShape {
  kind: 'cylinder';
  size: Vec3;
  axis: 'x' | 'y' | 'z';
}

/**
 * A floor from an outline: a flat slab whose top face lies at the height of its pose, with the outline's
 * points in order around it, and `thicknessM` of body below the top face.
 */
export interface FloorShape {
  kind: 'floor';
  outline: readonly PlanPoint[];
  thicknessM: number;
}

/**
 * A wall from an outline: it stands along the line through the outline's points, from the height of its
 * pose up by `heightM`, `thicknessM` thick about the line. `closed` joins the last point to the first.
 */
export interface WallShape {
  kind: 'wall';
  outline: readonly PlanPoint[];
  heightM: number;
  thicknessM: number;
  closed: boolean;
}

/**
 * A sheet of water at the height of its pose, inside the outline. `depthM` is how deep the water stands
 * under the sheet where the folder knows it, for the `water` view; null where it does not.
 */
export interface WaterShape {
  kind: 'water';
  outline: readonly PlanPoint[];
  depthM: number | null;
}

export type StandInShape = BoxShape | CylinderShape | FloorShape | WallShape | WaterShape;

/** A stand-in: a plain unlit shape that says in the data that it is one. */
export interface StandIn {
  is: 'standin';
  /** The id of its part (its row in parts/PARTS.json). */
  part: string;
  /** Its unit: a key of `units` in config/showcase.json. */
  unit: string;
  /** Always true: the flag the `standins` view, info() and the checks read. */
  standIn: true;
  /** The piece of a set (a bone of a rig, a finger, a blade). Left out where the part is one shape. */
  piece?: string;
  shape: StandInShape;
  pose: Pose;
}

/** Words that float in the world. The engine turns them to the walker; they are never fixed to the screen. */
export interface Words {
  is: 'words';
  /** The id of the message (a key of `messages.items`, or the folder's own name for it). */
  id: string;
  unit: string;
  text: string;
  /** The middle of the line of letters, in metres. */
  at: Vec3;
  /** The height of a capital letter, in metres. */
  letterHeightM: number;
  /** Inside this distance, keep the letters at the angle they subtend here. Absent for fixed-size words. */
  capNearM?: number;
  /** Why it shows, in a few plain words, for the `messages` view ("the machete was never picked up"). May be left out. */
  why?: string;
  /**
   * For how many ticks the line has stood before this one: 0 at the tick it comes. With it the engine lets the
   * line come softly, over the length the config gives. Left out, the line is whole from its first tick.
   */
  shownTicks?: number;
  /**
   * In how many ticks from this one the line is gone, once its going has begun. With it the engine lets the line
   * go softly, over the length the config gives. Left out, the line is whole until it leaves the list.
   */
  goesInTicks?: number;
}

/** Size a fresh picture from the original line, never from the preceding picture. Its place stays fixed. */
export function wordsForEyes(words: Words, eyes: readonly number[]): Words {
  const cap = words.capNearM;
  if (cap === undefined) return words;
  const [x, y, z] = words.at;
  const distance = Math.hypot(x - eyes[0], y - eyes[1], z - eyes[2]);
  // Reconstructing the nominal distance from world coordinates can lose a few low bits.
  if (distance >= cap * (1 - 8 * Number.EPSILON)) return words;
  const scale = Math.max(Number.EPSILON, distance / cap);
  return { ...words, letterHeightM: Math.max(Number.MIN_VALUE, words.letterHeightM * scale) };
}

/**
 * A built model, named by its file. The engine loads the file with the maps it names and draws it where its
 * pose puts it (./models.ts; the lead's ruling of 7:54 AM MT, Dec 3, 2026).
 *
 * What the file must be: binary glTF (`.glb`) under `public/`, in metres, +y up, in the frame of
 * world/layout.json when its pose is no turn at [0, 0, 0] (so -z is into the site; glTF's own +z is the
 * model's front). Its origin is the point the pose places; the pose turns and places and never scales, so the
 * file holds the model at its true size. Its maps lie inside the file or beside it, named from its own folder.
 *
 * The colours a file gives its corners (`COLOR_0` of glTF) are the look's masks, never a colour (the lead's
 * ruling of 9:00 AM MT, Dec 3, 2026): red where moss gathers, green where wet gathers, blue how open the skin
 * is. The drawer leaves them out of the file's own material, so a model with no look on it shows its plain
 * colour, and hands them to the look on the shapes it dresses (./look-hook.ts, `dressModel`: the attribute
 * `color` of each mesh's geometry).
 */
export interface BuiltModel {
  is: 'model';
  /** Contact spheres of the carry at this tick, in world metres, independent of which file is drawn.
   * Strength scales the displacement from zero to one (full contact, the default).
   * A depth-only palm presses stems without pushing a leaf sideways. */
  carryPress?: readonly { at: Vec3; radiusM: number; strength?: number; depthOnly?: true }[];
  /** The whole, world-space model gives way inside its own unturned stand-in box. */
  yieldsToCarry?: true | 'left';
  /** A right leaf on the one whole held journal. Centre and yaw are in the authored file, not the palm. */
  folio?: {
    centre: Vec3; yawDeg: number; turn01: number; bowRad: number; inkColour: Vec3;
    leafGapM: number; inkLiftM: number; doorScale: number;
  };
  part: string;
  unit: string;
  /**
   * False for a part that is built. True where the file is drawn for a part that is still a stand-in (its row in
   * parts/PARTS.json reads so): the flag is in the data as it is on a `StandIn`, the `standins` view marks the
   * model, and the flag and the stand-in parts of the picture count it (`flaggedOf`). The picture draws the file
   * as it draws any other (the lead's ruling of 7:25 PM MT, Dec 9, 2026, note n3635).
   */
  standIn: boolean;
  /** A label of the scene's own beside the part (one part in two files, "whole" and "cut"). It names nothing in the file. */
  piece?: string;
  /** Once per replacement file: retain this previously placed piece of the same part and unit until loaded, even on file failure. */
  keepPieceWhileLoading?: string;
  /**
   * Where it is given, the name of one node of the file: that node alone is drawn at the pose, and its rest
   * place in the file is not read (a body in parts on pivots, each part placed by a rig). A name the file does
   * not hold is not drawn, and is said. Where it is left out the whole file is drawn.
   */
  node?: string;
  /**
   * For a file that carries a skin (a skeleton that bends its mesh): the bones the unit sets at this tick, each
   * by the name the file gives it. A bone that is not named rests as the file has it. Nothing is kept from one
   * tick to the next: every bone is put back to its rest and then set from this list, so the same list gives
   * the same shape whatever was drawn before. No action of the file is played and no clock is read. A name the
   * file's skeleton does not hold is not drawn, and is said. A thing names bones or a node, not both.
   */
  bones?: Readonly<Record<string, BoneSet>>;
  /** The model's file, as a path from the root of the repo: a `.glb` under `public/`, in plain names. */
  file: string;
  /**
   * Where it is given, the file of the thing by tier: one path under a tier's name, as `tiers` of the config
   * names the tiers, each a path as `file` is. The drawer draws the one of the page's tier, and the one of the
   * new tier once the page's tier is changed; at a tier that is not named here it draws `file`. A scene is not
   * told the tier: it hands the same list at every tier, and the same tick is the same list. The files of one
   * thing differ in how fine they are and in nothing a tick sets: the node, the bones and the names of the
   * materials are the same in each.
   */
  files?: Readonly<Record<string, string>>;
  /**
   * Opt-in, for a model whose file may be missing: the stand-in that is drawn in the model's stead once the read
   * asked for its file of now has ended without the file, be it the read or the parse that failed (./models.ts,
   * `substituteOf`). It is of the same part, unit and piece. It stands for nothing else: not for a file on its
   * way, a spare's miss, a file of another tier, a node the file lacks or a look that does not dress it. The
   * list, the files asked for and the count of the failed stay as they are.
   */
  failedStandIn?: StandIn;
  pose: Pose;
}

/**
 * Where a unit sets one bone, in the frame of the bone's parent in the file (as glTF holds a node): its turn,
 * and its place in metres where the bone also moves. Where `p` is left out the bone stays at its rest place and
 * only turns, about its own origin: a joint.
 */
export interface BoneSet {
  q: Quat;
  p?: Vec3;
}

/**
 * The light of one group, as the drawer of models takes it. Colours are linear, 0 to 1 a channel and more
 * where a light is brighter than white paper; `strength` multiplies them.
 *   far   light from far off, like the sun: `to` points from the world at the light.
 *   dome  soft light from all round: the colour from above and the colour from below.
 *   point light from one place, like a flame: `at` in the world, in metres; it reaches `reachM` and no further.
 *         `leastM`, where it is given and over 0: a surface nearer the light than that is lit as if it stood
 *         `leastM` away. The distance is held from below before the fall with its square; the fade to the reach
 *         reads the true distance. Left out or 0: the light as it was before the field was.
 */
export type GroupLight =
  | { kind: 'far'; to: Vec3; colour: Vec3; strength: number }
  | { kind: 'dome'; above: Vec3; below: Vec3; strength: number }
  | { kind: 'point'; at: Vec3; colour: Vec3; strength: number; reachM: number; leastM?: number };

/** The light at a tick, by the name of its group (`look.lightGroups` of the config). A group left out is off. */
export type Lights = Readonly<Record<string, GroupLight>>;

/**
 * The look (src/world/, the quality team's), as plain data: the light by group, pure, by tick, from the same
 * world every folder's drawing reads. What of the look draws is in ./look-hook.ts, where the page finds it too.
 */
export interface WorldLook {
  /**
   * The light groups at a tick. `carriedLight` is where the light the walker carries is at this tick (the place a
   * folder's `light` gives, below); it is handed only where a folder hands one in, and is null where none is
   * carried or lit. The look hands its group for it as a light from one place, with its own colour, strength and
   * reach: the engine holds no number of the light.
   */
  lights(tick: number, world: World, carriedLight?: Vec3 | null): Lights;
}

/** What a picture holds of the light the walker carries (src/core/standins.ts, WorldPicture). */
export interface Carried {
  /**
   * Where the light the walker carries is at this tick, in the world, in metres; null where none is carried or
   * lit. Left out where no folder hands in such a place (FolderDrawing.light, below): the picture is then drawn
   * byte for byte as it was before the field.
   */
  carriedLight?: Vec3 | null;
}

/** Where a walker stands in plan for a still: x and z in the world, in metres, and the way he faces, in degrees, as the walk's `yawOf` reads a turn. */
export interface Standing {
  x: number;
  z: number;
  yawDeg: number;
}

/**
 * A mark on the water at a tick (kit/03-METHOD.md, Water; the lead's note n2410, Dec 4, 2026, 6:11 AM MT, point 2):
 * whoever moves through the water gives it and draws nothing of it. The look draws it in the water's own surface.
 * Plain data, in metres, in the world's frame. The engine keeps nothing between pictures: what is seen of a mark
 * at a tick is in the marks of that tick. A ring names the tick it was born at and spreads from its place since
 * then; a body that moves hands its mark anew at every tick, with that tick, its heading and its speed.
 */
export interface WaterMark {
  /** The id of the part that gives the mark (its row in parts/PARTS.json), and its unit (a key of `units` in the config). */
  part: string;
  unit: string;
  /** Where it meets the water. */
  at: Vec3;
  /** The tick of the fixed clock at which it was made: a whole number, 0 or more, and never after the picture's tick. */
  bornTick: number;
  /** How strong, from 0 (none) to 1. */
  strength: number;
  /** Which way it moves in plan, in degrees, as the walk's `yawOf` reads a turn. Left out: it does not move (a ring). */
  headingDeg?: number;
  /** How fast it moves along that heading, in metres a second, 0 or more. Left out: it does not move. */
  speedMps?: number;
}

/**
 * A built sheet of water: the water of a part whose surface a look draws (kit/03-METHOD.md, Water). It lies as a
 * stand-in sheet lies: at the height of its pose, inside its outline, as deep as it says. It says in the data that
 * it is no stand-in, and it names no file: the surface is code under src/world/. The thing itself draws no water in
 * the clean picture where a look draws; it says where the water lies and that it is built, and the drawer's views
 * read it as they read a stand-in sheet. A scene makes one from the sheet it has with `builtWaterOf`.
 */
export interface BuiltWater {
  is: 'water';
  /** The id of its part (its row in parts/PARTS.json). */
  part: string;
  /** Its unit: a key of `units` in config/showcase.json. */
  unit: string;
  /** Always false: it is built, and `standInsOf` never gives it. */
  standIn: false;
  /** The piece of a water in several sheets, as a stand-in's. Left out where the part is one sheet. */
  piece?: string;
  /** The same shape a stand-in sheet has: its outline in plan and how deep the water stands under it. */
  shape: WaterShape;
  pose: Pose;
}

/** The most particles one source may have in the air at once: `perSecond * lifeS` of a source is never over it. */
export const PARTICLES_MOST = 512;

/** The most particles all the sources of one list may have in the air at once. */
export const PARTICLES_MOST_LIST = 2048;

/**
 * A source of particles (the lead's word of Dec 11, 2026, 3:20 AM MT, on the plan of n4070): water that flies,
 * as a torrent out of a wall or spray where fast water meets standing water. It is plain data and holds no
 * particle: the engine reckons each particle's place from these fields and the tick (./particles.ts,
 * `particlesAt`), so the same source at the same tick is the same picture, alone or after any other tick, and
 * nothing is kept between pictures (the rule a `WaterMark` stands on). It is built by code, never a stand-in.
 * A particle is reckoned from the source as it is handed at this tick: a source whose pose or box moves carries
 * the particles it has in the air with it.
 */
export interface Particles {
  is: 'particles';
  /** The id of its part (its row in parts/PARTS.json). */
  part: string;
  /** Its unit: a key of `units` in config/showcase.json. */
  unit: string;
  /** Always false: it is built, and `standInsOf` never gives it. */
  standIn: false;
  /** One source of a part in several ("left", "right"). Left out where the part is one source. */
  piece?: string;
  /**
   * Where the source stands: the place its box is measured from, as every other thing of a list is placed.
   * A source is placed and never turned (its turn is [0, 0, 0, 1]): its speed says where the water goes.
   */
  pose: Pose;
  /** Where the particles are born: a box by its least and its greatest corner, in metres from the place of its pose, along the world's axes. */
  box: { min: Vec3; max: Vec3 };
  /** The speed each leaves with, in metres a second, in the world's frame. */
  speed: Vec3;
  /** How far a particle's own speed strays from `speed` on each axis, in metres a second: 0 or more. */
  scatter: number;
  /** How fast they are pulled down, in metres a second squared: 0 or more. */
  pull: number;
  /** How many are born a second: above zero. */
  perSecond: number;
  /** How long each is drawn, in seconds: above zero. */
  lifeS: number;
  /** The side of one particle, in metres: above zero. */
  sizeM: number;
  /** The name of the surface a look draws it in, as a made file names its materials ("foam", or the name the look's row of the torrents is found by). */
  surface: string;
  /** The seed its places are reckoned from: a whole number, the state's seed or one made of it. */
  seed: number;
  /** The tick of the fixed clock at which the source began: a whole number, 0 or more. Before it nothing is drawn. */
  bornTick: number;
  /** A height in metres, in the world's frame, under which a particle is not drawn (the water it falls into). Left out, none. */
  floorYM?: number;
  /**
   * A round kept clear, seen from above: a point of the floor plan (x and z, metres, the world's frame) and a
   * distance above zero. A particle nearer to the point than that, seen from above, is not drawn at that tick, at
   * whatever height it is (the round about a walker's eyes that the escape's grit keeps clear, the lead's ruling
   * EC-6 of Dec 14, 2026, point 1). It is said by the list of each tick and kept by no one. Left out, none.
   */
  clearOf?: { at: [number, number]; withinM: number };
}

/** One thing to draw. */
export type DrawThing = StandIn | Words | BuiltModel | BuiltWater | Particles;

/** What stands in the world at a tick, as far as one folder knows. */
export type DrawList = readonly DrawThing[];

/** What a folder hands the engine: the name of its slot in the state, and one pure function of three arguments. */
export interface FolderDrawing<Part = unknown> {
  /** The name of the folder's slot in the one state (the contract of src/walk/). */
  slot: string;
  /**
   * From the folder's own part of the state, the tick, and the world that is made once and is the same for
   * the whole walk (its `sources`: the config, the layout, the inventory, the sound list) to the things to draw. Pure.
   */
  draw(part: Part, tick: number, world: World): DrawList;
  /**
   * Left out by every folder but the one whose thing gives the light the walker carries (the hands'). Where the
   * flame of that light is in the world at this part of the state, in metres; null where none is carried or lit.
   * With `standing`: where it rides on a walker who stands at that place in plan and faces that way, whatever the
   * state says of where he is (the stills that sit beside a picture, kit/04-LOOK.md, 4. The lens and camera).
   * Pure, like `draw`. A folder that hands none leaves the picture as it is: no field, the same bytes.
   */
  light?(part: Part, tick: number, world: World, standing?: Standing): Vec3 | null;
  /**
   * Left out by every folder but the hands'. The part ids of the things of `draw`'s list, at this same part of
   * the state, that are not on the walker: a thing that waits where the table has it (on its post, on its
   * hook) or lies in the world, and what holds it there. A still that sits beside a picture leaves out what
   * the hands' folder hands in and is on the walker, and keeps these, since the picture shows them where it
   * shows their place (the lead's note n2160, Dec 4, 2026, 12:30 AM MT, point 1a). A folder without the
   * member: nothing of its list is kept in such a still. Pure, like `draw`.
   */
  waiting?(part: Part, tick: number, world: World): readonly string[];
  /**
   * Left out by every folder but the hands'. The part of the state of a walker who stands at a place in plan and
   * faces that way, the rest as this part has it: `draw` and `light` of it are his things and his flame. Null
   * where he could not stand there (no floor). A still beside no picture whose view names a place away from the
   * walker of its state is drawn with it (`views.<view>.place`; the lead's notes n2145, point 6, and n2160,
   * point 1c: such a still is lit by the lantern that is seen). A folder without it draws its list as the state
   * has it.
   */
  stand?(part: Part, world: World, standing: Standing): Part | null;
  /**
   * Left out by every folder but the one whose things the walker can hold up before his eyes (the hands'). The
   * part of the state of the same walker with what he holds held up into his own view, the rest as this part has
   * it: `draw` and `light` of it are his things and his flame so held. The state is not moved by it. A still
   * beside no picture whose view names the folder's own unit (`views.<view>.unit`) is drawn with it: the still of
   * a folder's own view shows what the folder makes, where the walker at rest holds it under the frame (the
   * lead's note n2145, point 6: "what falls outside the frame is not seen"). Every other still, every take and
   * every frame of a visitor's page draws the part as the state has it. Pure, like `draw`. A folder without the
   * member: its part is drawn as the state has it, the same bytes as before the member was.
   */
  heldUp?(part: Part, tick: number, world: World): Part;
  /**
   * Left out by every folder but the one whose things are on the walker's hands (the hands'). The part of the
   * state as it is drawn at a frame of a session in a headset, between two ticks: each hand the device tracks
   * where the device has it at that frame, and what that hand holds with it, the rest as this part has it.
   * `hands` are the poses the device gives, in the rig's frame, as an input of a tick has them (a hand left out
   * is not tracked and stays); `by` is the rig of the state and how far the walk lays the walker lower
   * (walker.sunkM). `draw` and `light` of it are his things and his flame at that frame. The state is not moved
   * by it: the walk reads the device at a tick alone. A frame of a session is drawn with it (src/capture/
   * interface.ts); every still, every take and the flat page draw the part as the state has it. Pure, like
   * `draw`. A folder without the member: its part is drawn as the state has it, the same bytes as before it.
   */
  tracked?(part: Part, tick: number, world: World, hands: Partial<Record<'main' | 'other', Pose>>, by: { rig: { p: Vec3; yawDeg: number }; sunkM?: number }): Part;
  /**
   * Left out by every folder whose things do not move through the water. The marks its things leave on the water
   * at this part of the state (`WaterMark`, above): the engine lays them into the picture of the tick as
   * `waterMarks` (src/core/standins.ts, WorldPicture), every folder's after the other in the folders' own order,
   * and draws nothing of them. Pure, like `draw`. Where no folder has the member the picture has no such field
   * and is the same bytes as before it.
   */
  marks?(part: Part, tick: number, world: World): readonly WaterMark[];
}

/** What is wrong with a list of marks on the water handed in at a tick, in words; an empty list where nothing is. */
export function markFaultsOf(list: unknown, tick: number, units: readonly string[]): string[] {
  if (!Array.isArray(list)) return ['The marks on the water are not a list.'];
  const faults: string[] = [];
  const number = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
  list.forEach((mark: Partial<WaterMark> | null, i) => {
    const at = `Mark ${i}`;
    if (mark === null || typeof mark !== 'object') { faults.push(`${at} is not an object.`); return; }
    if (typeof mark.part !== 'string' || mark.part === '') faults.push(`${at} names no part.`);
    if (typeof mark.unit !== 'string' || !units.includes(mark.unit)) faults.push(`${at} names the unit "${String(mark.unit)}", which is no key of \`units\` in the config.`);
    if (!Array.isArray(mark.at) || mark.at.length !== 3 || !mark.at.every(number)) faults.push(`${at} has no place of three numbers.`);
    if (!Number.isInteger(mark.bornTick) || (mark.bornTick as number) < 0 || (mark.bornTick as number) > tick) faults.push(`${at} was born at tick ${String(mark.bornTick)}: a whole number from 0 to the picture's tick ${tick} is asked.`);
    if (!number(mark.strength) || mark.strength < 0 || mark.strength > 1) faults.push(`${at} has the strength ${String(mark.strength)}: a number from 0 to 1 is asked.`);
    if (mark.headingDeg !== undefined && !number(mark.headingDeg)) faults.push(`${at} has a heading that is no number.`);
    if (mark.speedMps !== undefined && (!number(mark.speedMps) || mark.speedMps < 0)) faults.push(`${at} has the speed ${String(mark.speedMps)}: a number of 0 or more is asked.`);
    const strange = Object.keys(mark).filter((k) => !['part', 'unit', 'at', 'bornTick', 'strength', 'headingDeg', 'speedMps'].includes(k));
    if (strange.length) faults.push(`${at} holds ${strange.map((k) => `\`${k}\``).join(', ')}, which a mark on the water does not have.`);
  });
  return faults;
}

/** Every stand-in of a list: the one place the `standins` view, info() and the checks take them from. */
export function standInsOf(list: DrawList): StandIn[] {
  return list.filter((thing): thing is StandIn => thing.is === 'standin');
}

/** A sheet of water of a list: a stand-in whose shape is a water, or a built sheet. */
export type WaterSheet = (StandIn & { shape: WaterShape }) | BuiltWater;

/** Every sheet of water of a list, stand-in or built: the one place the views, a look and the checks take them from. */
export function waterSheetsOf(list: DrawList): WaterSheet[] {
  return list.filter((thing): thing is WaterSheet => thing.is === 'water' || (thing.is === 'standin' && thing.shape?.kind === 'water'));
}

/** Every source of particles of a list: the one place the drawer, info() and the checks take them from. */
export function particlesOf(list: DrawList): Particles[] {
  return list.filter((thing): thing is Particles => thing.is === 'particles');
}

/**
 * The same sheet as built: its part, unit, piece, shape and pose as they stand, the flag false. It refuses a
 * stand-in whose shape is no water, in words: nothing but a sheet of water is built this way.
 */
export function builtWaterOf(sheet: StandIn): BuiltWater {
  if (sheet.is !== 'standin' || sheet.shape?.kind !== 'water') {
    throw new Error(`builtWaterOf: "${String(sheet.part)}" is no stand-in sheet of water (its shape is "${String(sheet.shape?.kind)}")`);
  }
  return { is: 'water', part: sheet.part, unit: sheet.unit, standIn: false, ...(sheet.piece === undefined ? {} : { piece: sheet.piece }), shape: sheet.shape, pose: sheet.pose };
}

/**
 * Every thing of a list that carries the flag of a stand-in: the stand-ins, and the built models that are drawn
 * for a part that is still one. What the picture's flag and its stand-in parts are counted from.
 */
export function flaggedOf(list: DrawList): (StandIn | BuiltModel)[] {
  return list.filter((thing): thing is StandIn | BuiltModel => (thing.is === 'standin' || thing.is === 'model') && thing.standIn === true);
}

const finite = (values: readonly number[]) => values.every((v) => typeof v === 'number' && Number.isFinite(v));
const positive = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v > 0;
const named = (v: unknown) => typeof v === 'string' && v.length > 0;

function poseFaults(pose: Pose | undefined): string[] {
  if (!pose || !Array.isArray(pose.p) || pose.p.length !== 3 || !finite(pose.p)) return ['its place is not three numbers'];
  if (!Array.isArray(pose.q) || pose.q.length !== 4 || !finite(pose.q)) return ['its turn is not four numbers'];
  const length = Math.hypot(...pose.q);
  return Math.abs(length - 1) > 1e-6 ? [`its turn is not a unit quaternion (length ${length})`] : [];
}

function outlineFaults(outline: readonly PlanPoint[] | undefined, least: number): string[] {
  if (!Array.isArray(outline) || outline.length < least) return [`its outline has fewer than ${least} points`];
  return outline.every((p) => Array.isArray(p) && p.length === 2 && finite(p)) ? [] : ['a point of its outline is not two numbers'];
}

function shapeFaults(shape: StandInShape | undefined): string[] {
  if (!shape) return ['it has no shape'];
  switch (shape.kind) {
    case 'box':
      return Array.isArray(shape.size) && shape.size.length === 3 && shape.size.every(positive) ? [] : ['the sizes of its box are not three numbers above zero'];
    case 'cylinder':
      if (!(Array.isArray(shape.size) && shape.size.length === 3 && shape.size.every(positive))) return ['the sizes of its cylinder are not three numbers above zero'];
      return ['x', 'y', 'z'].includes(shape.axis) ? [] : ['the axis of its cylinder is not x, y or z'];
    case 'floor':
      return [...outlineFaults(shape.outline, 3), ...(positive(shape.thicknessM) ? [] : ['the thickness of its floor is not a number above zero'])];
    case 'wall':
      return [
        ...outlineFaults(shape.outline, 2),
        ...(positive(shape.heightM) ? [] : ['the height of its wall is not a number above zero']),
        ...(positive(shape.thicknessM) ? [] : ['the thickness of its wall is not a number above zero']),
        ...(typeof shape.closed === 'boolean' ? [] : ['its wall does not say whether it is closed']),
      ];
    case 'water':
      return [...outlineFaults(shape.outline, 3), ...(shape.depthM === null || positive(shape.depthM) ? [] : ['the depth of its water is neither null nor a number above zero'])];
    default:
      return [`its shape "${String((shape as { kind?: unknown }).kind)}" is not a shape of the contract`];
  }
}

const three = (v: unknown): v is Vec3 => Array.isArray(v) && v.length === 3 && finite(v);

// Read each coordinate: Array.every skips holes, which would put undefined in the field.
const carryPoint = (v: unknown): v is Vec3 => Array.isArray(v) && v.length === 3 &&
  Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);

export function validPress(sphere: NonNullable<BuiltModel['carryPress']>[number]): boolean {
  return carryPoint(sphere?.at) && positive(sphere.radiusM) &&
    (sphere.depthOnly === undefined || sphere.depthOnly === true) &&
    (sphere.strength === undefined || (Number.isFinite(sphere.strength) && sphere.strength >= 0 && sphere.strength <= 1));
}

function validContacts(list: BuiltModel['carryPress']): boolean {
  if (!Array.isArray(list)) return false;
  for (const sphere of list) if (!validPress(sphere)) return false;
  return true;
}

/** Only a whole file authored in place can take a press in the world's frame. */
export function carryBox(thing: BuiltModel): { at: Vec3; size: Vec3 } | null {
  const box = thing.failedStandIn;
  const unturned = (pose: Pose) => Array.isArray(pose?.q) && pose.q.length === 4 && NO_TURN.every((n, i) => pose.q[i] === n);
  if ((thing.yieldsToCarry !== true && thing.yieldsToCarry !== 'left') || thing.node !== undefined || thing.bones !== undefined || thing.folio !== undefined ||
      (thing.piece !== undefined && thing.piece !== 'whole') ||
      !unturned(thing.pose) || !carryPoint(thing.pose.p) || thing.pose.p.some(n => n !== 0) ||
      box?.is !== 'standin' || box.standIn !== true || box.part !== thing.part || box.unit !== thing.unit || box.piece !== thing.piece ||
      !unturned(box.pose) || !carryPoint(box.pose.p) || box.shape?.kind !== 'box' || !carryPoint(box.shape.size) || !box.shape.size.every(positive)) return null;
  return { at: box.pose.p, size: box.shape.size };
}

const notUnder = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** What is wrong with a source of particles, in words; empty where nothing is. */
function particlesFaults(thing: Particles): string[] {
  const faults: string[] = [];
  if (thing.standIn !== false) faults.push('it is a source of particles and carries the flag of a stand-in');
  const poseWrong = poseFaults(thing.pose);
  faults.push(...poseWrong);
  if (!poseWrong.length && (thing.pose.q[0] !== 0 || thing.pose.q[1] !== 0 || thing.pose.q[2] !== 0 || thing.pose.q[3] !== 1)) faults.push('it is turned: a source of particles is placed and never turned');
  const box = thing.box as { min?: unknown; max?: unknown } | undefined;
  if (!box || !three(box.min) || !three(box.max)) faults.push('the box its particles are born in is not two corners of three numbers');
  else if (box.min.some((least, axis) => least > (box.max as Vec3)[axis])) faults.push('the least corner of its box lies over the greatest');
  if (!three(thing.speed)) faults.push('its speed is not three numbers');
  if (!notUnder(thing.scatter)) faults.push('its scatter is not a number, 0 or more');
  if (!notUnder(thing.pull)) faults.push('its pull is not a number, 0 or more');
  if (!positive(thing.perSecond)) faults.push('how many are born a second is not a number above zero');
  if (!positive(thing.lifeS)) faults.push('the life of a particle is not a number above zero');
  if (!positive(thing.sizeM)) faults.push('the size of a particle is not a number above zero');
  if (!named(thing.surface)) faults.push('it names no surface');
  if (!Number.isInteger(thing.seed)) faults.push('its seed is not a whole number');
  if (!Number.isInteger(thing.bornTick) || thing.bornTick < 0) faults.push('the tick it began at is not a whole number, 0 or more');
  if (thing.floorYM !== undefined && !(typeof thing.floorYM === 'number' && Number.isFinite(thing.floorYM))) faults.push('the height under which its particles are not drawn is not a number');
  if (thing.clearOf !== undefined) {
    const clear = thing.clearOf as { at?: unknown; withinM?: unknown } | null;
    if (!clear || !Array.isArray(clear.at) || clear.at.length !== 2 || !finite(clear.at) || !positive(clear.withinM)) faults.push('the round it keeps clear is not a point of two numbers and a distance above zero');
  }
  if (positive(thing.perSecond) && positive(thing.lifeS) && thing.perSecond * thing.lifeS > PARTICLES_MOST) {
    faults.push(`it has ${thing.perSecond * thing.lifeS} particles in the air at once, over the ${PARTICLES_MOST} a source may have`);
  }
  return faults;
}

/** True where `files` is what a built model may hand in beside its file: a record with a path under every name it holds. */
function filesByTier(files: unknown): boolean {
  if (files === null || typeof files !== 'object' || Array.isArray(files)) return false;
  return Object.entries(files).every(([tier, file]) => named(tier) && named(file));
}

/**
 * What is wrong with a list, in words, one line a fault; empty where nothing is. `units` is the list of
 * the unit names of the config. A folder's own test runs its lists through this, and so does the engine.
 */
export function faultsOf(list: DrawList, units: readonly string[]): string[] {
  const faults: string[] = [];
  const seen = new Set<string>();
  let inTheAir = 0;
  list.forEach((thing, i) => {
    const say = (text: string) => faults.push(`thing ${i}${thing && named((thing as { part?: string }).part) ? ` (${(thing as { part: string }).part})` : ''}: ${text}`);
    if (!thing || typeof thing !== 'object') return say('it is not a thing to draw');
    if (!named(thing.unit) || !units.includes(thing.unit)) say(`its unit "${String(thing.unit)}" is not a unit of the config`);
    if (thing.is === 'words') {
      if (!named(thing.id)) say('its message has no id');
      if (!named(thing.text)) say('its words are empty');
      if (!Array.isArray(thing.at) || thing.at.length !== 3 || !finite(thing.at)) say('its place is not three numbers');
      if (!positive(thing.letterHeightM)) say('the height of its letters is not a number above zero');
      if (thing.capNearM !== undefined && !positive(thing.capNearM)) say('its capNearM is not a number above zero');
      if (thing.why !== undefined && !named(thing.why)) say('its reason is empty');
      for (const [name, ticks] of [['shownTicks', thing.shownTicks], ['goesInTicks', thing.goesInTicks]] as const) {
        if (ticks !== undefined && !(Number.isInteger(ticks) && ticks >= 0)) say(`its ${name} is not a whole number of ticks, 0 or more`);
      }
      return undefined;
    }
    if (thing.is !== 'standin' && thing.is !== 'model' && thing.is !== 'water' && thing.is !== 'particles') return say(`"${String((thing as { is?: unknown }).is)}" is not a kind of thing of the contract`);
    if (!named(thing.part)) say('it names no part');
    if (thing.piece !== undefined && !named(thing.piece)) say('its piece has an empty name');
    if (thing.is === 'particles') {
      const key = `${thing.part}\u0000${thing.piece ?? ''}`;
      if (seen.has(key)) say(`the part and piece "${thing.part}"${thing.piece ? ` / "${thing.piece}"` : ''} stand twice in the list`);
      seen.add(key);
      particlesFaults(thing).forEach(say);
      inTheAir += positive(thing.perSecond) && positive(thing.lifeS) ? thing.perSecond * thing.lifeS : 0;
      return undefined;
    }
    if (thing.is === 'model' && thing.node !== undefined && !named(thing.node)) say('its node has an empty name');
    if (thing.is === 'model' && thing.node !== undefined && thing.bones !== undefined) say('it names a node and bones: a thing names one of the two');
    if (thing.is === 'model' && thing.folio !== undefined) {
      const f = thing.folio;
      if (thing.part !== 'sideroom.journal-on-the-raised-slab' || thing.unit !== 'sideroom' ||
        thing.node !== undefined || thing.bones !== undefined || thing.piece !== undefined ||
        !f || !three(f.centre) || !Number.isFinite(f.yawDeg) || !Number.isFinite(f.turn01) || f.turn01 < 0 || f.turn01 > 1 ||
        !positive(f.bowRad) || f.bowRad >= 1 || !three(f.inkColour) || f.inkColour.some((v) => v < 0 || v > 1) ||
        !positive(f.inkLiftM) || !positive(f.leafGapM) || f.inkLiftM >= f.leafGapM ||
        !positive(f.doorScale) || f.doorScale * 1327 >= 54) say('its folio is not a valid turn of the whole journal');
    }
    const key = `${thing.part}\u0000${thing.piece ?? ''}`;
    if (seen.has(key)) say(`the part and piece "${thing.part}"${thing.piece ? ` / "${thing.piece}"` : ''} stand twice in the list`);
    seen.add(key);
    poseFaults(thing.pose).forEach(say);
    if (thing.is === 'standin') {
      if (thing.standIn !== true) say('it is a stand-in and does not carry the flag');
      shapeFaults(thing.shape).forEach(say);
    } else if (thing.is === 'water') {
      if (thing.standIn !== false) say('it is a built sheet of water and carries the flag of a stand-in');
      if (thing.shape && thing.shape.kind !== 'water') say(`it is a built sheet of water and its shape is "${String((thing.shape as { kind?: unknown }).kind)}"`);
      else shapeFaults(thing.shape).forEach(say);
    } else {
      if (typeof thing.standIn !== 'boolean') say('it is a built model and its flag is neither true nor false');
      if (thing.carryPress !== undefined && !validContacts(thing.carryPress)) {
        say('its carry contacts need finite centres and positive radii; strength must be zero to one and depthOnly true if given');
      }
      if (thing.yieldsToCarry !== undefined && !carryBox(thing)) say('the model yielding to a carry needs an identity pose and its own unturned box, without node, bones or folio');
      if (!named(thing.file)) say('its model names no file');
      if (thing.files !== undefined && !filesByTier(thing.files)) say('its files by tier are not one path under each name');
      if (thing.failedStandIn !== undefined) {
        const stead = thing.failedStandIn as StandIn | null;
        if (!stead || stead.is !== 'standin' || stead.standIn !== true || stead.part !== thing.part || stead.unit !== thing.unit || stead.piece !== thing.piece) say('its stand-in for a file that cannot be read is not a stand-in of its own part, unit and piece');
        else {
          poseFaults(stead.pose).forEach(say);
          shapeFaults(stead.shape).forEach(say);
        }
      }
    }
    return undefined;
  });
  if (inTheAir > PARTICLES_MOST_LIST) faults.push(`the sources of particles of the list have ${inTheAir} in the air at once, over the ${PARTICLES_MOST_LIST} a list may have`);
  return faults;
}
