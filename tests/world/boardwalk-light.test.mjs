// The carried light on the boardwalk (kit/03-METHOD.md, Light and the carried light; kit/08-BUILD-ORDER.md,
// Phase 3, the method test "The carried light", its first part): "On the boardwalk: the lantern held up in the
// shadow of the trunks, its pool on the planks, the post and the bark, and the alligator's eyes shining in it."
// Its second part, the dark bay of the log run, is tests/world/dark-bay.test.mjs.
//
// No view of config/showcase.json stands for it (the lead's mail DB-8 of Dec 14, 2026, 6:52 PM MT, row 2). The
// camera lives here, in the test's own take (`TAKE`, below): the preset `setback.boardwalk.end` with the config's
// seed; the walker stands at his stop at the boardwalk's broken end and does not walk. Late in the stop he tips
// his head down at the planks before his feet and holds the lantern up at two places, 0.4 m apart across the
// planks, then turns his head toward the alligator and holds the lantern up beside the line of his look. Every
// frame the measures read is a frame of that take, drawn from the walker's own eyes, at 1280 by 720 and the tier
// that runs in tests.
//
// The pass is by numbers, and the numbers are made here, by code, on the bytes of frames the page draws. Which
// pixel shows which made file, and which point of it, is found by code too (tests/world/dark-bay-core.mjs,
// `seenOf`: the made files' own triangles, seen from the head the page's state names), and a pixel is read only
// where the page's view of the parts shows that file's own colour. No picture is opened and none is drawn on.
//
//   (1a) the lantern's share in the shadow: on the planks, the plank on end and the bark, where they stand in the
//        sun's shadow within 1.5 m of the flame, the plain picture with the lantern out against the same lit;
//   (1b) the fall: the lantern's light alone beyond its reach, and from 3 m to its reach against within 1.5 m,
//        on the light the faces take (the test's own build with no glow of the air); and on the site as it ships,
//        beyond the reach, each cell against the glow of the air by the fog's own law;
//   (1c) warm: the lantern's light alone holds more red than green and more green than blue;
//   (2)  the pool moves with the hand: on the planks the pool's middle moves as the hand moves, by the law of a
//        matte face read with each cell's own point and normal (the planks lie each a little its own way; the
//        law of one flat face is printed beside it), on the cells that hold at least half the pixels of the
//        planks' middle cell; on the plank on end and on the bark, which are no flat level face, the light rises
//        along the hand's move;
//   (3)  the shading follows the normal maps: the lantern's light on the bark and on the plank wood as the site
//        ships, against the same with their two normal sheets laid flat, in both frames of (2), BY SINGLE PIXELS
//        (the bounds were grounded on a change at a point). The same by whole cells of 0.05 m is printed and not
//        held: by whole cells the relief reads far less. The planks' turn with the hand alone is held by whole
//        cells (at the pixel it stands under 3 times the rounding of single pixels; the lead's ruling DB-12). A
//        control stands beside it: the walker's main hand, whose sheets are the same in both builds.
//        What it does NOT hold, said now: that the relief seen is the sheet's own picture; it holds that relief
//        shading is there and turns with the flame.
//   (4)  no seam where live light meets baked light: a tripwire on the boardwalk's table and its made files, as in
//        the dark bay, with its words changed since sheets exist here. A plain word on what it does not read: the
//        colour sheets are made from generated pictures and, STATED by the table's own note, the furrows of the
//        picture are dark in them. That is shade painted into the colour, the one baked shade this unit has. The
//        tripwire does not read it. Measure 3's turn row is the measure across that join: painted shade does not
//        turn with the flame, live shading does.
//   (5)  the alligator's eyes shining in it: the eyes' pixels with the lantern lit against the same with it out,
//        and against the hide round them.
//
// THE POST. The plank standing on end at the break (loose-plank-standing-on-end-at-the-break.glb) is the upright
// face of this test: it stands for the kit's post, since the snapped posts at the break show only their tops from
// the walker's eyes (the lead's mail DB-8, row 11). The snapped posts are printed beside it and not held.
//
// THE PLANKS are what lies level under the walker's eyes at the break: the tops of the last run's planks and of
// the torn planks that lie flat on them, each at its own height (printed: poolMoves.heightOfThePlanksCells) and
// each a little its own way (printed: poolMoves.tiltOfThePlanksOwnFaces).
//
// THE RULE FOR SHADOW (the lead's mail DB-8, row 12; DB-11, row 9). The stop is dappled: by the rule, on its
// stricter reading, fewer than half of the cells of the planks and of the bark stand in shadow. Neither the half
// nor the tenth changes. The case stands as an EXPECTED FAIL whose name says what it waits for (the lead's quality
// pass on the place of the raise or the shade there), with its numbers printed; the reference and the plank on
// end are held in a plain case; (1a) is read on the cells in shadow alone.
//
// The bounds stand below as `RULED`, each beside its ground. Those of the lead's mail DB-8 (rows 1 to 12) were
// named before any frame was read; a bound ruled or named after a measure says so beside its number (DB-10,
// DB-11, DB-12). A bound with no number of the kit says so: RULED by the lead. Every number is printed, and
// written to out/work/boardwalk-light/numbers.json beside the frames it was made from.
//
// Six sites are built: the site as it ships, and the five builds of tests/world/boardwalk-light-page (the lantern
// out; the two normal sheets laid flat; both at once; the air clear of the lantern's glow; the sheets flat and the
// air clear). They are written under out/work/test-boardwalk-light and never into dist; no file under public/ and
// no number of the look file is changed. One page is open at a time.
//
// THE VIEW OF THE LIGHT, OUTDOORS, IS NOT LIGHT ON THE FACES ALONE, in two ways the test found by its numbers and
// the lead ruled on (the lead's mail DB-10 of Dec 14, 2026, rows 1 and 2):
//
//   THE CURVE. Outdoors the view of the light writes its bytes through the display's curve (src/world/outside.ts,
//   `shown`); the dark bay's view is written plain (src/core/renderer.ts). A measure that is a ratio of light
//   reads the bytes turned back by the inverse of that curve: (2), (3) and the slope rows. Both readings, the
//   bytes as drawn and the light, are printed in every such row. One case holds the inverse itself: on the planks
//   the lantern's light alone, turned back, bears the look's own colour of the lantern. The rule for shadow and
//   the 1 of 255 of (1b) stay on the bytes as drawn, with the light printed beside them and not held.
//
//   THE GLOW OF THE AIR. The fog's pass adds, along the eye's way, what the fog near the flame turns toward the
//   eye (look.lightGroups.lantern.fogScatter): it belongs to the way of the eye and not to the face behind it,
//   and it stands before every pixel whose way passes within the lantern's reach of the flame. (1b), (2) and (3)
//   are held on the test's own builds whose air turns none of the light toward the eye (fogScatter 0 in the
//   build's memory alone), and the same numbers on the site as it ships are printed beside them. On the site as
//   it ships one row is held (the lead's mail DB-11, row 8): beyond the reach each cell reads the law's own glow.
//   How strong the glow should be is a thing of the look, and no matter of this test.
//
// The same frame with the lantern out is what is not the lantern's. (1b), (1c), (2) and (3) are read with it
// taken off (`lanternOnly`); (2) and (3) are printed once more as the view draws them (`asDrawn`).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { launchBrowser, openPage } from '../../tools/lib/browser.mjs';
import { encodePng } from '../../tools/lib/capture.mjs';
import { rootPath, ROOT } from '../../tools/lib/config.mjs';
import { serveDist } from '../../tools/lib/serve.mjs';
import body from '../../src/creatures/alligator/body.json';
import { add, turned } from '../../src/creatures/math.ts';
import { modelFile } from '../../src/creatures/alligator/draw.ts';
import { ALLIGATOR, alligatorNumbers } from '../../src/creatures/alligator/rig.ts';
import { skinOf } from '../../src/creatures/alligator/skin.ts';
import { posedSkin, readSkin } from '../../src/creatures/alligator/touch.ts';
import { readWalkSources } from '../../src/walk/sources-node.ts';
import { colourOfName } from '../../src/core/standins.ts';
import { makeWorld } from '../../src/walk/state.ts';
import { gatherSystems } from '../../src/walk/systems.ts';
import { ROUNDING_VAR, cellsOf, colourAt, cornersOf, faceOf, headOf, lumaAt, moveAgainst, poolsOf, seenOf, slopeOf, spreadOf, trianglesOf } from './dark-bay-core.mjs';

const CONFIG = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const LOOK_FILE = rootPath(...CONFIG.look.file.split('/'));
const LOOK = JSON.parse(readFileSync(LOOK_FILE, 'utf8'));
const LAYOUT = JSON.parse(readFileSync(rootPath('world', 'layout.json'), 'utf8'));
const HAND_THINGS = JSON.parse(readFileSync(rootPath('src', 'hands', 'things.json'), 'utf8'));

/** The group of the carried light, and the group of the sun: the two the view of the light is asked for alone. */
const LANTERN = 'lantern';
const SUN = 'sun';
/** The area of world/layout.json the boardwalk is, and the height of its water. */
const AREA = '2';
const WATER_Y = LAYOUT.areas.find((area) => area.id === AREA).water_level_y;

// The constants of this file. They are constants of the test, not settings of the world.
/** The frames are drawn at the preview's size and at the tier that runs in tests (config/showcase.json, tiers.rough). */
const SIZE = { width: CONFIG.formats.preview.width, height: CONFIG.formats.preview.height };
const TIER = 'rough';
/** How long one answer of the page is waited for, and how long the builds and a page's frames may take in all. */
const PAGE_WAIT_MS = 182000;
const ALL_MS = 10 * PAGE_WAIT_MS;
/** The side of a cell a surface's pixels are gathered into, as in the dark bay: 0.05 m. */
const CELL_M = 0.05;
/** A cell is read only where the rounding to whole bytes alone moves its number by no more than this (a share of the number: 0.02 is 2 in 100), as in the dark bay. */
const ROUNDING_MOST = 0.02;
/** The side, in pixels, of the squares the whole frame is cut into for the rule of shadow (the lead's "all cells of the whole frame"): 16 by 16 pixels, 3,600 squares a frame. */
const FRAME_CELL_PX = 16;
/** A thing is read only where it stands this far over the water: what lies under the water is drawn through it. */
const OVER_WATER_M = 0.02;
/** The hide round the alligator's eyes: the hide within this many metres of the eyes' middle. */
const HIDE_ROUND_M = 0.5;

/**
 * The bounds, as the lead ruled them (mail DB-8 of Dec 14, 2026, 6:52 PM MT). They are the lead's: a change of
 * one is the lead's word, not a tuning of this file. Those of DB-8 were named before any frame of this test was
 * read; a bound that came after a measure (DB-10, DB-11) says so beside its number.
 */
const RULED = {
  // THE RULE FOR SHADOW (row 12). The reference is the brightest tenth of the sun group's view over all cells of
  // the whole frame, every surface; a cell stands in shadow where the sun group reads a tenth of that reference or
  // less. A reference under 20 of 255: nothing sunlit stands in the frame. Fewer than half of a surface's cells in
  // shadow: the kit's place would not be the place the state gives. RULED by the lead, DB-8: no number of the kit.
  // Ground: kit/08-BUILD-ORDER.md, row 130, "the lantern held up in the shadow of the trunks".
  shadowOfReferenceMost: 0.1,
  referenceLeast: 20,
  shadowShareLeast: 0.5,
  // (1a) (row 4). On the cells in shadow within `nearM` of the flame, on each of the three surfaces: the plain
  // picture with the lantern out over the same lit, at most this. RULED by the lead, DB-8: no number of the kit.
  // Ground: the words of kit/04-LOOK.md, row 34 (warm orange, close, gone within a few steps; it brings out the
  // grain of what is near). It is a floor for "seen at all" on each surface and no verdict on the look.
  outOverLitInShadowMost: 0.8,
  nearM: 1.5,
  // (1b) (row 5). The lantern's light alone beyond its reach: a mean of at most this, of 255; and its mean from
  // `leastM` of the look to its reach at most this share of its mean within `nearM`; both on the test's own build
  // with no glow of the air (DB-10, row 2; DB-11, row 8). Ground:
  // look.lightGroups.lantern.reachM; kit/04-LOOK.md, row 34, gives it away: light with no falloff. A band of
  // fewer than `bandCellsLeast` cells is printed and not held.
  beyondReachMost: 1,
  midOverNearMost: 0.5,
  bandCellsLeast: 50,
  // THE GLOW OF THE AIR (the lead's mail DB-11, row 8). (1b) stands on the test's own build whose air turns none of
  // the lantern's light toward the eye. On the site as it ships, beyond the reach, each cell reads the glow the
  // fog's pass gives by its own law (`glowOf`), within this many of 255. RULED by the lead, DB-11: no number of the
  // kit. Ground: half of one step of the byte the frame is written in (the most that was measured before the
  // ruling: 0.370). How strong the glow should be is a thing of the look and no matter of this test.
  glowWithin: 0.5,
  // (1c), (2), (3), (5): a number that must stand over 0 stands over it by this many times its own rounding.
  // Ground: what the rounding of a frame to whole bytes alone can give.
  overRoundingLeast: 3,
  // The bytes turned back (DB-10, row 1): each ratio of the lantern's colours on the planks, turned back to light,
  // stands within this share of the look's own ratio (1 in 100). NAMED BY THE BUILDER AFTER THE MEASURE, and it
  // says so: no number of the kit. Its reason: it stands under half of what one whole byte holds of a colour's
  // light on the planks' middle pixel (2.6 in 100 for the red, 4.5 for the blue; printed), so the sums over the
  // planks' pixels must hold nearer than one pixel's rounding can; and it parts the curve the source names from
  // the nearest other: a plain power of 2.2 turns the same bytes back to ratios 5 to 14 in 100 off (printed).
  colourWithin01: 0.01,
  // (2) (row 7; DB-11, rows 1 and 2: the law read with each cell's own normal; the bound did not move). The pool's move on the planks lies within this many metres of the hand's move, along it, across
  // it and as one distance, and each pool's middle within as many of the foot of the flame ALONG the hand's move
  // (across it is printed and not held: a pair of frames with a move one way lies in a flat valley the other way).
  // RULED by the lead, DB-8: a third of the hand's move of 0.4 m, rounded down; no number of the kit.
  poolWithinM: 0.12,
  // (3) (row 8). The relief's spread in each frame is at least this, by the dark bay's own rule on the look's
  // numbers (config/look.json, surfaces.byName): the bark's reliefM 0.012 over its grainM 0.12 is a slope of 0.1,
  // which under light that falls at 30 degrees changes the shading by 0.058; the plank wood's reliefM 0.002 over
  // its grainM 0.03 is a slope of 0.067, which changes it by 0.038. Read BY SINGLE PIXELS (the lead's mail DB-11,
  // row 3): the ground is a change at a point, and one pixel is the nearest thing to a point the frame holds.
  reliefLeast: { bark: 0.05, planks: 0.03 },
  // THE CONTROL OF (3) (the lead's mail DB-11, row 5): on a surface whose sheets are the same in both builds the
  // same reading by single pixels stays under this share of the bound: a third. RULED by the lead, DB-11. It is
  // read against the smaller of the two bounds (the plank wood's): the builder's reading of "the bound", sent to the lead.
  controlShareOfBoundMost: 1 / 3,
  // (5) (row 10). Fewer eyes' pixels than this: the row stops and the count is sent to the lead.
  eyePixelsLeast: 8,
};

/**
 * THE HEIGHT OF THE HAND (the lead's mail DB-8, row 3): in all three frames the hand stands at the height of the
 * lantern's raise as the walk itself makes it. The key that makes the raise is `performer.build.lanternLook` of
 * config/showcase.json (src/perform/whole.ts, lanternUp): the hand stands `belowM` below the line of the
 * performer's look (the number is under 0: above it), `leftM` to its left and `aheadM` along it, and no nearer
 * his eyes than `nearestM`. For a level look that is walk.eyeHeightM less belowM over the feet. The key names the
 * units roots and heart: on the boardwalk the performer does not make the raise himself; its height is taken.
 */
const RAISE = CONFIG.performer.build.lanternLook;
const HAND_HIGH_M = CONFIG.walk.eyeHeightM - RAISE.belowM;
/** The hand's move of (2): 0.4 m across the planks, 0.2 m to each side of the walker's middle, as in the dark bay. */
const HAND_ASIDE_M = 0.2;

