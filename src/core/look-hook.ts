// The hook through which the look of the world (src/world/, the quality team's) reaches the drawer, agreed by
// mail with its builder on Dec 3, 2026 (8:03 to 8:13 AM MT) under the lead's notes of 7:46 and 7:54 AM MT.
//
// One owner of the scene's objects, and it is the drawer: it keeps every thing of the list as an object of
// three (each stand-in's mesh and each built model's root, with `userData.part`, `.unit`, `.piece` and
// `.standIn`), because its own views, the count of a part's pixels and the draw in a session need them in one
// scene. The look is handed that group. It renders it in passes of its own, with its own cameras and
// materials, and never takes an object out of it; what it changes on the group for the length of a pass it
// puts back before it returns.
//
// Every member beside `lights` is the look's to leave out: the drawer does that step itself where it is.
import type * as THREE from 'three';
import type { BuiltModel, BuiltWater, Particles, WorldLook } from './draw.ts';
import type { Ball } from './moved.ts';
import type { FrameRenderer, GradeNumbers, SampleContext } from './renderer.ts';
import type { WorldPicture } from './standins.ts';

/** What the look is handed to draw a sample from. */
export interface LookScene {
  /**
   * Every thing of the list at this tick, as the drawer keeps it: stand-ins, built models, the words that float.
   * In a sample of the clean picture the words are hidden (see `drawSample`): the drawer lays them over after.
   */
  group: THREE.Object3D;
  /** The camera of the sample, as the frame set it: the eyes of the picture, with the sample's own offsets. */
  camera: THREE.PerspectiveCamera;
  picture: WorldPicture;
}

/** What the look is made from, at the page's start: read by the build, by code, and handed over whole. */
export interface LookFacts {
  /** The folders' cut of the config (src/build/page-cut.ts): the keys every folder names in its `config-paths.ts`, src/world/'s among them. */
  config: Record<string, unknown>;
  /** world/layout.json and world/inventory.json, as the one state reads them. */
  layout: unknown;
  inventory: unknown;
  /** The object of the file `look.file` of the config names, or null while that file is not there. */
  lookFile: unknown | null;
}

/**
 * One row of a look's without: a file the look could not load, or a built sheet of water it draws no surface for.
 * A row names one of the two, never both, and a part's id never stands in the field named file. `part`: the id of
 * the sheet's part, as BuiltWater.part has it (its row in parts/PARTS.json). `piece`: on a row with part alone,
 * which sheet of a water in several sheets, as BuiltWater.piece has it; left out where the part is one sheet.
 */
export type LookWithout = { file: string; why: string; part?: never; piece?: never } | { part: string; piece?: string; why: string; file?: never };