/** A head tipped down and turned to the right by so many degrees, as the quaternion [x, y, z, w] of the walker's own frame (x to his right, y up, he faces -z). */
function headTurned(downDegrees, rightDegrees) {
  const [d, r] = [(downDegrees * Math.PI) / 360, (rightDegrees * Math.PI) / 360];
  // The turn to the right about y, then the tip down about the head's own x.
  return [-Math.cos(r) * Math.sin(d), -Math.sin(r) * Math.cos(d), -Math.sin(r) * Math.sin(d), Math.cos(r) * Math.cos(d)];
}

/**
 * The take of the test, and with it the place of its camera. The preset stands the walker at his stop at the
 * boardwalk's broken end (world/layout.json: the path point [0, -0.7, 40.6]), facing the break, the lantern in
 * the other hand and lit; he does not walk. The head and the hand were fixed from the made files' own triangles
 * before any frame was read:
 *
 * - first and second: the head tipped 72 degrees down and turned 8 degrees to the right, so that the planks
 *   before his feet, the branch that lies across them and the whole of the plank on end stand in the frame; the
 *   hand at the raise's height, `nearestM` ahead (the nearest the raise brings it: the flame then stands over
 *   the planks and not past their end), 0.2 m left of his middle, then 0.2 m right of it;
 * - held: the head toward the place the view alligator.test of config/showcase.json looks at, the hand at the
 *   raise's own place for a level look: `leftM` left, at the raise's height, `aheadM` ahead.
 *
 * An input stands until the next one, and each says the whole of what it holds. A frame is two ticks: the held
 * frame is the frame of tick 478, since tick 479 (the tick of the views of this stop) is no frame's tick.
 */
const PRESET = 'setback.boardwalk.end';
/** The walker's stop at the broken end, as the views of the stop name it (config/showcase.json, alligator.test: world/layout.json, the path point). */
const STOP = { feet: [0, -0.7, 40.6] };
const HEAD_DOWN = { p: [0, CONFIG.walk.eyeHeightM, 0], q: headTurned(72, 8) };
const LOOK_AT = CONFIG.views['alligator.test'].place.lookAt;
const TOWARD = [LOOK_AT[0] - STOP.feet[0], LOOK_AT[1] - (STOP.feet[1] + CONFIG.walk.eyeHeightM), LOOK_AT[2] - STOP.feet[2]];
const HEAD_HELD = { p: [0, CONFIG.walk.eyeHeightM, 0], q: headTurned((Math.atan2(-TOWARD[1], Math.hypot(TOWARD[0], TOWARD[2])) * 180) / Math.PI, (Math.atan2(TOWARD[0], -TOWARD[2]) * 180) / Math.PI) };
const HAND_FIRST = [-HAND_ASIDE_M, HAND_HIGH_M, -RAISE.nearestM];
const HAND_SECOND = [HAND_ASIDE_M, HAND_HIGH_M, -RAISE.nearestM];
const HAND_HELD = [-RAISE.leftM, HAND_HIGH_M, -RAISE.aheadM];
/** The three frames of the take: the hand at its first place, at its second, and held up toward the alligator. */
const FRAMES_OF = { first: 219, second: 229, held: 239 };
const HANDS_OF = { first: HAND_FIRST, second: HAND_SECOND, held: HAND_HELD };
const HEADS_OF = { first: HEAD_DOWN, second: HEAD_DOWN, held: HEAD_HELD };
const TAKE = {
  preset: PRESET,
  seed: CONFIG.seed,
  frames: FRAMES_OF.held + 1,
  inputs: [
    { tick: 2 * FRAMES_OF.first - 10, head: HEAD_DOWN, hands: { other: { p: HAND_FIRST } } },
    { tick: 2 * FRAMES_OF.second - 10, head: HEAD_DOWN, hands: { other: { p: HAND_SECOND } } },
    { tick: 2 * FRAMES_OF.held - 10, head: HEAD_HELD, hands: { other: { p: HAND_HELD } } },
  ],
};

/** Where the build that ships writes its site: no build of this test may write there. */
const DIST = rootPath('dist');
/** Words of the note the build `out` gives its one number (tests/world/boardwalk-light-page/vite.config.ts, OUT_NOTE): a site that holds them was built with the lantern out. */
const OUT_MARK = 'the group lantern burns with the strength 0';
/** Words of the note the builds `clear` and `flat-clear` give their one number (CLEAR_NOTE there): a site that holds them was built with no glow of the air round the lantern. */
const CLEAR_MARK = 'turns none of it toward the eye (fogScatter 0)';
/** The two normal sheets the builds `flat` and `flat-out` write flat in their own site (tests/world/boardwalk-light-page/vite.config.ts, FLAT_SHEETS). */
const FLAT_SHEETS = ['models/boardwalk/dock-and-boardwalk-wood.normal.png', 'models/boardwalk/swamp-trunk-bark.normal.png'];

/** The table of the boardwalk's made files (public/models/boardwalk/models.json), and its folder. */
const TABLE_FILE = rootPath(...CONFIG.units.boardwalk.build.models.split('/'));
const FOLDER = join(TABLE_FILE, '..');
const TABLE = JSON.parse(readFileSync(TABLE_FILE, 'utf8'));
/**
 * (4) The kinds of sheet the boardwalk's table may name: colour, normal and height (the lead's mail DB-8, row 9).
 * `alpha` is admitted for the two rows named here alone, as the cut-out mask of a card and no sheet of light: a
 * third row with alpha reads red until the lead names it.
 */
const SHEET_WORDS = ['colour', 'normal', 'height'];
const ALPHA_ROWS = ['vine-leaf', 'hanging-moss'];
/**
 * The words of a row that name no sheet: what the table records of its sheets (their size, their tile, the depth
 * of their relief, their bytes, where they come from, how they are read, the cards of a mask, and the row whose
 * sheets a row wears). They are admitted by name; any other word turns the case red.
 */
const RECORD_WORDS = ['sizePx', 'reliefSizePx', 'tileM', 'reliefM', 'bytes', 'from', 'reads', 'cards', 'sheetsOf'];

/** The made files the test sees by their triangles (public/models/boardwalk/models.json names each by its part). */
const fileOf = (part) => { const row = TABLE.parts.find((p) => p.part === part); if (!row) throw new Error(`The boardwalk's table names no part ${part}.`); return row.file; };
const THINGS = [
  { key: 'run', part: 'boardwalk.boardwalk-last-run-to-the-break' },
  { key: 'torn', part: 'boardwalk.torn-planks-at-the-break' },
  { key: 'onEnd', part: 'boardwalk.loose-plank-standing-on-end-at-the-break' },
  { key: 'branch', part: 'boardwalk.fallen-branch-across-the-planks' },
  { key: 'posts', part: 'boardwalk.snapped-posts-at-the-break' },
  { key: 'trunkNearLeft', part: 'boardwalk.near-trunk-left-of-the-break' },
  { key: 'trunkNearRight', part: 'boardwalk.near-trunk-right-of-the-break' },
  { key: 'trunkLeft', part: 'boardwalk.trunk-boardwalk-left' },
  { key: 'trunkRight', part: 'boardwalk.trunk-boardwalk-right' },
  { key: 'bed', part: 'boardwalk.bed-under-the-boardwalk' },
];
const WOOD = 'dock-and-boardwalk-wood';
const BARK = 'swamp-trunk-bark';
/**
 * The surfaces of the test, each a rule on what a pixel shows: the made file, the material of the piece, the flat
 * normal of the triangle (turned toward the eyes) and the point.
 * - planks: the plank wood of the last run and of the torn planks, where it lies level (its normal within 11.5
 *   degrees of straight up) at the height of the walk or over it;
 * - onEnd: the plank wood of the plank on end, where it stands upright (its normal no more than 30 degrees from
 *   level): the upright face of this test, the kit's post;
 * - bark: the bark of the branch that lies across the planks;
 * - posts: the plank wood of the snapped posts, printed and not held.
 */
const SURFACES = {
  planks: (thing, material, normal, point) => (thing === 'run' || thing === 'torn') && material === WOOD && normal[1] >= 0.98 && point[1] >= -0.75,
  onEnd: (thing, material, normal) => thing === 'onEnd' && material === WOOD && Math.abs(normal[1]) <= 0.5,
  bark: (thing, material) => thing === 'branch' && material === BARK,
  posts: (thing, material) => thing === 'posts' && material === WOOD,
};
/** The three surfaces of the kit's words: its planks, its post and its bark. */
const THREE = ['planks', 'onEnd', 'bark'];

/** The frames and the numbers: they stay when the test has ended. */
const WORK = rootPath('out', 'work', 'boardwalk-light');
const FRAMES = join(WORK, 'frames');
/** The test's builds of the site: a folder of the test's own, which the reporter of `npm test` removes when the file ends green (tools/lib/test-builds.mjs). */
const BUILT = rootPath('out', 'work', 'test-boardwalk-light');
const sites = { shipped: join(BUILT, 'site-shipped'), out: join(BUILT, 'site-out'), flat: join(BUILT, 'site-flat'), flatOut: join(BUILT, 'site-flat-out'), clear: join(BUILT, 'site-clear'), flatClear: join(BUILT, 'site-flat-clear') };

let launched = null;
/** What each site's page drew: frames by name, each { rgb, width, height, record, tick, head, light, ... }. */
const drawn = { shipped: {}, out: {}, flat: {}, flatOut: {}, clear: {}, flatClear: {} };
const said = [];
/** The numbers of the test, as they are printed. */
const numbers = { size: SIZE, tier: TIER, bounds: RULED, frames: {} };
const round = (n, places = 4) => (Number.isFinite(n) ? Number(n.toFixed(places)) : n);
const rounded = (list, places = 3) => list.map((n) => round(n, places));

/** One page of a site: opened, handed to `work`, and closed again before the next is opened. */
async function onPage(site, work) {
  const server = await serveDist({ dir: sites[site] });
  const { context, page } = await openPage(launched.browser, SIZE);
  page.setDefaultTimeout(PAGE_WAIT_MS);
  page.on('pageerror', (error) => said.push(`${site}: ${error.message}`));
  try {
    await page.goto(`${server.url}?mode=capture&tier=${TIER}&scene=world`, { waitUntil: 'load', timeout: PAGE_WAIT_MS });
    await page.waitForFunction(() => Boolean(window.showcase && window.showcase.ready), null, { timeout: PAGE_WAIT_MS });
    await page.evaluate(async ({ size, tier }) => { await window.showcase.ready; window.showcase.setFormat(size); window.showcase.setTier(tier); }, { size: SIZE, tier: TIER });
    await work(page);
  } finally {
    await context.close().catch(() => undefined);
    await server.close();
  }
}

/** Draws one frame of the loaded take and keeps it: in the plain picture, or in a view of `diagnostic` (with the group of the light shown alone, or with the view's own choice where none is named). */
async function draw(page, site, name, frame, diagnostic = null, group = null) {
  const got = await page.evaluate(async ({ frame, diagnostic, group, alligator }) => {
    const s = window.showcase;
    s.setDiagnostic(diagnostic, group);
    const record = await s.frame(frame);
    const state = s.state();
    return { ...s.pixels(), record, tick: state.tick, preset: state.preset, head: state.walker?.head ?? null, feet: state.walker?.feet ?? null, hands: state.walker?.hands ?? null, light: state.slots?.hands?.light ?? null, things: state.slots?.hands?.things ?? null, animals: state.slots?.[alligator]?.animals ?? null };
  }, { frame, diagnostic, group, alligator: ALLIGATOR });
  const rgb = Buffer.from(got.base64, 'base64');
  expect(rgb.length, `${site}, ${name}: the frame's bytes`).toBe(got.width * got.height * 3);
  const file = `${site}-${name}-${got.width}x${got.height}.png`;
  const png = encodePng(rgb, got.width, got.height);
  writeFileSync(join(FRAMES, file), png);
  numbers.frames[`${site}-${name}`] = { file: `out/work/boardwalk-light/frames/${file}`, width: got.width, height: got.height, bytes: png.length, sha256: createHash('sha256').update(png).digest('hex') };
  drawn[site][name] = { rgb, width: got.width, height: got.height, record: got.record, tick: got.tick, preset: got.preset, head: got.head, feet: got.feet, hands: got.hands, light: got.light, things: got.things, animals: got.animals };
}

/** What stands in a folder, as one sum: every file's path, size and time of writing; null where the folder is not there. */
function standOf(dir) {
  if (!existsSync(dir)) return null;
  const hash = createHash('sha256');
  let files = 0;
  const walk = (at) => {
    for (const entry of readdirSync(at, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
      const path = join(at, entry.name);
      if (entry.isDirectory()) { walk(path); continue; }
      const stat = statSync(path);
      hash.update(`${relative(dir, path)} ${stat.size} ${stat.mtimeMs}\n`);
      files += 1;
    }
  };
  walk(dir);
  return { files, sum: hash.digest('hex') };
}
const sumOf = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
/** Whether a script of a built site holds some words. */
function siteHolds(dir, words) {
  const walk = (at) => readdirSync(at, { withFileTypes: true }).some((entry) => (entry.isDirectory() ? walk(join(at, entry.name)) : /\.(js|mjs|json|html)$/.test(entry.name) && readFileSync(join(at, entry.name)).includes(words)));
  return walk(dir);
}
/** The two sheets as they stand under public/: no build may change them. */
const publicSheets = () => Object.fromEntries(FLAT_SHEETS.map((sheet) => [sheet, sumOf(rootPath('public', ...sheet.split('/')))]));
/** What stood before the test's builds and after them: the folder of the build that ships, the look file, the two sheets under public/. */
const stood = { before: null, after: null };

/** The camera a frame of the take was drawn from: the walker's own head, as the state says it, the view as wide as every capture's. */
function eyesOf(frame) {
  const tan = Math.tan((CONFIG.formats.captureFovDegrees * Math.PI) / 360) * (frame.height / frame.width);
  return { p: frame.head.p, q: frame.head.q, viewHeightDegrees: (Math.atan(tan) * 360) / Math.PI };
}

/**
 * Where the flame stands in a frame, and with it the light: the lantern's file stands half the lantern's height
 * over the place the state names for the lantern (src/hands/built.ts, lightPose), and the flame at its own place
 * in the file (src/hands/things.json, things.light.flame.middleM), turned as the lantern is (src/hands/light.ts,
 * flameAt). The light of the group lantern burns there (src/world/index.ts, carriedLightOf).
 */
function flameOf(frame) {
  const at = frame.light.at;
  const thing = Object.values(frame.things ?? {}).find((t) => t?.pose && t.pose.p.every((n, a) => n === at[a]));
  if (!thing) throw new Error('The state names no thing at the lantern\'s place: the flame cannot be placed.');
  const off = turned(thing.pose.q, HAND_THINGS.things.light.flame.middleM);
  return [at[0] + off[0], at[1] + CONFIG.hands.build.lanternBodyM[1] / 2 + off[1], at[2] + off[2]];
}

/** The views the measures read of each site: `plain` is the plain picture; `light-<group>` the view of the light with one group alone; the view of the parts (`ids`) is drawn of every frame. */
const LAMP = `light-${LANTERN}`;
const VIEWS = {
  shipped: { first: ['plain', LAMP, `light-${SUN}`], second: ['plain', LAMP, `light-${SUN}`], held: ['plain', LAMP, `light-${SUN}`] },
  out: { first: ['plain', LAMP], second: ['plain', LAMP], held: ['plain', LAMP] },
  flat: { first: [LAMP], second: [LAMP] },
  flatOut: { first: [LAMP], second: [LAMP] },
  clear: { first: [LAMP], second: [LAMP], held: [LAMP] },
  flatClear: { first: [LAMP], second: [LAMP] },
};

beforeAll(async () => {
  mkdirSync(FRAMES, { recursive: true });
  const vite = rootPath('node_modules', 'vite', 'bin', 'vite.js');
  const build = (dir, more = [], env = {}) => execFileSync(process.execPath, [vite, 'build', ...more, '--outDir', dir, '--emptyOutDir', '--logLevel', 'error', '--bypass-lock'], { cwd: ROOT, stdio: 'pipe', env: { ...process.env, ...env } });
  const page = ['--config', rootPath('tests', 'world', 'boardwalk-light-page', 'vite.config.ts')];
  stood.before = { dist: standOf(DIST), look: sumOf(LOOK_FILE), sheets: publicSheets() };
  build(sites.shipped);
  build(sites.out, page, { BOARDWALK_LIGHT_BUILD: 'out' });
  build(sites.flat, page, { BOARDWALK_LIGHT_BUILD: 'flat' });
  build(sites.flatOut, page, { BOARDWALK_LIGHT_BUILD: 'flat-out' });
  build(sites.clear, page, { BOARDWALK_LIGHT_BUILD: 'clear' });
  build(sites.flatClear, page, { BOARDWALK_LIGHT_BUILD: 'flat-clear' });
  stood.after = { dist: standOf(DIST), look: sumOf(LOOK_FILE), sheets: publicSheets() };
  launched = await launchBrowser();
  for (const [site, views] of Object.entries(VIEWS)) {
    await onPage(site, async (page) => {
      const take = await page.evaluate((take) => window.showcase.loadTake(take), TAKE);
      if (site === 'shipped') numbers.take = take;
      for (const [name, list] of Object.entries(views)) {
        for (const view of ['ids', ...list]) {
          if (view === 'plain') await draw(page, site, `${name}-plain`, FRAMES_OF[name]);
          else if (view === 'ids') await draw(page, site, `${name}-ids`, FRAMES_OF[name], 'ids');
          else await draw(page, site, `${name}-${view}`, FRAMES_OF[name], 'light', view.slice('light-'.length));
        }
      }
    });
  }
}, ALL_MS);

afterAll(async () => {
  writeFileSync(join(WORK, 'numbers.json'), `${JSON.stringify(numbers, null, 2)}\n`);
  await launched?.browser.close().catch(() => undefined);
});

/** The made files of `THINGS`, as triangles: read once. */
let things = null;
const thingsOf = () => { things ??= THINGS.map((thing) => ({ ...thing, file: fileOf(thing.part), pieces: trianglesOf(readFileSync(join(FOLDER, fileOf(thing.part)))) })); return things; };

/**
 * What a frame of the take shows, pixel by pixel: the made file, its piece and the point, by the files' own
 * triangles from the head the state names (`seenOf`), kept only where the view of the parts shows the file's own
 * colour in every site that drew the frame (the hand, the lantern, the water, a creature or a leaf may stand
 * before it) and where the point stands over the water. `more` are things beside the made files of `THINGS`.
 */
const seenAt = {};
function seenIn(name, more = []) {
  const memo = `${name}:${more.length}`;
  if (seenAt[memo]) return seenAt[memo];
  const frame = drawn.shipped[`${name}-ids`];
  const eyes = eyesOf(frame);
  const all = [...thingsOf(), ...more];
  const seen = seenOf(eyes, frame.width, frame.height, all);
  const count = frame.width * frame.height;
  const overWater = (i) => seen.points[3 * i + 1] >= WATER_Y + OVER_WATER_M;
  // The colour of each thing in the view of the parts: the colour most of its pixels over the water have.
  const colours = all.map(() => new Map());
  for (let i = 0; i < count; i += 1) if (seen.thing[i] >= 0 && overWater(i)) { const c = colourAt(frame.rgb, i); const of = colours[seen.thing[i]]; of.set(c, (of.get(c) ?? 0) + 1); }
  const own = colours.map((of) => { let colour = null; let most = 0; let sum = 0; for (const [c, n] of of) { sum += n; if (n > most) { most = n; colour = c; } } return { colour, pixels: sum, share: sum ? most / sum : 0 }; });
  const others = Object.keys(drawn).filter((site) => drawn[site][`${name}-ids`]).map((site) => drawn[site][`${name}-ids`].rgb);
  const kept = new Uint8Array(count);
  for (let i = 0; i < count; i += 1) if (seen.thing[i] >= 0 && overWater(i) && others.every((ids) => colourAt(ids, i) === own[seen.thing[i]].colour)) kept[i] = 1;
  seenAt[memo] = { frame, eyes, all, seen, own, kept };
  return seenAt[memo];
}
/** The pixels of a frame that show a surface: [{ i, point, thing }]. `also` (a frame's name) keeps a pixel only where that frame shows the same thing there too. */
function pixelsOn(name, surface, also = null) {
  const { all, seen, kept } = seenIn(name);
  const second = also ? seenIn(also) : null;
  const out = [];
  for (let i = 0; i < kept.length; i += 1) {
    if (!kept[i] || (second && (!second.kept[i] || second.seen.thing[i] !== seen.thing[i]))) continue;
    const thing = all[seen.thing[i]];
    const point = [seen.points[3 * i], seen.points[3 * i + 1], seen.points[3 * i + 2]];
    if (surface === null || SURFACES[surface](thing.key, thing.pieces[seen.piece[i]].material, [seen.normals[3 * i], seen.normals[3 * i + 1], seen.normals[3 * i + 2]], point)) out.push({ i, point, thing: thing.key, normal: [seen.normals[3 * i], seen.normals[3 * i + 1], seen.normals[3 * i + 2]] });
  }
  return out;
}
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
/**
 * THE BYTES TURNED BACK TO LIGHT (the lead's mail DB-10, row 1). Outdoors the view of the light writes its bytes
 * through the display's curve (src/world/outside.ts, shown: uEncode is 1 in the view of the light); inside it is
 * written plain. A measure that is a ratio of light reads the frame turned back by the inverse of that curve, as
 * numbers of 255. `var` holds, colour by colour, what the rounding of the byte to a whole number can move the
 * light by (the square of the byte's own step of light over 12) times the colour's weight in the brightness: read
 * with `lumaAt` it is the rounding of the pixel's brightness in light, squared.
 */
const LIGHT_OF = Float64Array.from({ length: 256 }, (_, byte) => 255 * uncurved(byte / 255));
const STEP_OF = Float64Array.from({ length: 256 }, (_, byte) => 255 * (uncurved(Math.min(byte + 0.5, 255) / 255) - uncurved(Math.max(byte - 0.5, 0) / 255)));
const LUMA = [0.2126, 0.7152, 0.0722];
/** A plain power of 2.2: the nearest other curve, printed beside the source's own and never held. */
const POWER_OF = Float64Array.from({ length: 256 }, (_, byte) => 255 * (byte / 255) ** 2.2);
const turnedBack = new Map();
function inLight(rgb) {
  if (turnedBack.has(rgb)) return turnedBack.get(rgb);
  const light = new Float64Array(rgb.length); const vary = new Float64Array(rgb.length);
  for (let i = 0; i < rgb.length; i += 1) { light[i] = LIGHT_OF[rgb[i]]; vary[i] = (LUMA[i % 3] * STEP_OF[rgb[i]] ** 2) / 12; }
  turnedBack.set(rgb, { light, vary });
  return turnedBack.get(rgb);
}
const light = (site, name) => drawn[site][`${name}-${LAMP}`].rgb;

/**
 * THE RULE FOR SHADOW, on one frame (the lead's mail DB-8, row 12). The whole frame of the view of the light with
 * the group sun alone is cut into squares of 16 by 16 pixels; the reference is the brightness of the square that
 * begins the brightest tenth of them (nine tenths of the squares are no brighter): the stricter reading of "the
 * brightest tenth", since the mean of that tenth stands higher and would name more cells shadow. Both are printed.
 */
function shadowOf(name, rgb = drawn.shipped[`${name}-light-${SUN}`].rgb) {
  const frame = { rgb, width: SIZE.width, height: SIZE.height };
  const means = [];
  for (let row = 0; row + FRAME_CELL_PX <= frame.height; row += FRAME_CELL_PX) {
    for (let col = 0; col + FRAME_CELL_PX <= frame.width; col += FRAME_CELL_PX) {
      let sum = 0;
      for (let y = 0; y < FRAME_CELL_PX; y += 1) for (let x = 0; x < FRAME_CELL_PX; x += 1) sum += lumaAt(frame.rgb, (row + y) * frame.width + col + x);
      means.push(sum / FRAME_CELL_PX ** 2);
    }
  }
  means.sort((a, b) => a - b);
  const from = Math.floor(means.length * 0.9);
  const tenth = means.slice(from);
  const reference = means[from];
  return { reference, meanOfTheBrightestTenth: tenth.reduce((s, n) => s + n, 0) / tenth.length, squares: means.length, brightest: means[means.length - 1], middle: means[means.length >> 1], most: RULED.shadowOfReferenceMost * reference };
}
/** The cells of a surface in a frame, each with whether it stands in shadow and how far it stands from the flame. */
function cellsIn(name, surface, frames) {
  const shadow = shadowOf(name);
  const flame = flameOf(drawn.shipped[`${name}-plain`]);
  const cells = cellsOf(pixelsOn(name, surface), CELL_M, { sun: drawn.shipped[`${name}-light-${SUN}`].rgb, ...frames });
  return cells.map((cell) => ({ ...cell, inShadow: cell.sums.sun / cell.pixels <= shadow.most, fromFlameM: far(cell.point, flame) }));
}

/**
 * THE FOUR WAYS a cell of (2) and (3) is read (the lead's mail DB-10, rows 1, 2 and 4). `lit` and `flat` name the
 * builds the surface is read in, as it is and with its normal sheet laid flat; `light` says whether the bytes are
 * turned back to light. The cases hold the way `HELD`: the bytes turned back, on the builds whose air turns none
 * of the lantern's light toward the eye. The other three are printed beside it in every row, and never held.
 */
const WAYS = {
  inLightWithNoGlowOfTheAir: { lit: 'clear', flat: 'flatClear', light: true },
  inLightAsItShips: { lit: 'shipped', flat: 'flat', light: true },
  bytesAsDrawnWithNoGlowOfTheAir: { lit: 'clear', flat: 'flatClear', light: false },
  bytesAsDrawnAsItShips: { lit: 'shipped', flat: 'flat', light: false },
};
const HELD = 'inLightWithNoGlowOfTheAir';
/** The cells of a surface in the take's two frames of the hand's move, in the six sites, as bytes and as light: what (2) and (3) read. */
const takeCells = {};
function cellsOfTake(surface) {
  if (takeCells[surface]) return takeCells[surface];
  const pixels = pixelsOn('first', surface, 'second');
  const frames = {};
  for (const site of ['shipped', 'flat', 'clear', 'flatClear', 'out', 'flatOut']) for (const name of ['first', 'second']) {
    const rgb = light(site, name);
    frames[`bytes:${site}:${name}`] = rgb; frames[`light:${site}:${name}`] = inLight(rgb).light; frames[`vary:${site}:${name}`] = inLight(rgb).vary;
  }
  // Each cell's own normal: the mean of the made files' normals over its pixels (`seenOf`), of length one. The cells
  // are those of `cellsOf`: a cell's mean point lies in its own cell, so the cell is found again by its point.
  const keyOf = (point) => point.map((n) => Math.floor(n / CELL_M)).join(',');
  const normals = new Map();
  for (const { point, normal } of pixels) { const key = keyOf(point); const sum = normals.get(key) ?? [0, 0, 0]; for (let a = 0; a < 3; a += 1) sum[a] += normal[a]; normals.set(key, sum); }
  const cells = cellsOf(pixels, CELL_M, frames).map((cell) => {
    const sum = normals.get(keyOf(cell.point));
    if (!sum) throw new Error(`A cell of ${surface} at ${cell.point.join(', ')} is not found again by its own point.`);
    const length = Math.hypot(sum[0], sum[1], sum[2]);
    return { ...cell, normal: sum.map((n) => n / length), normalLength: length / cell.pixels };
  });
  if (cells.length !== normals.size) throw new Error(`${surface}: ${cells.length} cells and ${normals.size} normals.`);
  takeCells[surface] = { pixels: pixels.length, cells };
  return takeCells[surface];
}
const LIT = ['first', 'second', 'flatFirst', 'flatSecond'];
/**
 * The two readings of a cell: the lantern's light alone (each frame less the same frame with the lantern out:
 * two frames stand in each number), and the view of the light as it is drawn. Each number comes with `vars`:
 * the square of what the rounding of its frames to whole bytes alone can move it by (in bytes a twelfth of a
 * step squared a pixel and a frame, by the colours' weights; in light the same by the byte's own step of light).
 */
const READINGS = { lanternOnly: { framesEach: 2 }, asDrawn: { framesEach: 1 } };
function readingOf(cells, way, reading) {
  const { lit, flat, light: turned } = WAYS[way];
  const kind = turned ? 'light' : 'bytes';
  const sites = { first: [lit, 'out', 'first'], second: [lit, 'out', 'second'], flatFirst: [flat, 'flatOut', 'first'], flatSecond: [flat, 'flatOut', 'second'] };
  return cells.map((cell) => {
    const sums = {}; const vars = {};
    for (const name of LIT) {
      const [site, dark, frame] = sites[name];
      const of = (from) => ({ sum: cell.sums[`${kind}:${from}:${frame}`], vary: turned ? cell.sums[`vary:${from}:${frame}`] : cell.pixels * ROUNDING_VAR });
      const [on, off] = [of(site), of(dark)];
      sums[name] = reading === 'lanternOnly' ? on.sum - off.sum : on.sum;
      vars[name] = reading === 'lanternOnly' ? on.vary + off.vary : on.vary;
    }
    return { point: cell.point, pixels: cell.pixels, normal: cell.normal, sums, vars };
  });
}
/** How much the rounding to whole bytes alone can move the logarithm of the ratio of two numbers of a cell: its standard deviation. */
const roundingOfLog = (cell, a, b) => Math.sqrt(cell.vars[a] / cell.sums[a] ** 2 + cell.vars[b] / cell.sums[b] ** 2);
const steady = (cell, a, b) => cell.sums[a] > 0 && cell.sums[b] > 0 && roundingOfLog(cell, a, b) <= ROUNDING_MOST;
const total = (cells, name) => cells.reduce((sum, cell) => sum + cell.sums[name], 0);
/**
 * THE RELIEF BY SINGLE PIXELS (the lead's mail DB-11, row 3). The bounds of (3) were grounded on a change of the
 * shading at a point, and one pixel is the nearest thing to a point the frame holds (about 0.002 m of the planks
 * at this take): no cells, no crumbs and no floor of pixels. In each pixel of `pixels` and each of the take's two
 * frames: the logarithm of the light as the site draws it over the light of the same pixel in the build whose two
 * normal sheets lie flat, in the way `way` and the reading `reading`, with what the rounding of the frames to
 * whole bytes alone can move that logarithm by. A pixel is read where all its lights stand over 0, in each frame
 * of `names` (a logarithm has no other place); the pixels not read are counted.
 */
function reliefOfPixels(pixels, way, reading, names = ['first', 'second']) {
  const { lit, flat, light: turned } = WAYS[way];
  const of = (site, name) => { const rgb = light(site, name); return turned ? inLight(rgb) : { light: rgb, vary: null }; };
  const at = (frame, i) => ({ value: lumaAt(frame.light, i), vary: frame.vary ? lumaAt(frame.vary, i) : ROUNDING_VAR });
  const one = (on, off, i) => { const a = at(on, i); if (reading !== 'lanternOnly') return a; const b = at(off, i); return { value: a.value - b.value, vary: a.vary + b.vary }; };
  const frames = Object.fromEntries(names.map((name) => [name, { on: of(lit, name), off: of('out', name), flatOn: of(flat, name), flatOff: of('flatOut', name) }]));
  const read = [];
  for (const pixel of pixels) {
    const row = { i: pixel.i, point: pixel.point, normal: pixel.normal };
    let stands = true;
    for (const name of names) {
      const f = frames[name];
      const [a, b] = [one(f.on, f.off, pixel.i), one(f.flatOn, f.flatOff, pixel.i)];
      if (!(a.value > 0 && b.value > 0)) { stands = false; break; }
      row[name] = Math.log(a.value / b.value);
      row[`${name}Var`] = a.vary / a.value ** 2 + b.vary / b.value ** 2;
    }
    if (stands) read.push(row);
  }
  return read;
}
/**
 * The spread of the relief over pixels read by `reliefOfPixels` (the root of the mean square about the mean), in
 * each frame, and of its turn with the hand (the second frame's relief less the first's); each beside its
 * rounding: the root of the mean of what the rounding alone can give a pixel, squared. `lessRounding` is the
 * spread with that rounding taken off in squares: what is left where the rounding and the relief are no kin.
 */
function spreadOfRelief(read) {
  if (read.length < 3) return { pixelsRead: read.length };
  const rootMean = (of) => Math.sqrt(read.reduce((sum, row) => sum + of(row), 0) / read.length);
  const [a, b, t] = [spreadOf(read.map((row) => row.first)), spreadOf(read.map((row) => row.second)), spreadOf(read.map((row) => row.second - row.first))];
  const [roundingFirst, roundingSecond] = [rootMean((row) => row.firstVar), rootMean((row) => row.secondVar)];
  const roundingTurn = Math.hypot(roundingFirst, roundingSecond);
  const less = (spread, rounding) => Math.sqrt(Math.max(spread ** 2 - rounding ** 2, 0));
  return {
    pixelsRead: read.length, first: a.rms, second: b.rms, turn: t.rms, roundingFirst, roundingSecond, roundingTurn,
    firstMean: a.mean, secondMean: b.mean, firstLessRounding: less(a.rms, roundingFirst), secondLessRounding: less(b.rms, roundingSecond), turnLessRounding: less(t.rms, roundingTurn),
  };
}
const printedRelief = (row) => (row.first === undefined ? row : {
  pixelsRead: row.pixelsRead,
  reliefFirst: round(row.first), roundingFirst: round(row.roundingFirst), reliefFirstOverRounding: round(row.first / row.roundingFirst, 2), reliefFirstLessRounding: round(row.firstLessRounding), reliefFirstMean: round(row.firstMean),
  reliefSecond: round(row.second), roundingSecond: round(row.roundingSecond), reliefSecondOverRounding: round(row.second / row.roundingSecond, 2), reliefSecondLessRounding: round(row.secondLessRounding), reliefSecondMean: round(row.secondMean),
  turn: round(row.turn), roundingTurn: round(row.roundingTurn), turnOverRounding: round(row.turn / row.roundingTurn, 2), turnLessRounding: round(row.turnLessRounding),
});
/** The bands of slant of (3): the angle, in degrees, between a pixel's made normal and its way to the flame of a frame. */
/** The bands of slant of (3): the angle, in degrees, between a pixel's made normal and its way to the flame of a frame. */
/** The surfaces of (3) that are held by single pixels. MEASURED FIRST: the bark is printed and not held until the lead has its numbers (DB-11, row 3). */
const HELD_BY_PIXELS = ['planks'];
const SLANTS = [['under15Degrees', 0, 15], ['from15To30Degrees', 15, 30], ['from30DegreesUp', 30, Infinity]];
const slantOf = (pixel, flame) => { const way = [0, 1, 2].map((k) => flame[k] - pixel.point[k]); const d = Math.hypot(...way); return (Math.acos(Math.min(Math.max((pixel.normal[0] * way[0] + pixel.normal[1] * way[1] + pixel.normal[2] * way[2]) / d, -1), 1)) * 180) / Math.PI; };
/**
 * THE CONTROL OF (3) (the lead's mail DB-11, row 5): a surface whose sheets are the same in both builds. The
 * walker's main hand: it wears the sheets walker-skin of public/models/hands/models.json, a colour and a height
 * and no normal sheet, none of them one of the two the flat builds lay flat; it stands still in the take's two
 * frames, in the lantern's light. It is found by its own colour in the view of the parts (src/core/standins.ts,
 * colourOfName of its part's name), in every site and in both frames: a posed hand has no triangles of the world.
 */
const CONTROL_PART = 'hands.main';
function controlPixels() {
  const want = colourOfName(CONTROL_PART).map((share) => Math.round(255 * share));
  const colour = (want[0] << 16) | (want[1] << 8) | want[2];
  const views = Object.keys(drawn).flatMap((site) => ['first', 'second'].map((name) => drawn[site][`${name}-ids`].rgb));
  const out = [];
  for (let i = 0; i < SIZE.width * SIZE.height; i += 1) if (views.every((ids) => colourAt(ids, i) === colour)) out.push({ i });
  return out;
}
/** The display's curve the outdoor view of the light writes its bytes through (src/world/outside.ts, shown; src/core/renderer.ts, toSrgb), and its inverse, both on a share of 1. */
function uncurved(v) { return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }
const curved = (c) => { const x = Math.min(Math.max(c, 0), 1); return x < 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055; };
/**
 * The glow of the air round the carried light, as the fog's pass gives it (src/world/outside.ts, the lines after
 * "The carried light in the fog near it"): along the eye's way to a point, the sum of what a small flame sends to
 * all sides alike into fog of one density, each bit by the square of its distance from the flame (held from below
 * at `nearM`), from where the way comes within the reach of the flame to where it leaves it or meets the point;
 * no fog is taken off it on its way to the eye. Returned as the view of the light writes it: brightness of 255,
 * through the display's curve, colour by colour. The flame's strength is the look's with its flicker at `seconds`.
 */
function glowOf(eye, flame, point, seconds) {
  const lamp = LOOK.lightGroups[LANTERN]; const fog = LOOK.fog;
  const way = [0, 1, 2].map((k) => point[k] - eye[k]); const dist = Math.min(Math.hypot(...way), fog.maxDistanceM); const dir = way.map((n) => n / Math.hypot(...way));
  const toLamp = [0, 1, 2].map((k) => flame[k] - eye[k]);
  const along = toLamp[0] * dir[0] + toLamp[1] * dir[1] + toLamp[2] * dir[2];
  const aside = Math.sqrt(Math.max(toLamp[0] ** 2 + toLamp[1] ** 2 + toLamp[2] ** 2 - along * along, 0) + lamp.nearM ** 2);
  const farEnd = Math.min(dist, along + lamp.reachM); const nearEnd = Math.max(0, along - lamp.reachM);
  const density = fog.densityPerM * ((1 - fog.highShare01) * Math.exp(-Math.max(flame[1] - WATER_Y, 0) / fog.lowFalloffM) + fog.highShare01);
  const strength = lamp.strength * (1 + lamp.flickerShare01 * Math.sin(2 * Math.PI * lamp.flickerHz * seconds)) * lamp.fogScatter;
  const share = (0.0795775 * density * Math.max(Math.atan((farEnd - along) / aside) - Math.atan((nearEnd - along) / aside), 0)) / aside;
  const bytes = lamp.colour.map((c) => 255 * curved(c * strength * share));
  return 0.2126 * bytes[0] + 0.7152 * bytes[1] + 0.0722 * bytes[2];
}
/** The hand's move between the take's two frames, as the flame moves, and the same as a direction of length one. */
function handMove() {
  const [a, b] = [flameOf(drawn.shipped['first-plain']), flameOf(drawn.shipped['second-plain'])];
  const move = [0, 1, 2].map((k) => b[k] - a[k]);
  const length = Math.hypot(...move);
  return { first: a, second: b, move, lengthM: length, along: move.map((n) => n / length) };
}

describe('the carried light on the boardwalk: the lantern held up in the shadow of the trunks', () => {
  test('the pages said nothing was wrong', () => {
    expect(said).toEqual([]);
  });

  test('the lantern is put out and the two sheets are laid flat in the test\'s own builds alone: they are written outside dist, no file under public and no number of the look file is changed, and the build that ships burns the lantern by the look file\'s own number', () => {
    for (const [site, dir] of Object.entries(sites)) {
      expect(relative(BUILT, dir).startsWith('..'), `${site} is written under out/work/test-boardwalk-light`).toBe(false);
      expect(dir === DIST || dir.startsWith(DIST + sep), `${site} is written into dist`).toBe(false);
    }
    expect(stood.after.dist).toEqual(stood.before.dist);
    expect(stood.after.look).toBe(stood.before.look);
    expect(stood.after.sheets).toEqual(stood.before.sheets);
    // The look file's own number for the lantern is over 0: the page that ships burns the carried light by it.
    expect(LOOK.lightGroups[LANTERN].strength).toBeGreaterThan(0);
    // The site built as it ships holds nothing of the row that puts the lantern out; the builds that put it out hold it.
    const holds = Object.fromEntries(Object.entries(sites).map(([site, dir]) => [site, siteHolds(dir, OUT_MARK)]));
    expect(holds).toEqual({ shipped: false, out: true, flat: false, flatOut: true, clear: false, flatClear: false });
    const clear = Object.fromEntries(Object.entries(sites).map(([site, dir]) => [site, siteHolds(dir, CLEAR_MARK)]));
    expect(clear).toEqual({ shipped: false, out: false, flat: false, flatOut: false, clear: true, flatClear: true });
    // The two sheets in each site: as under public/ where the build lays nothing flat, and another file where it does.
    const sheets = Object.fromEntries(Object.entries(sites).map(([site, dir]) => [site, Object.fromEntries(FLAT_SHEETS.map((sheet) => [sheet, sumOf(join(dir, ...sheet.split('/'))) === stood.after.sheets[sheet]]))]));
    for (const sheet of FLAT_SHEETS) expect([sheets.shipped[sheet], sheets.out[sheet], sheets.flat[sheet], sheets.flatOut[sheet], sheets.clear[sheet], sheets.flatClear[sheet]], sheet).toEqual([true, true, false, false, true, false]);
    // And it burns: the flame is lit in the shipped site's frame, and the frame with the lantern out is another frame.
    expect(drawn.shipped['first-plain'].light?.at).toBeTruthy();
    expect(drawn.shipped['first-plain'].rgb.equals(drawn.out['first-plain'].rgb)).toBe(false);
    numbers.builds = {
      sites: Object.fromEntries(Object.entries(sites).map(([site, dir]) => [site, relative(ROOT, dir).split(sep).join('/')])), dist: stood.after.dist === null ? 'not there, before and after' : { ...stood.after.dist, sameAsBefore: true },
      lookFileSha256: stood.after.look, lanternStrengthAsShipped: LOOK.lightGroups[LANTERN].strength, holdsTheRowThatPutsTheLanternOut: holds, holdsTheRowThatTakesTheGlowOff: clear, sheetsUnderPublicSha256: stood.after.sheets, sheetIsAsUnderPublic: sheets,
    };
    console.log(`boardwalk light, the builds: ${JSON.stringify(numbers.builds)}`);
  });

  test('the take is drawn: three frames from the walker\'s own eyes at his stop at the broken end, the lantern lit and held up at the height of the raise, and the planks, the plank on end and the bark stand in the frames of the hand\'s move', () => {
    const rows = {};
    for (const name of Object.keys(FRAMES_OF)) {
      const frame = drawn.shipped[`${name}-plain`];
      expect(frame.preset).toBe(PRESET);
      expect(frame.tick).toBe(2 * FRAMES_OF[name]);
      expect([frame.width, frame.height]).toEqual([SIZE.width, SIZE.height]);
      // He has not walked: his feet stand at the stop, his eyes at the walk's eye height over them, and his head is the take's.
      expect(far(frame.feet, STOP.feet), `${name}: the feet from the stop`).toBeLessThan(0.001);
      expect(far(frame.head.p, [STOP.feet[0], STOP.feet[1] + CONFIG.walk.eyeHeightM, STOP.feet[2]]), `${name}: the eyes`).toBeLessThan(0.001);
      HEADS_OF[name].q.forEach((n, a) => expect(Math.abs(Math.abs(frame.head.q[a]) - Math.abs(n)), `${name}: the head's turn`).toBeLessThan(1e-6));
      // The hand stands where the take puts it, at the height of the raise; the lantern hangs under it, lit and held up.
      const hand = frame.hands.other.p;
      const put = [STOP.feet[0] + HANDS_OF[name][0], STOP.feet[1] + HANDS_OF[name][1], STOP.feet[2] + HANDS_OF[name][2]];
      expect(far(hand, put), `${name}: the hand from its place of the take`).toBeLessThan(0.001);
      expect(Math.abs(hand[1] - STOP.feet[1] - HAND_HIGH_M), `${name}: the hand's height over the feet against the raise's`).toBeLessThan(0.001);
      expect(frame.light?.up, `${name}: the lantern counts as held up`).toBe(true);
      const flame = flameOf(frame);
      expect(Math.hypot(flame[0] - hand[0], flame[2] - hand[2]), `${name}: the flame under the hand`).toBeLessThan(0.05);
      expect(hand[1] - flame[1]).toBeGreaterThan(0);
      expect(hand[1] - flame[1]).toBeLessThan(CONFIG.hands.build.lanternBodyM[1]);
      // The same frame in every site that drew it: one tick, one head, one place of the lantern.
      for (const site of Object.keys(drawn)) for (const [view, other] of Object.entries(drawn[site])) if (view.startsWith(`${name}-`)) { expect(other.tick).toBe(frame.tick); expect(other.head).toEqual(frame.head); expect(other.light?.at).toEqual(frame.light.at); }
      const { all, own } = seenIn(name);
      rows[name] = {
        tick: frame.tick, frame: FRAMES_OF[name], eyes: rounded(frame.head.p), headTurn: rounded(frame.head.q, 5), hand: rounded(hand), handOverTheFeetM: round(hand[1] - STOP.feet[1], 3), lanternMiddle: rounded(frame.light.at), flame: rounded(flame), flameUnderTheHandM: round(hand[1] - flame[1], 4), heldUp: frame.light.up,
        madeFilesSeen: Object.fromEntries(all.map((thing, t) => [thing.key, { pixelsOverTheWater: own[t].pixels, shareOfThemInItsOwnColour: round(own[t].share) }])),
        surfaces: Object.fromEntries(Object.keys(SURFACES).map((surface) => [surface, { pixels: pixelsOn(name, surface).length, cells: cellsOf(pixelsOn(name, surface), CELL_M, {}).length }])),
      };
    }
    numbers.takeDrawn = {
      note: 'The hand\'s height is that of the lantern\'s raise: walk.eyeHeightM less performer.build.lanternLook.belowM over the feet (the key that makes the raise; src/perform/whole.ts, lanternUp). madeFilesSeen: the pixels in which the made file\'s own triangles are the nearest from the head the state names, over the water, and the share of them in which the view of the parts shows one colour: the file\'s own. A surface\'s pixels are those kept: the file\'s own colour in every site that drew the frame.',
      preset: PRESET, seed: CONFIG.seed, raiseKey: 'performer.build.lanternLook', raise: { belowM: RAISE.belowM, leftM: RAISE.leftM, aheadM: RAISE.aheadM, nearestM: RAISE.nearestM }, eyeHeightM: CONFIG.walk.eyeHeightM, handHighM: round(HAND_HIGH_M, 4), ...rows,
    };
    console.log(`boardwalk light, the take as drawn: ${JSON.stringify(numbers.takeDrawn)}`);
    // The three surfaces stand in both frames of the hand's move, each of a made file of its own colour, and the head is one in both.
    expect(drawn.shipped['second-plain'].head).toEqual(drawn.shipped['first-plain'].head);
    for (const name of ['first', 'second']) {
      for (const surface of THREE) expect(rows[name].surfaces[surface].cells, `${name}, ${surface}: cells`).toBeGreaterThan(4);
      const { all, own } = seenIn(name);
      const seenThings = all.map((thing, t) => ({ key: thing.key, ...own[t] })).filter((thing) => thing.pixels > 0);
      expect(new Set(seenThings.map((thing) => thing.colour)).size, `${name}: every made file seen has a colour of its own`).toBe(seenThings.length);
    }
    // The hand moves across the planks by 0.4 m, at one height and one distance ahead.
    const hand = handMove();
    expect(hand.lengthM).toBeCloseTo(2 * HAND_ASIDE_M, 3);
    expect(Math.abs(hand.along[0])).toBeGreaterThan(0.9999);
  });

  /** The numbers of the rule for shadow, made once and printed: both cases of the shadow read them. */
  let shadowRows = null;
  function shadowNumbers() {
    if (shadowRows) return shadowRows;
    const rows = {};
    for (const name of Object.keys(FRAMES_OF)) {
      const shadow = shadowOf(name);
      const inTheLight = shadowOf(name, inLight(drawn.shipped[`${name}-light-${SUN}`].rgb).light);
      rows[name] = { reference: round(shadow.reference, 2), meanOfTheBrightestTenth: round(shadow.meanOfTheBrightestTenth, 2), brightestSquare: round(shadow.brightest, 2), middleSquare: round(shadow.middle, 2), squares: shadow.squares, shadowAtMost: round(shadow.most, 2), inLightPrintedNotHeld: { reference: round(inTheLight.reference, 2), meanOfTheBrightestTenth: round(inTheLight.meanOfTheBrightestTenth, 2), shadowAtMost: round(inTheLight.most, 3) }, surfaces: {} };
      for (const surface of Object.keys(SURFACES)) {
        const cells = cellsIn(name, surface, {});
        if (!cells.length) { rows[name].surfaces[surface] = { cells: 0 }; continue; }
        const sun = cells.map((cell) => cell.sums.sun / cell.pixels).sort((a, b) => a - b);
        const share = (most, of = sun) => round(of.filter((n) => n <= most).length / of.length);
        const lit = cellsOf(pixelsOn(name, surface), CELL_M, { sun: inLight(drawn.shipped[`${name}-light-${SUN}`].rgb).light }).map((cell) => cell.sums.sun / cell.pixels);
        rows[name].surfaces[surface] = { cells: cells.length, inShadow: cells.filter((cell) => cell.inShadow).length, shareInShadow: round(cells.filter((cell) => cell.inShadow).length / cells.length), sunLeast: round(sun[0], 2), sunMiddle: round(sun[sun.length >> 1], 2), sunMost: round(sun[sun.length - 1], 2), printedNotHeld: { shareInShadowByTheMeanOfTheBrightestTenth: share(RULED.shadowOfReferenceMost * shadow.meanOfTheBrightestTenth), shareInShadowInLight: share(inTheLight.most, lit), shareInShadowInLightByTheMeanOfTheBrightestTenth: share(RULED.shadowOfReferenceMost * inTheLight.meanOfTheBrightestTenth, lit) } };
      }
    }
    numbers.shadow = {
      note: 'The view of the light with the group sun alone, brightness of 255. The reference is the square of 16 by 16 pixels that begins the brightest tenth of the whole frame\'s squares; a cell of a surface stands in shadow where its mean in that view is a tenth of the reference or less. Held on the stricter reading of the brightest tenth (the square that begins it); the same by the mean of that tenth is printed beside it. Held in the two frames of the hand\'s move: the reference and the plank on end in a plain case, the planks and the bark in a case that is an expected fail (the stop is dappled; it waits for the lead\'s quality pass on the place of the raise or the shade there). The held frame and the snapped posts are printed.',
      bound: { shadowOfReferenceMost: RULED.shadowOfReferenceMost, referenceLeast: RULED.referenceLeast, shadowShareLeast: RULED.shadowShareLeast }, frameCellPx: FRAME_CELL_PX, ...rows,
    };
    console.log(`boardwalk light, the shadow of the trunks: ${JSON.stringify(numbers.shadow)}`);
    shadowRows = rows;
    return rows;
  }

  test(`the stop stands where something is sunlit and the plank on end stands in shadow: the sun's view holds a reference of at least ${RULED.referenceLeast} of 255, and at least half of the cells of the plank on end read a tenth of the reference or less`, () => {
    const rows = shadowNumbers();
    for (const name of ['first', 'second']) {
      expect(rows[name].reference, `${name}: the reference; under ${RULED.referenceLeast} nothing sunlit stands in the frame`).toBeGreaterThanOrEqual(RULED.referenceLeast);
      expect(rows[name].surfaces.onEnd.shareInShadow, `${name}, onEnd: the share of its cells in shadow`).toBeGreaterThanOrEqual(RULED.shadowShareLeast);
    }
  });

  // AN EXPECTED FAIL (the lead's mail DB-11, row 9). THE RULE FOR SHADOW stands whole: neither the half nor the tenth
  // changes, and it is held on the stricter reading of "the brightest tenth". On the planks and on the bark it reads
  // red because the stop is dappled: a true finding about the place, on the lead's list for the quality pass, as the
  // place of the raise or the shade there. So that the rule is in the tree and not lost, the case stands as an
  // expected fail: it turns red on the day both surfaces stand in shadow by the rule, and is then made a plain case.
  // (1a) goes on being read on the cells in shadow alone.
  test.fails(`WAITING for the lead's quality pass on the place of the raise or the shade there (the stop is dappled): the stop stands in the shadow of the trunks, at least half of the cells of the planks and of the bark read a tenth of the reference or less`, () => {
    const rows = shadowNumbers();
    const under = [];
    for (const name of ['first', 'second']) for (const surface of ['planks', 'bark']) if (!(rows[name].surfaces[surface].shareInShadow >= RULED.shadowShareLeast)) under.push(`${name}, ${surface}: ${rows[name].surfaces[surface].shareInShadow} of its cells in shadow, by the mean of the brightest tenth ${rows[name].surfaces[surface].printedNotHeld.shareInShadowByTheMeanOfTheBrightestTenth}`);
    console.log(`boardwalk light, the shadow of the trunks, the rows under ${RULED.shadowShareLeast} (an expected fail): ${JSON.stringify(under)}`);
    expect(under, `the rows whose share of cells in shadow stands under ${RULED.shadowShareLeast}`).toEqual([]);
  });

  test(`(1a) the lantern's share in the shadow: on the cells in shadow within ${RULED.nearM} m of the flame, on the planks, the plank on end and the bark, the plain picture with the lantern out stands at no more than ${RULED.outOverLitInShadowMost} of the same lit`, () => {
    const rows = {};
    const held = [];
    for (const name of Object.keys(FRAMES_OF)) {
      rows[name] = {};
      for (const surface of Object.keys(SURFACES)) {
        const cells = cellsIn(name, surface, { lit: drawn.shipped[`${name}-plain`].rgb, out: drawn.out[`${name}-plain`].rgb });
        const near = cells.filter((cell) => cell.fromFlameM <= RULED.nearM);
        const of = (list) => { const [lit, out, pixels] = [total(list, 'lit'), total(list, 'out'), list.reduce((s, c) => s + c.pixels, 0)]; return { cells: list.length, pixels, litMean: round(lit / pixels, 2), outMean: round(out / pixels, 2), outOverLit: round(out / lit) }; };
        rows[name][surface] = { cells: cells.length, cellsWithinNearM: near.length, inShadow: of(near.filter((cell) => cell.inShadow)), inTheSun: of(near.filter((cell) => !cell.inShadow)) };
        if (name !== 'held' && THREE.includes(surface)) held.push([`${name}, ${surface}`, rows[name][surface].inShadow]);
      }
    }
    numbers.lanternShare = {
      note: 'Brightness of 255 in the plain picture, Rec. 709 on the frame\'s bytes; outOverLit is the sum with the lantern out over the sum with it lit, over the pixels of the cells named. inShadow is held on the three surfaces in the two frames of the hand\'s move; inTheSun, the snapped posts and the held frame are printed and not held.',
      bound: { outOverLitInShadowMost: RULED.outOverLitInShadowMost, nearM: RULED.nearM }, ...rows,
    };
    console.log(`boardwalk light, (1a) the lantern's share in the shadow: ${JSON.stringify(numbers.lanternShare)}`);
    for (const [what, row] of held) {
      expect(row.cells, `${what}: cells in shadow within ${RULED.nearM} m of the flame`).toBeGreaterThan(0);
      expect(row.outOverLit, `${what}: the lantern out over the lantern lit, in shadow`).toBeLessThanOrEqual(RULED.outOverLitInShadowMost);
    }
  });

  /**
   * What (1b) reads, made once: the cells of every made file the test sees, in the three frames together, each at
   * its distance from its own frame's flame, gathered into four bands. Each cell is read on the site as it ships
   * (the lantern's light alone: the frame less the same frame with the lantern out), on the build whose air turns
   * none of the lantern's light toward the eye, and by the law of the glow of the air (`glowOf`); as the bytes are
   * drawn, and turned back to light (printed, never held: the lead's mail DB-10, row 1).
   */
  let fall = null;
  function fallOf() {
    if (fall) return fall;
    const lamp = LOOK.lightGroups[LANTERN];
    const bands = { near: (d) => d <= RULED.nearM, between: (d) => d > RULED.nearM && d < lamp.leastM, mid: (d) => d >= lamp.leastM && d <= lamp.reachM, beyond: (d) => d > lamp.reachM };
    const all = Object.fromEntries(Object.keys(bands).map((band) => [band, []]));
    const byFrame = {};
    for (const name of Object.keys(FRAMES_OF)) {
      const flame = flameOf(drawn.shipped[`${name}-plain`]);
      const frameOf = drawn.shipped[`${name}-${LAMP}`];
      const [lit, out, clear] = [light('shipped', name), light('out', name), light('clear', name)];
      // Every made file the test sees, whatever its face: the cells of all that is kept of the frame.
      const cells = cellsOf(pixelsOn(name, null), CELL_M, { lit, out, clear, litLight: inLight(lit).light, outLight: inLight(out).light, clearLight: inLight(clear).light }).map((cell) => ({
        pixels: cell.pixels, fromFlameM: far(cell.point, flame),
        lamp: (cell.sums.lit - cell.sums.out) / cell.pixels, asDrawn: cell.sums.lit / cell.pixels, out: cell.sums.out / cell.pixels, clear: (cell.sums.clear - cell.sums.out) / cell.pixels,
        lampLight: (cell.sums.litLight - cell.sums.outLight) / cell.pixels, clearLight: (cell.sums.clearLight - cell.sums.outLight) / cell.pixels,
        glowByTheLaw: glowOf(frameOf.head.p, flame, cell.point, frameOf.record.seconds),
      }));
      byFrame[name] = {};
      for (const [band, within] of Object.entries(bands)) {
        const list = cells.filter((cell) => within(cell.fromFlameM));
        all[band].push(...list);
        byFrame[name][band] = { cells: list.length, lanternAloneMean: list.length ? round(spreadOf(list.map((cell) => cell.lamp)).mean, 3) : null, withNoGlowOfTheAirMean: list.length ? round(spreadOf(list.map((cell) => cell.clear)).mean, 3) : null };
      }
    }
    const mean = (list, key) => spreadOf(list.map((cell) => cell[key])).mean;
    const most = (list, key) => Math.max(...list.map((cell) => cell[key]));
    const of = (list, beyondTheReach) => (list.length ? {
      cells: list.length,
      asItShips: { lanternAloneMean: round(mean(list, 'lamp'), 3), lanternAloneMost: round(most(list, 'lamp'), 3), asDrawnMean: round(mean(list, 'asDrawn'), 3), withTheLanternOutMean: round(mean(list, 'out'), 3), inLightNotHeld: { lanternAloneMean: round(mean(list, 'lampLight'), 3), lanternAloneMost: round(most(list, 'lampLight'), 3) } },
      withNoGlowOfTheAir: { lanternAloneMean: round(mean(list, 'clear'), 3), lanternAloneMost: round(most(list, 'clear'), 3), inLightNotHeld: { lanternAloneMean: round(mean(list, 'clearLight'), 3), lanternAloneMost: round(most(list, 'clearLight'), 3) } },
      // The frames against the law, cell by cell, only beyond the reach: nearer, the light on the faces stands in the frames too.
      glowOfTheAirByTheLaw: { mean: round(mean(list, 'glowByTheLaw'), 3), least: round(Math.min(...list.map((cell) => cell.glowByTheLaw)), 3), most: round(most(list, 'glowByTheLaw'), 3), ...(beyondTheReach ? { asItShipsLessTheLawMostEitherWay: round(Math.max(...list.map((cell) => Math.abs(cell.lamp - cell.glowByTheLaw))), 3), asItShipsLessTheLawMean: round(spreadOf(list.map((cell) => cell.lamp - cell.glowByTheLaw)).mean, 3), asItShipsLessTheLawSpread: round(spreadOf(list.map((cell) => cell.lamp - cell.glowByTheLaw)).rms, 3) } : {}) },
    } : { cells: 0 });
    const bandsOf = Object.fromEntries(Object.keys(bands).map((band) => [band, of(all[band], band === 'beyond')]));
    const offTheLawMost = all.beyond.length ? Math.max(...all.beyond.map((cell) => Math.abs(cell.lamp - cell.glowByTheLaw))) : null;
    const held = { beyond: bandsOf.beyond.cells >= RULED.bandCellsLeast, midOverNear: bandsOf.mid.cells >= RULED.bandCellsLeast && bandsOf.near.cells >= RULED.bandCellsLeast };
    const over = (site, key = 'lanternAloneMean', inLightToo = false) => { const pick = (band) => (inLightToo ? bandsOf[band][site].inLightNotHeld[key] : bandsOf[band][site][key]); return bandsOf.mid.cells && bandsOf.near.cells ? pick('mid') / pick('near') : null; };
    numbers.fall = {
      note: 'The view of the light with the group lantern alone, less the same frame with the lantern out, as a mean over cells of 0.05 m of the cells\' own means, of 255; the cells are those of every made file the test sees, in the three frames together, each at its distance from its own frame\'s flame. near: within nearM; between: from nearM to the look\'s least distance (printed); mid: from the least distance to the reach; beyond: past the reach. `asItShips` is the site as it ships; `withNoGlowOfTheAir` the test\'s own build with look.lightGroups.lantern.fogScatter 0 in the build\'s memory alone: the light on the faces themselves. `glowOfTheAirByTheLaw` is what the fog\'s pass adds along the eye\'s way by its own law (src/world/outside.ts), worked by the test from the look\'s numbers, the head and the flame, as the bytes it would draw alone: beyond the reach, where no light falls on the faces, the site as it ships reads that glow, and each cell there is held beside it (asItShipsLessTheLawMostEitherWay against glowWithin). `inLightNotHeld` are the same bytes turned back to light. A band of fewer than bandCellsLeast cells is printed and not held.',
      bound: { beyondReachMost: RULED.beyondReachMost, midOverNearMost: RULED.midOverNearMost, bandCellsLeast: RULED.bandCellsLeast, nearM: RULED.nearM, glowWithin: RULED.glowWithin }, held: 'withNoGlowOfTheAir: beyondReachMost and midOverNearMost; asItShips: glowWithin, beyond the reach, cell by cell', reachM: lamp.reachM, leastM: lamp.leastM, fogScatter: lamp.fogScatter,
      bands: bandsOf,
      midOverNear: { asItShips: round(over('asItShips')), withNoGlowOfTheAir: round(over('withNoGlowOfTheAir')), inLightNotHeld: { asItShips: round(over('asItShips', 'lanternAloneMean', true)), withNoGlowOfTheAir: round(over('withNoGlowOfTheAir', 'lanternAloneMean', true)) } },
      bandsOfEnoughCells: held, byFrame,
    };
    console.log(`boardwalk light, (1b) the fall: ${JSON.stringify(numbers.fall)}`);
    fall = { bandsOf, held, over, offTheLawMost };
    return fall;
  }

  test(`(1b) the fall, on the light the faces take: on the test's own build whose air turns none of the lantern's light toward the eye, the lantern's light alone stands at a mean of no more than ${RULED.beyondReachMost} of 255 on the cells beyond its reach, and from the look's least distance to its reach at no more than ${RULED.midOverNearMost} of its mean within ${RULED.nearM} m`, () => {
    const { bandsOf, held, over } = fallOf();
    // What cannot be tuned: within nearM the lantern's light alone is there, on this build too.
    expect(bandsOf.near.cells).toBeGreaterThan(0);
    expect(bandsOf.near.withNoGlowOfTheAir.lanternAloneMean).toBeGreaterThan(0);
    // A band of fewer than bandCellsLeast cells is printed and not held (DB-8, row 5).
    if (held.beyond) expect(bandsOf.beyond.withNoGlowOfTheAir.lanternAloneMean, 'with no glow of the air, the lantern\'s light alone beyond its reach, of 255').toBeLessThanOrEqual(RULED.beyondReachMost);
    if (held.midOverNear) expect(over('withNoGlowOfTheAir'), 'with no glow of the air, the lantern\'s light alone from its least distance to its reach, over the same within nearM').toBeLessThanOrEqual(RULED.midOverNearMost);
  });

  test(`(1b) the glow of the air, on the site as it ships: beyond the lantern's reach, where no light of it falls on the faces, each cell of the frames reads the glow the fog's pass gives by its own law, within ${RULED.glowWithin} of 255`, () => {
    const { bandsOf, held, offTheLawMost } = fallOf();
    expect(bandsOf.near.cells).toBeGreaterThan(0);
    expect(bandsOf.near.asItShips.lanternAloneMean).toBeGreaterThan(0);
    // What cannot be tuned: the law gives a glow there at all (a law that gave none would be met by frames that hold none).
    if (held.beyond) {
      expect(bandsOf.beyond.glowOfTheAirByTheLaw.least, 'the glow of the air by the law, beyond the reach, of 255').toBeGreaterThan(0);
      expect(offTheLawMost, 'beyond the reach, the frames as the site ships less the glow by the law, the most of any cell either way, of 255').toBeLessThanOrEqual(RULED.glowWithin);
    }
  });

  test(`(1c) warm: on the planks, the plank on end and the bark the lantern's light alone holds more red than green and more green than blue, each step by at least ${RULED.overRoundingLeast} times its rounding`, () => {
    const rows = {};
    const held = [];
    for (const name of ['first', 'second']) {
      rows[name] = {};
      for (const surface of Object.keys(SURFACES)) {
        const pixels = pixelsOn(name, surface);
        if (!pixels.length) { rows[name][surface] = { pixels: 0 }; continue; }
        const [lit, out] = [light('shipped', name), light('out', name)];
        const sums = [0, 0, 0];
        for (const { i } of pixels) for (let c = 0; c < 3; c += 1) sums[c] += lit[3 * i + c] - out[3 * i + c];
        // Each colour's sum is rounded in two frames, a twelfth of a step squared a pixel in each; a step between two colours holds two sums.
        const rounding = Math.sqrt((4 * pixels.length) / 12);
        rows[name][surface] = { pixels: pixels.length, redMean: round(sums[0] / pixels.length, 3), greenMean: round(sums[1] / pixels.length, 3), blueMean: round(sums[2] / pixels.length, 3), redOverGreen: round(sums[0] / sums[1], 3), greenOverBlue: round(sums[1] / sums[2], 3), redLessGreenOverRounding: round((sums[0] - sums[1]) / rounding, 1), greenLessBlueOverRounding: round((sums[1] - sums[2]) / rounding, 1) };
        if (THREE.includes(surface)) held.push([`${name}, ${surface}`, rows[name][surface]]);
      }
    }
    numbers.warm = {
      note: 'The view of the light with the group lantern alone, less the same frame with the lantern out, colour by colour, as means of 255 over a surface\'s pixels; a step between two colours is held against the rounding of the frames to whole bytes. The look\'s colour of the lantern is in linear light; the frame\'s bytes are as the page writes them.',
      bound: { overRoundingLeast: RULED.overRoundingLeast }, lookColour: LOOK.lightGroups[LANTERN].colour, ...rows,
    };
    console.log(`boardwalk light, (1c) warm: ${JSON.stringify(numbers.warm)}`);
    for (const [what, row] of held) {
      expect(row.redLessGreenOverRounding, `${what}: red over green, in roundings`).toBeGreaterThanOrEqual(RULED.overRoundingLeast);
      expect(row.greenLessBlueOverRounding, `${what}: green over blue, in roundings`).toBeGreaterThanOrEqual(RULED.overRoundingLeast);
    }
  });

  test(`the bytes turned back are the light: on the planks the lantern's light alone, turned back by the inverse of the display's curve, holds the lantern's own colour, red over green ${round(LOOK.lightGroups[LANTERN].colour[0] / LOOK.lightGroups[LANTERN].colour[1], 3)} and green over blue ${round(LOOK.lightGroups[LANTERN].colour[1] / LOOK.lightGroups[LANTERN].colour[2], 3)}, each within ${RULED.colourWithin01 * 100} in 100 of it`, () => {
    const colour = LOOK.lightGroups[LANTERN].colour;
    const lawOf = { redOverGreen: colour[0] / colour[1], greenOverBlue: colour[1] / colour[2] };
    const rows = {};
    for (const name of ['first', 'second']) {
      rows[name] = {};
      const pixels = pixelsOn(name, 'planks');
      for (const [site, dark] of [['shipped', 'out'], ['clear', 'out']]) {
        const [lit, out] = [light(site, name), light(dark, name)];
        const [litLight, outLight] = [inLight(lit), inLight(out)];
        const bytes = [0, 0, 0]; const sums = [0, 0, 0]; const vary = [0, 0, 0]; const least = [255, 255, 255]; const power = [0, 0, 0];
        for (const { i } of pixels) for (let c = 0; c < 3; c += 1) {
          bytes[c] += lit[3 * i + c] - out[3 * i + c];
          sums[c] += litLight.light[3 * i + c] - outLight.light[3 * i + c];
          vary[c] += (STEP_OF[lit[3 * i + c]] ** 2 + STEP_OF[out[3 * i + c]] ** 2) / 12;
          power[c] += POWER_OF[lit[3 * i + c]] - POWER_OF[out[3 * i + c]];
          if (lit[3 * i + c] < least[c]) least[c] = lit[3 * i + c];
        }
        // What the rounding of the frames to whole bytes alone can move each ratio by: its standard deviation.
        const roundingOfRatio = (a, b) => (sums[a] / sums[b]) * Math.sqrt(vary[a] / sums[a] ** 2 + vary[b] / sums[b] ** 2);
        // One whole byte on a colour's middle pixel, as a share of that colour's light: what one step of the frame can hold back.
        const middle = [0, 1, 2].map((c) => Math.round(bytes[c] / pixels.length));
        const oneByteShare = middle.map((byte) => STEP_OF[byte] / LIGHT_OF[byte]);
        rows[name][site] = {
          pixels: pixels.length,
          asDrawn: { redMean: round(bytes[0] / pixels.length, 3), greenMean: round(bytes[1] / pixels.length, 3), blueMean: round(bytes[2] / pixels.length, 3), redOverGreen: round(bytes[0] / bytes[1]), greenOverBlue: round(bytes[1] / bytes[2]) },
          inLight: { redMean: round(sums[0] / pixels.length, 4), greenMean: round(sums[1] / pixels.length, 4), blueMean: round(sums[2] / pixels.length, 4), redOverGreen: round(sums[0] / sums[1]), greenOverBlue: round(sums[1] / sums[2]) },
          fromTheLookAsAShare: { redOverGreen: round(sums[0] / sums[1] / lawOf.redOverGreen - 1, 5), greenOverBlue: round(sums[1] / sums[2] / lawOf.greenOverBlue - 1, 5) },
          byAPlainPowerOf2Point2NotHeld: { redOverGreen: round(power[0] / power[1]), greenOverBlue: round(power[1] / power[2]), fromTheLookAsAShare: [round(power[0] / power[1] / lawOf.redOverGreen - 1, 5), round(power[1] / power[2] / lawOf.greenOverBlue - 1, 5)] },
          roundingOfTheRatios: { redOverGreen: round(roundingOfRatio(0, 1), 6), greenOverBlue: round(roundingOfRatio(1, 2), 6) },
          leastByteLit: least, oneByteOnTheMiddlePixelAsAShareOfItsLight: oneByteShare.map((n) => round(n)),
        };
      }
    }
    numbers.turnedBack = {
      note: 'The view of the light with the group lantern alone, less the same frame with the lantern out, summed colour by colour over the planks\' pixels: as the bytes are drawn, and turned back to light by the inverse of the display\'s curve (of 255). The look\'s colour of the lantern is in light: turned back, the ratios of the sums are the look\'s own. `shipped` carries the glow of the air, which bears the same colour; `clear` is the build with fogScatter 0.',
      bound: { colourWithin01: RULED.colourWithin01 }, lookColour: colour, lookRedOverGreen: round(lawOf.redOverGreen), lookGreenOverBlue: round(lawOf.greenOverBlue), ...rows,
    };
    console.log(`boardwalk light, the bytes turned back are the light: ${JSON.stringify(numbers.turnedBack)}`);
    for (const name of Object.keys(rows)) for (const site of Object.keys(rows[name])) {
      const row = rows[name][site];
      expect(Math.abs(row.fromTheLookAsAShare.redOverGreen), `${name}, ${site}: red over green, turned back, from the look's ${round(lawOf.redOverGreen, 3)}, as a share of it`).toBeLessThanOrEqual(RULED.colourWithin01);
      expect(Math.abs(row.fromTheLookAsAShare.greenOverBlue), `${name}, ${site}: green over blue, turned back, from the look's ${round(lawOf.greenOverBlue, 3)}, as a share of it`).toBeLessThanOrEqual(RULED.colourWithin01);
      // What cannot be tuned: the bytes as drawn do NOT hold the look's ratios; the curve is there to be turned back.
      expect(Math.abs(row.asDrawn.redOverGreen / lawOf.redOverGreen - 1), `${name}, ${site}: red over green as the bytes are drawn stands off the look's`).toBeGreaterThan(RULED.colourWithin01);
    }
  });

  test(`(2) the pool moves with the hand, on the planks: between the take's two frames the pool's middle moves the way the hand moves, within ${RULED.poolWithinM} m of the hand's move along it, across it and as one distance on the planks, and each pool's middle stands within ${RULED.poolWithinM} m of the foot of the flame along the hand's move`, () => {
    const { pixels, cells } = cellsOfTake('planks');
    const hand = handMove();
    const lamp = { reachM: LOOK.lightGroups[LANTERN].reachM, leastM: LOOK.lightGroups[LANTERN].leastM };
    // The level the walk stands at: where the last run's own points lie under the walker, the middle one of their heights. The law is
    // fitted with both flames at one height over it, and each cell stands in it at its own point: a plank that lies higher is nearer its flame.
    const level = faceOf(readFileSync(join(FOLDER, fileOf('boardwalk.boardwalk-last-run-to-the-break'))), 1, { min: [-1, -0.75, STOP.feet[2] - 0.7], max: [1, -0.6, STOP.feet[2] + 0.7] });
    const face = { axis: 1, at: level.at, side: 1 };
    const distanceM = hand.first[1] - face.at;
    const walls = [['sheetsAsShipped', 'first', 'second'], ['sheetsLaidFlat', 'flatFirst', 'flatSecond']];
    // THE FLOOR OF A CELL (the lead's mail DB-11, row 2): a cell is read where it holds at least half the pixels of
    // the surface's middle cell. A crumb of a few pixels at an edge is a reading at the pixel's scale among cells
    // of 0.05 m; the frames are bright, and the rounding alone drops none of them. The cells dropped are counted.
    const pixelsOfCells = cells.map((cell) => cell.pixels).sort((x, y) => x - y);
    const middlePixels = pixelsOfCells[pixelsOfCells.length >> 1];
    const floorPixels = middlePixels / 2;
    const underTheFloor = cells.filter((cell) => cell.pixels < floorPixels).length;
    const readOf = (way, reading, a, b) => readingOf(cells, way, reading).filter((cell) => cell.pixels >= floorPixels && steady(cell, a, b));
    // The cells read, printed before they are held: at least half of the planks' cells, in the way that is held, in each reading and with each sheet.
    const cellsRead = Object.fromEntries(Object.keys(WAYS).map((way) => [way, Object.fromEntries(Object.keys(READINGS).map((reading) => [reading, Object.fromEntries(walls.map(([wall, a, b]) => [wall, readOf(way, reading, a, b).length]))]))]));
    console.log(`boardwalk light, (2) the planks, the cells read: ${JSON.stringify({ cells: cells.length, halfOfTheCells: cells.length / 2, middleCellPixels: middlePixels, floorPixels, cellsUnderTheFloor: underTheFloor, cellsRead })}`);
    for (const reading of Object.keys(READINGS)) for (const [wall] of walls) expect(cellsRead[HELD][reading][wall], `${HELD}, ${reading}, ${wall}: the cells read, of ${cells.length} cells of the planks`).toBeGreaterThanOrEqual(cells.length / 2);
    // How far the planks' own faces lie from level, over the cells read in the way that is held: the parts of their normals across and along the walk.
    const tiltOf = (list) => { const [x, z] = [spreadOf(list.map((cell) => cell.normal[0])), spreadOf(list.map((cell) => cell.normal[2]))]; return { cells: list.length, acrossLeast: round(Math.min(...list.map((cell) => cell.normal[0])), 3), acrossMost: round(Math.max(...list.map((cell) => cell.normal[0])), 3), acrossSpread: round(x.rms), alongLeast: round(Math.min(...list.map((cell) => cell.normal[2])), 3), alongMost: round(Math.max(...list.map((cell) => cell.normal[2])), 3), alongSpread: round(z.rms) }; };
    const tilt = tiltOf(readOf(HELD, 'lanternOnly', 'first', 'second'));
    const heights = cells.map((cell) => cell.point[1]).sort((x, y) => x - y);
    const rows = {};
    let exact = null;
    const fitted = (read, start) => {
      const pools = poolsOf(read, face, distanceM, lamp, start);
      const move = [0, 1, 2].map((k) => pools.second[k] - pools.first[k]);
      const against = moveAgainst(move, hand.move);
      const acrossM = Math.sqrt(Math.max(against.lengthM ** 2 - against.along ** 2, 0));
      const fromHandM = Math.hypot(move[0] - hand.move[0], move[2] - hand.move[2]);
      // A pool's middle against the foot of its flame: along the hand's move, and across it on the planks.
      const off = (pool, flame) => { const d = [pool[0] - flame[0], 0, pool[2] - flame[2]]; const along = d[0] * hand.along[0] + d[2] * hand.along[2]; return { alongM: along, acrossM: Math.sqrt(Math.max(d[0] ** 2 + d[2] ** 2 - along ** 2, 0)) }; };
      const [footFirst, footSecond] = [off(pools.first, hand.first), off(pools.second, hand.second)];
      return {
        exact: { alongM: against.along, acrossM, fromHandM, handM: against.handM, footFirst, footSecond },
        row: {
          poolFirst: rounded(pools.first), poolSecond: rounded(pools.second), poolMove: rounded(move), poolMoveM: round(against.lengthM, 3), poolMoveOverHandMove: round(against.ratio, 3),
          cosineToHandMove: round(against.cosine, 5), alongHandMoveM: round(against.along, 3), acrossHandMoveM: round(acrossM, 3), poolMoveFromHandMoveM: round(fromHandM, 3),
          firstPoolFromFlameFootAlongM: round(footFirst.alongM, 3), firstPoolFromFlameFootAcrossM: round(footFirst.acrossM, 3), secondPoolFromFlameFootAlongM: round(footSecond.alongM, 3), secondPoolFromFlameFootAcrossM: round(footSecond.acrossM, 3),
          unexplained: round(pools.residual), strengthLog: round(pools.strength), steps: pools.steps,
        },
      };
    };
    for (const way of Object.keys(WAYS)) {
      rows[way] = {};
      for (const reading of Object.keys(READINGS)) {
        rows[way][reading] = {};
        for (const [wall, a, b] of walls) {
          const read = readOf(way, reading, a, b).map((cell) => ({ point: cell.point, normal: cell.normal, g: Math.log(cell.sums[b] / cell.sums[a]) }));
          if (read.length <= 4) { rows[way][reading][wall] = { cellsRead: read.length, cells: cells.length }; continue; }
          // The search starts with both flames over the middle of the cells read: it is told nothing of the hand.
          const start = [0, 1, 2].map((k) => read.reduce((sum, cell) => sum + cell.point[k], 0) / read.length);
          // THE LAW WITH EACH CELL'S OWN NORMAL (DB-11, row 1): held. The law of one flat level face, on the same cells: printed.
          const own = fitted(read, start);
          const flat = fitted(read.map(({ point, g }) => ({ point, g })), start);
          if (way === HELD && reading === 'lanternOnly' && wall === 'sheetsAsShipped') exact = own.exact;
          const g = spreadOf(read.map((cell) => cell.g));
          rows[way][reading][wall] = { cellsRead: read.length, cells: cells.length, spreadOfTheLogRatio: round(g.rms), meanOfTheLogRatio: round(g.mean), ...own.row, byTheLawOfOneFlatFaceNotHeld: flat.row };
        }
      }
    }
    numbers.poolMoves = {
      note: 'The frames are the view of the light with the group lantern alone. A pool\'s middle is the foot of the flame that the law of a matte face fits to the ratio of the two frames (tests/world/dark-bay-core.mjs, poolsOf), each cell read at its own point with its own normal, the mean of the made files\' normals over its pixels: the planks are no one flat face, each lies a little its own way (tiltOfThePlanksOwnFaces). The same fit by the law of one flat level face is printed beside it (byTheLawOfOneFlatFaceNotHeld). The pool\'s middle is held beside the foot of the flame itself, along the hand\'s move only. A cell is read where it holds at least half the pixels of the planks\' middle cell (floorPixels); the cells under that floor are counted. Outside the lantern\'s least distance is 3 m: within it the light does not fall with the distance, and the pool is the turn of the planks from the flame alone. The four ways: the bytes turned back to light or as drawn; the builds whose air turns none of the lantern\'s light toward the eye (fogScatter 0 in the build\'s memory alone) or the site as it ships. `held` names the way the bounds are held in; the other three are printed. `lanternOnly` is read with the same frames with the lantern out taken off, `asDrawn` without; `sheetsLaidFlat` is the same reading on the planks with their normal sheet laid flat.',
      bound: { poolWithinM: RULED.poolWithinM }, held: [HELD, 'lanternOnly', 'sheetsAsShipped'], walkerHead: drawn.shipped['first-plain'].head, frames: [FRAMES_OF.first, FRAMES_OF.second], ticks: [drawn.shipped['first-plain'].tick, drawn.shipped['second-plain'].tick],
      flameFirst: rounded(hand.first), flameSecond: rounded(hand.second), handMove: rounded(hand.move), handMoveM: round(hand.lengthM, 3),
      walkLevelY: round(level.at), walkLevelPoints: level.points, flameOverTheWalkLevelM: round(distanceM, 3), cellM: CELL_M, planksPixels: pixels, middleCellPixels: middlePixels, floorPixels, cellsUnderTheFloor: underTheFloor, cellsRead, tiltOfThePlanksOwnFaces: tilt, heightOfThePlanksCells: { least: round(heights[0], 3), middle: round(heights[heights.length >> 1], 3), most: round(heights[heights.length - 1], 3) },
      ...rows,
    };
    console.log(`boardwalk light, (2) the pool moves with the hand, on the planks: ${JSON.stringify(numbers.poolMoves)}`);
    expect(exact, 'the planks: cells to read in the way that is held').toBeTruthy();
    // What cannot be tuned: the pool's middle moves the way the hand moves, not against it and not across it alone.
    expect(exact.alongM).toBeGreaterThan(0);
    // The lead's bounds, on the lantern's light alone on the planks, in the way that is held.
    expect(Math.abs(exact.alongM - exact.handM), 'the pool\'s move along the hand\'s move, against the hand\'s move, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
    expect(exact.acrossM, 'the pool\'s move across the hand\'s move, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
    expect(exact.fromHandM, 'the distance between the pool\'s move and the hand\'s move, both on the planks, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
    expect(Math.abs(exact.footFirst.alongM), 'the first pool\'s middle from the foot of the flame, along the hand\'s move, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
    expect(Math.abs(exact.footSecond.alongM), 'the second pool\'s middle from the foot of the flame, along the hand\'s move, in metres').toBeLessThanOrEqual(RULED.poolWithinM);
  });

  test(`(2) the pool moves with the hand, on the plank on end and on the bark: over the cells of each, the lantern's light in the second frame over the first rises along the hand's move, its slope over 0 by at least ${RULED.overRoundingLeast} times its rounding`, () => {
    const hand = handMove();
    const rows = {};
    for (const surface of ['onEnd', 'bark', 'posts']) {
      const { pixels, cells } = cellsOfTake(surface);
      rows[surface] = { pixels, cells: cells.length };
      for (const way of Object.keys(WAYS)) {
        rows[surface][way] = {};
        for (const reading of Object.keys(READINGS)) {
          const read = readingOf(cells, way, reading).filter((cell) => steady(cell, 'first', 'second')).map((cell) => ({ point: cell.point, g: Math.log(cell.sums.second / cell.sums.first), rounding: roundingOfLog(cell, 'first', 'second') }));
          if (read.length < 3) { rows[surface][way][reading] = { cellsRead: read.length }; continue; }
          const slope = slopeOf(read, hand.along);
          const g = spreadOf(read.map((cell) => cell.g));
          rows[surface][way][reading] = { cellsRead: read.length, slopeAMetre: round(slope.slope), rounding: round(slope.rounding, 5), slopeOverRounding: round(slope.slope / slope.rounding, 1), reachAlongTheMoveM: round(slope.spanM, 3), meanOfTheLogRatio: round(g.mean), spreadOfTheLogRatio: round(g.rms) };
        }
      }
    }
    numbers.lightRises = {
      note: 'Over the cells of a surface that is no flat level face: the logarithm of the lantern\'s light in the second frame over the first, and its slope along the hand\'s move by least squares (tests/world/dark-bay-core.mjs, slopeOf): the light grows where the hand goes. The four ways: the bytes turned back to light or as drawn; the builds whose air turns none of the lantern\'s light toward the eye or the site as it ships. `held` names the way that is held; the other three, `asDrawn` and the snapped posts are printed. `lanternOnly` is read with the same frames with the lantern out taken off.',
      bound: { overRoundingLeast: RULED.overRoundingLeast }, held: [HELD, 'lanternOnly'], handMove: rounded(hand.move), cellM: CELL_M, ...rows,
    };
    console.log(`boardwalk light, (2) the light rises along the hand's move: ${JSON.stringify(numbers.lightRises)}`);
    for (const surface of ['onEnd', 'bark']) {
      const row = rows[surface][HELD].lanternOnly;
      // The cells read are at least half of the surface's cells, as in the dark bay.
      expect(row.cellsRead, `${surface}: the cells read, of ${rows[surface].cells} cells`).toBeGreaterThanOrEqual(rows[surface].cells / 2);
      expect(row.slopeAMetre, `${surface}: the slope along the hand's move`).toBeGreaterThan(0);
      expect(row.slopeOverRounding, `${surface}: the slope over its rounding`).toBeGreaterThanOrEqual(RULED.overRoundingLeast);
    }
  });

  test(`(3) the shading follows the normal maps: by single pixels the relief's part of the lantern's light spreads at least ${RULED.reliefLeast.bark} on the bark and ${RULED.reliefLeast.planks} on the plank wood in each frame, each at least ${RULED.overRoundingLeast} times the rounding of single pixels; its turn with the hand stands at least ${RULED.overRoundingLeast} times its rounding, on the bark by single pixels and on the planks by whole cells; and on the walker's main hand, whose sheets are the same in both builds, the same reading stays under a third of the smaller bound`, () => {
    const rows = {};
    const exact = {};
    const turnByCells = {};
    for (const surface of ['bark', 'planks', 'onEnd', 'posts']) {
      const { pixels, cells } = cellsOfTake(surface);
      rows[surface] = { pixels, cells: cells.length };
      const steadyOf = (way, reading) => readingOf(cells, way, reading).filter((cell) => steady(cell, 'first', 'flatFirst') && steady(cell, 'second', 'flatSecond'));
      // The floor of a whole cell, as in (2) (DB-11, row 2): at least half the pixels of the surface's middle cell.
      const pixelsOfCells = cells.map((cell) => cell.pixels).sort((x, y) => x - y);
      const floorPixels = pixelsOfCells[pixelsOfCells.length >> 1] / 2;
      rows[surface].middleCellPixels = pixelsOfCells[pixelsOfCells.length >> 1]; rows[surface].floorPixels = floorPixels; rows[surface].cellsUnderTheFloor = cells.filter((cell) => cell.pixels < floorPixels).length;
      for (const way of Object.keys(WAYS)) {
        rows[surface][way] = {};
        for (const reading of Object.keys(READINGS)) {
          const read = steadyOf(way, reading);
          if (read.length < 3) { rows[surface][way][reading] = { cellsRead: read.length }; continue; }
          // The relief's part of the shading, cell by cell: the logarithm of the light on the surface as it ships over
          // the light on the same surface with its normal sheet laid flat. A sheet that bent nothing gives 0 in every cell.
          const reliefFirst = read.map((cell) => Math.log(cell.sums.first / cell.sums.flatFirst));
          const reliefSecond = read.map((cell) => Math.log(cell.sums.second / cell.sums.flatSecond));
          // How the relief's part turns as the flame moves: a shade painted on, or lit from one fixed side, gives 0.
          const turn = reliefFirst.map((r, i) => reliefSecond[i] - r);
          const [a, b, t] = [spreadOf(reliefFirst), spreadOf(reliefSecond), spreadOf(turn)];
          const rootMean = (of) => Math.sqrt(read.reduce((sum, cell) => sum + of(cell), 0) / read.length);
          const roundingFirst = rootMean((cell) => roundingOfLog(cell, 'first', 'flatFirst') ** 2);
          const roundingSecond = rootMean((cell) => roundingOfLog(cell, 'second', 'flatSecond') ** 2);
          const roundingTurn = Math.hypot(roundingFirst, roundingSecond);
          let together = 0;
          reliefFirst.forEach((r, i) => { together += (r - a.mean) * (reliefSecond[i] - b.mean); });
          const pixelsOfACell = read.map((cell) => cell.pixels).sort((x, y) => x - y);
          rows[surface][way][reading] = {
            cellsRead: read.length, pixelsOfACellLeast: pixelsOfACell[0], pixelsOfACellMiddle: pixelsOfACell[pixelsOfACell.length >> 1],
            reliefFirst: round(a.rms), reliefFirstMean: round(a.mean), roundingFirst: round(roundingFirst), reliefFirstOverRounding: round(a.rms / roundingFirst, 1),
            reliefSecond: round(b.rms), reliefSecondMean: round(b.mean), roundingSecond: round(roundingSecond), reliefSecondOverRounding: round(b.rms / roundingSecond, 1),
            turn: round(t.rms), turnMean: round(t.mean), roundingTurn: round(roundingTurn), turnOverRounding: round(t.rms / roundingTurn, 1),
            reliefFirstWithSecond: round(together / read.length / (a.rms * b.rms), 3),
          };
          // The same over the whole cells alone, printed: a cell at an edge that holds a few pixels is a reading at the
          // pixel's scale among cells of 0.05 m. By a least count of pixels a cell, and by half the middle cell's.
          const floors = [['halfOfTheMiddleCell', floorPixels], ['100', 100], ['200', 200], ['400', 400]];
          rows[surface][way][reading].onCellsOfAtLeastPixels = Object.fromEntries(floors.map(([name, least]) => {
            const idx = read.map((cell, i) => (cell.pixels >= least ? i : -1)).filter((i) => i >= 0);
            if (idx.length < 3) return [name, { pixelsLeast: least, cellsRead: idx.length }];
            const [f, g2, t2] = [spreadOf(idx.map((i) => reliefFirst[i])), spreadOf(idx.map((i) => reliefSecond[i])), spreadOf(idx.map((i) => turn[i]))];
            const rm = (x, y) => Math.sqrt(idx.reduce((sum, i) => sum + roundingOfLog(read[i], x, y) ** 2, 0) / idx.length);
            const roundingOfTheTurn = Math.hypot(rm('first', 'flatFirst'), rm('second', 'flatSecond'));
            // THE TURN BY WHOLE CELLS (the lead's ruling DB-12, row 2): held on the planks, by the cells of P2.
            if (name === 'halfOfTheMiddleCell' && way === HELD && reading === 'lanternOnly') turnByCells[surface] = { cells: cells.length, cellsRead: idx.length, turn: t2.rms, rounding: roundingOfTheTurn };
            return [name, { pixelsLeast: least, cellsRead: idx.length, reliefFirst: round(f.rms), reliefSecond: round(g2.rms), turn: round(t2.rms), roundingFirst: round(rm('first', 'flatFirst')), roundingSecond: round(rm('second', 'flatSecond')), roundingTurn: round(roundingOfTheTurn), turnOverRounding: round(t2.rms / roundingOfTheTurn, 1) }];
          }));
        }
      }
    }
    // BY SINGLE PIXELS: what is held (DB-11, row 3). Every pixel of the surface that both frames show.
    const flames = { first: handMove().first, second: handMove().second };
    const byPixels = {};
    for (const surface of ['bark', 'planks', 'onEnd', 'posts']) {
      const pixels = pixelsOn('first', surface, 'second');
      byPixels[surface] = { pixels: pixels.length };
      for (const way of Object.keys(WAYS)) {
        byPixels[surface][way] = {};
        for (const reading of Object.keys(READINGS)) {
          const read = reliefOfPixels(pixels, way, reading);
          const all = spreadOfRelief(read);
          // In three bands of slant, printed (DB-11, row 6): does the relief grow where the light falls flatter on the made
          // face? Each frame's relief in the bands of the slant to its own flame.
          const bySlant = Object.fromEntries(SLANTS.map(([name, from, to]) => [name, Object.fromEntries(['first', 'second'].map((frame) => {
            const band = read.filter((row) => { const slant = slantOf(row, flames[frame]); return slant >= from && slant < to; });
            if (band.length < 3) return [frame, { pixelsRead: band.length }];
            const spread = spreadOf(band.map((row) => row[frame]));
            const rounding = Math.sqrt(band.reduce((sum, row) => sum + row[`${frame}Var`], 0) / band.length);
            return [frame, { pixelsRead: band.length, relief: round(spread.rms), rounding: round(rounding), reliefLessRounding: round(Math.sqrt(Math.max(spread.rms ** 2 - rounding ** 2, 0))) }];
          }))]));
          byPixels[surface][way][reading] = { pixelsNotRead: pixels.length - read.length, ...printedRelief(all), bySlantOfTheMadeFaceToTheFlame: bySlant };
          if (way === HELD && reading === 'lanternOnly') exact[surface] = { ...all, pixels: pixels.length };
        }
      }
    }
    // THE CONTROL (DB-11, row 5): the same reading on a surface whose sheets are the same in both builds.
    const controlOf = controlPixels();
    const control = { part: CONTROL_PART, pixels: controlOf.length };
    const controlExact = {};
    // Each frame by itself: the hand stands still and the flame moves, so the lantern lights less of it in the second.
    for (const way of Object.keys(WAYS)) {
      control[way] = {};
      for (const reading of Object.keys(READINGS)) {
        control[way][reading] = {};
        for (const frame of ['first', 'second']) {
          const read = reliefOfPixels(controlOf, way, reading, [frame]);
          const spread = read.length ? spreadOf(read.map((row) => row[frame])) : { rms: NaN, mean: NaN };
          const rounding = read.length ? Math.sqrt(read.reduce((sum, row) => sum + row[`${frame}Var`], 0) / read.length) : NaN;
          control[way][reading][frame] = { pixelsRead: read.length, pixelsNotRead: controlOf.length - read.length, relief: round(spread.rms, 6), reliefMean: round(spread.mean, 6), roundingOfASinglePixel: round(rounding) };
          if (way === HELD && reading === 'lanternOnly') controlExact[frame] = { pixelsRead: read.length, relief: spread.rms };
        }
      }
    }
    let controlDiffer = 0;
    for (const { i } of controlOf) if (colourAt(light('clear', 'first'), i) !== colourAt(light('flatClear', 'first'), i) || colourAt(light('clear', 'second'), i) !== colourAt(light('flatClear', 'second'), i)) controlDiffer += 1;
    control.pixelsTheFlatSheetsChange = controlDiffer;
    // The whole frames: how many pixels the two flat sheets change at all.
    let differ = 0;
    const [shipped, flat] = [light('shipped', 'first'), light('flat', 'first')];
    for (let i = 0; i < SIZE.width * SIZE.height; i += 1) if (colourAt(shipped, i) !== colourAt(flat, i)) differ += 1;
    numbers.shadingFollows = {
      note: 'relief and turn are spreads (the root of the mean square about the mean) of a logarithm of a ratio of light (0.1 is about 10 in 100): relief, of the surface as it ships over the same with its normal sheet laid flat; turn, of the second frame\'s relief less the first\'s. `rounding` is what the rounding of the frames to whole bytes alone can give. bySinglePixels: over every pixel of the surface that both frames show, no cells and no floor (the lead\'s mail DB-11, row 3: the bounds were grounded on a change at a point, and one pixel is the nearest thing to a point the frame holds); HELD there: the relief of the bark and of the planks in each frame, against its bound and against 3 times the rounding of single pixels, and the bark\'s turn. byWholeCellsNotHeld: the same over cells of 0.05 m, printed so that the change of the measure is on the record: by whole cells the relief reads far less (onCellsOfAtLeastPixels; halfOfTheMiddleCell is the floor of (2)). One row of it IS held, on the lead\'s ruling DB-12, row 2: the planks\' turn, by the cells of at least half the middle cell\'s pixels (heldTurnOfThePlanksByWholeCells), since at the pixel it reads under 3 times the rounding of single pixels (bySinglePixels.planks, turnOverRounding). control: the same reading by single pixels on the walker\'s main hand, whose sheets are the same in both builds, held under a third of the smaller bound. bySlantOfTheMadeFaceToTheFlame: each frame\'s relief by single pixels in three bands of the angle between the made face\'s normal and the way to that frame\'s flame, printed and not held. The four ways: the bytes turned back to light or as drawn; the builds whose air turns none of the lantern\'s light toward the eye or the site as it ships. `held` names the way that is held; the other three, `asDrawn`, the plank on end and the snapped posts are printed. `lanternOnly` is read with the same frames with the lantern out taken off. What it does NOT hold: that the relief seen is the sheet\'s own picture; it holds that relief shading is there and turns with the flame.',
      bound: { overRoundingLeast: RULED.overRoundingLeast, reliefLeast: RULED.reliefLeast }, held: [HELD, 'lanternOnly'], cellM: CELL_M, ticks: [drawn.shipped['first-plain'].tick, drawn.shipped['second-plain'].tick], pixelsTheFlatSheetsChange: differ,
      heldTurnOfThePlanksByWholeCells: turnByCells.planks ? { cells: turnByCells.planks.cells, cellsRead: turnByCells.planks.cellsRead, turn: round(turnByCells.planks.turn), rounding: round(turnByCells.planks.rounding, 5), turnOverRounding: round(turnByCells.planks.turn / turnByCells.planks.rounding, 2) } : null,
      controlMost: round(RULED.controlShareOfBoundMost * Math.min(...Object.values(RULED.reliefLeast)), 4), bySinglePixels: byPixels, control, byWholeCellsNotHeld: rows,
    };
    console.log(`boardwalk light, (3) the shading follows the normal maps: ${JSON.stringify(numbers.shadingFollows)}`);
    for (const surface of ['bark', 'planks']) {
      const row = exact[surface];
      expect(row?.first, `${surface}: pixels to read`).toBeDefined();
      // The pixels read are at least half of the surface's pixels: the half row of the dark bay, on pixels.
      expect(row.pixelsRead, `${surface}: the pixels read, of ${row.pixels} pixels`).toBeGreaterThanOrEqual(row.pixels / 2);
      expect(row.first / row.roundingFirst, `${surface}: the relief's spread in the first frame, over the rounding of single pixels`).toBeGreaterThanOrEqual(RULED.overRoundingLeast);
      expect(row.second / row.roundingSecond, `${surface}: the relief's spread in the second frame, over the rounding of single pixels`).toBeGreaterThanOrEqual(RULED.overRoundingLeast);
      expect(row.first, `${surface}: the relief's spread in the first frame`).toBeGreaterThanOrEqual(RULED.reliefLeast[surface]);
      expect(row.second, `${surface}: the relief's spread in the second frame`).toBeGreaterThanOrEqual(RULED.reliefLeast[surface]);
    }
    // THE TURN WITH THE HAND. On the bark: by single pixels. On the planks: BY WHOLE CELLS (the lead's ruling DB-12,
    // row 2, which stands in the place of DB-11, row 3, for this row alone). At the pixel the planks' turn reads
    // under 3 times the rounding of single pixels (printed: bySinglePixels.planks, turnOverRounding): the row asks
    // only that the turn is no noise, and a single pixel cannot show a number the size of its own rounding.
    expect(exact.bark.turn / exact.bark.roundingTurn, 'bark: the spread of the relief\'s turn with the hand, over the rounding of single pixels').toBeGreaterThanOrEqual(RULED.overRoundingLeast);
    const turn = turnByCells.planks;
    expect(turn, 'planks: whole cells to read the turn by').toBeTruthy();
    expect(turn.cellsRead, `planks: the whole cells read, of ${turn.cells} cells`).toBeGreaterThanOrEqual(turn.cells / 2);
    expect(turn.turn / turn.rounding, 'planks: by whole cells, the spread of the relief\'s turn with the hand, over its rounding').toBeGreaterThanOrEqual(RULED.overRoundingLeast);
    // The control: the same reading where the sheets are the same in both builds is no noise of the builds.
    const controlMost = RULED.controlShareOfBoundMost * Math.min(...Object.values(RULED.reliefLeast));
    expect(control.pixels, `the pixels of ${CONTROL_PART} in the frames`).toBeGreaterThan(0);
    expect(controlExact.first.pixelsRead, `${CONTROL_PART}: the pixels read in the first frame, of ${control.pixels}`).toBeGreaterThanOrEqual(control.pixels / 2);
    for (const frame of ['first', 'second']) {
      expect(controlExact[frame].pixelsRead, `${CONTROL_PART}: the pixels read in the ${frame} frame`).toBeGreaterThan(0);
      expect(controlExact[frame].relief, `${CONTROL_PART}: the same reading by single pixels in the ${frame} frame, on sheets that are the same in both builds`).toBeLessThan(controlMost);
    }
  });

  test('(4) a tripwire for sheets, images and unwraps, and no proof that no light is baked: the boardwalk\'s table names no kind of sheet but colour, normal and height, and the cut-out mask alpha on the rows vine-leaf and hanging-moss alone; no made file of the unit holds an image, a sheet or a second unwrap; every part\'s made file is read, and every made file of the folder is named by one of the folder\'s tables', () => {
    // Where a baked sheet would stand: a map baked to a model's own unwrap cannot tile and stays inside the model's
    // file (src/world/maps.ts), as an image of the file laid by an unwrap of its own; a sheet beside the files is
    // named in the unit's table by its kind. The day one of these arrives on the boardwalk, read whether it holds
    // light: if it does, live light meets baked light there, and a measure across that join is owed in this file.
    // What it does not read: light in the points' colours, in another table, as a glow number or in code; and the
    // shade painted into the colour sheets (this file's head, (4)).
    const files = TABLE.parts.map((part) => part.file);
    const found = [];
    const read = [...new Set(files)];
    for (const file of read) {
      const head = headOf(readFileSync(join(FOLDER, file)));
      if (head.images > 0 || head.textures > 0) found.push(`${file} holds ${head.images} image(s) and ${head.textures} sheet(s) of its own`);
      for (const set of head.unwraps) if (set !== 'TEXCOORD_0') found.push(`${file} holds a second unwrap, ${set}`);
    }
    const alphaRows = [];
    for (const [where, rows] of [['maps', TABLE.maps ?? {}], ...Object.entries(TABLE.mapsByFile ?? {}).map(([file, rows]) => [`mapsByFile.${file}`, rows])]) {
      for (const [material, row] of Object.entries(rows)) {
        for (const word of Object.keys(row ?? {})) {
          if (SHEET_WORDS.includes(word) || RECORD_WORDS.includes(word)) continue;
          if (word === 'alpha') { alphaRows.push(`${where}.${material}`); if (where === 'maps' && ALPHA_ROWS.includes(material)) continue; found.push(`${where}.${material} bears alpha and is not one of the rows named for it (${ALPHA_ROWS.join(', ')})`); continue; }
          found.push(`${where}.${material} names a sheet of the kind "${word}"`);
        }
      }
    }
    // Every made file of the folder is named by one of the folder's tables: every file of the folder that is a table with parts is read.
    const tables = readdirSync(FOLDER).filter((name) => name.endsWith('.json')).sort().map((name) => ({ name, table: JSON.parse(readFileSync(join(FOLDER, name), 'utf8')) })).filter(({ table }) => Array.isArray(table?.parts));
    const named = new Set(tables.flatMap(({ table }) => table.parts.map((part) => part.file)));
    const inFolder = readdirSync(FOLDER).filter((name) => name.endsWith('.glb')).sort();
    const notNamed = inFolder.filter((name) => !named.has(name));
    // Printed and not held: the pictures of the folder and whether a table of the folder names each.
    const sheetsNamed = new Set(tables.flatMap(({ table }) => [...Object.values(table.maps ?? {}), ...Object.values(table.mapsByFile ?? {}).flatMap((rows) => Object.values(rows))].flatMap((row) => [...SHEET_WORDS.map((word) => row?.[word]), row?.from]).filter((name) => typeof name === 'string')));
    const pictures = readdirSync(FOLDER).filter((name) => name.endsWith('.png')).sort();
    numbers.noSeam = {
      note: 'A tripwire for sheets, images and unwraps, and no proof that no light is baked: light in the points\' colours, in another table, as a glow number or in code is not read, nor is the shade painted into the colour sheets (their furrows are dark in them, by the table\'s own word). The counts are read from the tables and the folder. While `found` and `madeFilesNotNamedByATable` are empty, no baked sheet of the boardwalk is found.',
      table: relative(ROOT, TABLE_FILE).split(sep).join('/'), unit: TABLE.unit, parts: TABLE.parts.length, filesRead: read.length, tablesOfTheFolder: tables.map(({ name, table }) => ({ name, parts: table.parts.length })), madeFilesInTheFolder: inFolder.length, madeFilesNamedByATable: inFolder.length - notNamed.length, madeFilesNotNamedByATable: notNamed,
      rowsOfSheets: Object.keys(TABLE.maps ?? {}).length + Object.keys(TABLE.mapsByFile ?? {}).length, kindsOfSheetAdmitted: SHEET_WORDS, alphaAdmittedOn: ALPHA_ROWS, rowsThatBearAlpha: alphaRows, recordWordsAdmitted: RECORD_WORDS,
      picturesInTheFolder: pictures.length, picturesNoTableNames: pictures.filter((name) => !sheetsNamed.has(name)), found,
    };
    console.log(`boardwalk light, (4) the tripwire for sheets: ${JSON.stringify(numbers.noSeam)}`);
    expect(files.length).toBeGreaterThan(0);
    expect(read.length, 'the made files read, against the parts the table names').toBe(TABLE.parts.length);
    expect(notNamed, 'made files of the folder that no table of the folder names').toEqual([]);
    expect(found, 'baked light may have arrived on the boardwalk: the fourth measure, no seam where live light meets baked light, is owed').toEqual([]);
  });

  test(`(5) the alligator's eyes shining in it: with the lantern lit the eyes stand brighter than the same pixels with it out, by at least ${RULED.overRoundingLeast} times the rounding, and with it out they stand no brighter than the hide round them`, () => {
    const lit = drawn.shipped['held-plain']; const out = drawn.out['held-plain'];
    // The alligator as the state of the held frame names it, with the bones the page draws it by (src/creatures/alligator/skin.ts), as triangles of the world.
    expect(Array.isArray(lit.animals) && lit.animals.length > 0, 'the state names the alligator').toBe(true);
    expect(out.animals).toEqual(lit.animals);
    const world = makeWorld(readWalkSources(ROOT), gatherSystems());
    const n = alligatorNumbers(world);
    const glb = readFileSync(rootPath(...modelFile(world).split('/')));
    const posed = skinOf(lit.animals[0], n, body);
    const points = posedSkin(readSkin(new Uint8Array(glb)), posed.bones).map((p) => add(posed.pose.p, turned(posed.pose.q, p)));
    const pieces = cornersOf(glb).map((piece) => ({ material: piece.material, points: Float64Array.from(piece.corners.flatMap((corner) => points[piece.from + corner])) }));
    const { all, seen, own, kept } = seenIn('held', [{ key: 'alligator', pieces }]);
    const animal = all.length - 1;
    const of = (material) => { const list = []; for (let i = 0; i < kept.length; i += 1) if (kept[i] && seen.thing[i] === animal && pieces[seen.piece[i]].material === material) list.push({ i, point: [seen.points[3 * i], seen.points[3 * i + 1], seen.points[3 * i + 2]] }); return list; };
    const eyes = of('alligator-eye');
    const middle = eyes.length ? [0, 1, 2].map((k) => eyes.reduce((sum, pixel) => sum + pixel.point[k], 0) / eyes.length) : null;
    const hide = middle ? of('alligator-hide').filter((pixel) => far(pixel.point, middle) <= HIDE_ROUND_M) : [];
    const mean = (frame, list) => list.reduce((sum, { i }) => sum + lumaAt(frame.rgb, i), 0) / list.length;
    const flame = flameOf(lit);
    const row = {
      tick: lit.tick, animal: lit.animals[0], pixelsOfTheAnimalOverTheWater: own[animal].pixels, shareOfThemInItsOwnColour: round(own[animal].share), eyePixels: eyes.length, hidePixelsRoundThem: hide.length,
      eyesMiddle: middle ? rounded(middle) : null, eyesFromTheFlameM: middle ? round(far(middle, flame), 3) : null, reachM: LOOK.lightGroups[LANTERN].reachM,
    };
    if (eyes.length && hide.length) {
      const [eyesLit, eyesOut, hideLit, hideOut] = [mean(lit, eyes), mean(out, eyes), mean(lit, hide), mean(out, hide)];
      Object.assign(row, {
        eyesLitMean: round(eyesLit, 3), eyesOutMean: round(eyesOut, 3), eyesLitLessOut: round(eyesLit - eyesOut, 3), roundingOfTheStep: round(Math.sqrt((2 * ROUNDING_VAR) / eyes.length), 4), eyesLitLessOutOverRounding: round((eyesLit - eyesOut) / Math.sqrt((2 * ROUNDING_VAR) / eyes.length), 1),
        hideLitMean: round(hideLit, 3), hideOutMean: round(hideOut, 3), eyesOverHideOut: round(eyesOut / hideOut), roundingOfEyesOverHideOut: round(Math.sqrt(ROUNDING_VAR * (1 / (eyes.length * eyesOut ** 2) + 1 / (hide.length * hideOut ** 2))), 4), eyesOverHideLit: round(eyesLit / hideLit),
        hideLitLessOut: round(hideLit - hideOut, 3),
      });
    }
    numbers.eyes = {
      note: 'The plain picture of the held frame, brightness of 255: the view of the light draws no eyeshine. The eyes\' pixels are those in which the alligator\'s own eye triangles, posed by the state, are the nearest from the walker\'s head, over the water, and the view of the parts shows the animal\'s colour, lit and out; the hide round them is its hide within hideRoundM of the eyes\' middle. eyesOverHideLit is printed and not held.',
      bound: { overRoundingLeast: RULED.overRoundingLeast, eyePixelsLeast: RULED.eyePixelsLeast, eyesOverHideOutMost: '1 and overRoundingLeast times its rounding' }, hideRoundM: HIDE_ROUND_M, ...row,
    };
    console.log(`boardwalk light, (5) the alligator's eyes: ${JSON.stringify(numbers.eyes)}`);
    // Fewer than 8 pixels: the row stops here, and the count goes to the lead.
    expect(eyes.length, 'the pixels of the alligator\'s eyes in the held frame').toBeGreaterThanOrEqual(RULED.eyePixelsLeast);
    expect(hide.length, 'the pixels of the hide round the eyes').toBeGreaterThan(0);
    expect(row.eyesLitLessOutOverRounding, 'the eyes with the lantern lit less the same with it out, in roundings').toBeGreaterThanOrEqual(RULED.overRoundingLeast);
    expect(row.eyesOverHideOut, 'with the lantern out, the eyes over the hide round them').toBeLessThanOrEqual(1 + RULED.overRoundingLeast * row.roundingOfEyesOverHideOut);
  });

  test('the frames the numbers were made from stand in out/work/boardwalk-light/frames, each with its size and its checksum', () => {
    expect(Object.keys(numbers.frames).length).toBe(Object.values(VIEWS).reduce((sum, views) => sum + Object.values(views).reduce((s, list) => s + list.length + 1, 0), 0));
    for (const [name, frame] of Object.entries(numbers.frames)) {
      expect(frame.sha256, name).toMatch(/^[0-9a-f]{64}$/);
      expect([frame.width, frame.height], name).toEqual([SIZE.width, SIZE.height]);
    }
    console.log(`boardwalk light, the frames: ${JSON.stringify(numbers.frames)}`);
  });
});