export interface LookHook extends WorldLook {
  /** The grade of the frame's last pass. Left out, the frame is graded plain. */
  readonly grade?: GradeNumbers;
  /** The picture of the tick, before each frame: the same one the drawer lays out. */
  setPicture?(picture: WorldPicture): void;
  /**
   * What the look draws for the marks on the water of a picture (`picture.waterMarks`), as balls: for each ring
   * or wake it draws at the picture's tick, a ball of four numbers (x, y, z and a radius, in metres of the world)
   * that holds all of it as it lies at that tick, by the look's own numbers; an empty list where it draws nothing
   * for them (a ring past the life the look gives it, though the walk still keeps its mark). Null where it cannot
   * say. It is asked after `setPicture`, and only for a picture in which a mark may draw (./standins.ts,
   * `marksDraw`). The drawer tells the gathering of frames these balls, and the balls of the picture before
   * once more (the water a ring has left is another water than a frame before): the frame outside them is kept.
   * A pixel is gathered anew where the way from the eyes to its place passes through a ball (./renderer.ts,
   * `calm`), so a ball that holds the eyes takes the whole frame: one ball round a ring that has spread from the
   * walker's own feet past the height of his eyes keeps nothing. Small balls along the ring's band keep the
   * water within it and the world over it; the drawer tells at most `MOVED_MOST` balls (./moved.ts) with all
   * else that moved, and with more the whole frame is gathered anew.
   * Left out, a mark that draws is a change no ball tells, and the whole frame is gathered anew while one draws.
   */
  marksMoved?(picture: WorldPicture): readonly Ball[] | null;
  /**
   * Whether the look draws a surface of water for a built sheet of the list (./draw.ts, BuiltWater) in the clean
   * picture: true where it does, false where it draws none for it. The answer rests on the sheet alone, as it is
   * handed (its part, piece, shape and pose), and on what the look was made from; on no camera, no frame and no
   * state of the look's, so that the same answer is given for the same sheet wherever it is asked. The look hides
   * the drawer's flat shape of a built sheet (a mesh whose `userData.water` is true) in the sample it draws, and
   * only for a sheet it answers true for. The drawer names the built sheets a look answers false for in what it
   * describes (`waterWithout`, ./standins.ts): a built sheet no surface is drawn for.
   * The answer is asked of a picture whose eyes stand where the sheet's own part of the world is drawn: outside
   * for an outdoor sheet, in its room for a room's.
   * Left out, the look cannot say, and the drawer says so (null), as with no look.
   */
  surfaceOf?(sheet: BuiltWater): boolean;
  /**
   * Whether the look draws a source of particles of the list (./draw.ts, Particles) by a line of its own in the
   * clean picture: true where it has a line for the surface the source names, false where it has none and the
   * drawer's flat squares stand in its sample. The answer rests on the source alone, as it is handed, and on what
   * the look was made from; on no camera, no frame and no state of the look's, so that the same answer is given
   * for the same source wherever it is asked (agreed by mail with the look's builder on Dec 11, 2026, under the
   * deputy's note n4106). A source carries no flag of a stand-in; the drawer reads the part of a source the look
   * answers anything but true for as a stand-in's, in its counts, in its list of stand-in parts and in the
   * `standins` view (./standins.ts; the lead's ruling of Dec 11, 2026, 4:54 AM MT).
   * Left out, no look line draws a source, and every source reads so, as with no look.
   */
  sourceDrawn?(source: Particles): boolean;
  /**
   * Once a frame, before its samples (shadow maps and the like). `tier` is the name of the tier the frame is
   * drawn at, as `tiers` of the config has it: in the flat view the page's tier, in a session of a device the
   * page's tier too, each eye one sample. `tierSamples` is the count of samples of this frame, 1 for a
   * diagnostic view at any tier; a number the look keeps by tier is read by the name.
   */
  beginFrame?(frame: FrameRenderer, seconds: number, tierSamples: number, tier: string): void;
  /**
   * The diagnostic views the look draws (kit/04-LOOK.md, 9), by their fixed names: those that show a surface
   * or a light, which the drawer has none of. A view of the drawer's own stays the drawer's.
   */
  readonly views?: readonly string[];
  /**
   * Draws one sample of the clean picture, or of one of its `views` (`ctx.diagnostic`; for the view of the
   * light, `ctx.lightGroup` is the group shown alone), in place of the drawer's plain pass, and adds it to the
   * frame through `ctx.accumulate`.
   *
   * The words that float are not in the group while the clean picture's sample is drawn: the drawer lays them
   * over what the look hands to `ctx.accumulate`, each line in the air of its own place (the lead's ruling of
   * Dec 3, 2026, 1:09 PM MT; agreed with the look's builder, 1:15 to 1:17 PM MT). For that the last pass a look
   * hands in reads the sample's picture and its depth through the uniforms `tColor` and `tDepth`, each with
   * `texelFetch` at the pixel's own place, and nothing else of the frame; it writes its colour times `uWeight`
   * with `uWeight` as alpha. The drawer runs that same pass once more over a line alone, with the line's colour
   * and the line's own depth in the two uniforms' places (a depth of one where the line does not cover), cut to
   * the line's rectangle by a scissor in a buffer of the picture's size, and puts both uniforms back.
   */
  drawSample?(ctx: SampleContext, scene: LookScene): void;
  /**
   * Called once for each built model as it is placed, after its file is loaded: the look puts its own material
   * on each mesh, by the name the file gives the mesh's material. The colours the file gives its corners
   * (`COLOR_0`) are the look's masks and reach it here, as the attribute `color` of each mesh's geometry; the
   * file's own material never shows them (./draw.ts, BuiltModel). What it throws is caught: the model is not
   * drawn and is listed, with the look's words.
   */
  dressModel?(thing: BuiltModel, object: THREE.Object3D): void;
  /** Warm sheets for a parsed spare, without changing or placing its meshes. */
  prepareModel?(file: string, source: THREE.Object3D, signal: AbortSignal): void | Promise<void>;
  /**
   * Resolves once nothing the look started for itself is on its way: the sheets it binds to a model it has
   * dressed, read from files of its own. It never rejects. A frame or a still that is asked for waits on it,
   * after the files of the models are loaded and the list is laid with them (so that every loaded model is
   * dressed first), and is drawn only then: the same frame on every load. The loop of a visitor's page does not
   * wait. What the look could not load it lists in `without` and draws in its own way.
   */
  settled?(): Promise<void>;
  /** What the look left out for itself, each with the look's words: a file it could not load (a row with file), and a built sheet of water of the picture set last that it draws no surface for (a row with part, the id of the sheet's part, and with piece where the part is in several sheets). The page shows it beside the models that failed (`modelsDrawn.lookWithout`). */
  readonly without?: readonly LookWithout[];
}

/** The name of what src/world/index.ts exports for the page to find the look by (src/capture/walked.ts): `makeLook(facts)`. */
export const MAKE_LOOK = 'makeLook';
