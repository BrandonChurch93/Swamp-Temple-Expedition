# Look's paper before any code: the one function, the blind test, three room cases, three tests by code, and the record

For the helper's note n3647 (8:37 PM MT, Dec 9), point 1, a to e. A paper only: no code is written, nothing is laid, no
picture is drawn or opened, no value of the look moves. Written by look_builder.

- Every line number here is main `c660244ee`'s, read by `git show c660244ee:<file>` (MEASURED). Main does not hold my
  water `4df4761fa` (it is in lead/batch18 alone), so src/world/outside.ts counts differently from my last paper
  (water-plan-lines.md, read at lead/batch18 `383553163`): standInTriangles' reading line 708 here is 768 there; the one
  sheet 1116 to 1127 here is 1181 to 1194 there; the skip 1124 is 1191; the count 1128 is 1195; the shader's normal 339
  is 362, its share 341 is 364, its mix 360 is 383. index.ts, pool.ts and inside.ts are the same file in both.
- The test texts below are written by reading and are NOT RUN (no code before your answer). A name may move by a letter
  when it first runs; each such change is named in the mail of step 2.
- Labels: MEASURED (the tool named), STATED (read or reckoned, not run), UNKNOWN.

## a. The one plain function

- File: `src/world/water-drawn.ts`, a file of its own. Its only import: `import type { Pose, WaterShape } from
  '../core/draw.ts';` (types only: draw.ts 122 to 126, and the pose). No three.js, no page, no other file of the look.
  All its sums are plain arithmetic on numbers.
- Name: `waterDrawnOf`. Beside it the file exports the reader of a sheet it uses itself, `sheetOf`, so that the
  look's own lines read a sheet of either kind through the same reader.

      /** A sheet of water of a list, stand-in or built, by its fields alone. */
      export interface Sheet { is: 'standin' | 'water'; part: string; piece?: string; standIn: boolean; shape: WaterShape; pose: Pose }
      /** By what the look draws a surface for a sheet. */
      export type DrawnBy = 'the open water' | 'its own triangles' | 'the water of a room';
      export interface SheetDrawn { part: string; piece: string | null; built: boolean; by: DrawnBy | null; why: string }
      export interface WaterFacts {
        /** The areas of world/layout.json: the box, and whether the area has a fog (the outside). */
        areas: readonly { bounds: { min: readonly number[]; max: readonly number[] }; outside: boolean }[];
        /** The height of the open swamp's water (index.ts 256). */
        waterY: number;
        /** x and z of the middle of the outside's areas (index.ts 260; outside.ts 1117 to 1119). */
        middle: readonly [number, number];
        /** `water.reachM` and `water.mirrorKeepUnderM` of the look file. */
        reachM: number;
        nearM: number;
      }
      /** A thing of a list as a sheet of water, or null where it is none. It takes anything and reads fields. */
      export function sheetOf(thing: unknown): Sheet | null;
      /** For each sheet of water of a picture's list, in the list's order: by what the look draws a surface for it in
       *  the clean picture seen from `eyes`, or null with the reason. `roomParts`: the parts of the water of the room
       *  the eyes stand in, as src/world/pool.ts finds them (roomSheetsOf); none where the eyes stand outside. */
      export function waterDrawnOf(things: readonly unknown[], eyes: readonly number[], facts: WaterFacts, roomParts?: readonly string[]): SheetDrawn[];

- What it gives, rule by rule (each rule is what the look's drawing does today, MEASURED by the file):
  1. Where the eyes stand: the smallest area whose box holds them (as index.ts 149 to 158), by its own sums.
  2. Eyes in an area of the outside. A sheet's corners are its outline's points turned by the pose and set at the pose's
     place. Every corner within `nearM` of `waterY` and inside the square of `reachM` each way about `middle`: by 'the
     open water' (the look's one sheet covers it; outside.ts 1116 to 1121, the skip at 1124). Every corner within
     `nearM` of `waterY` and one outside the square: null ("at the water line beyond the look's sheet"). No corner
     within `nearM`: by 'its own triangles' (outside.ts 1125; for a built sheet once 708 reads it, laid with the function). Some within and some not: null ("part of it is skipped").
  3. Eyes in a room or in no area: the outside is not drawn (index.ts 318, 328). A sheet whose part stands in
     `roomParts`: by 'the water of a room' (pool.ts 88 to 102 and the hiding at 604 to 614). Every other sheet: null
     ("the eyes stand in a room that does not hold it").
  4. `built` is `standIn === false` of the sheet itself. The function asks nothing else of the kind: a stand-in sheet
     and a built sheet at one place get one answer.
- What it does not answer: the drawer's own views (water, ids, standins and the others) and the view of the light.
  There the look draws no clean sample; the answer is of the clean picture alone.
- Why `roomParts` is handed in and not found inside: which sheets are a room's is found from the sheets' triangles
  (pool.ts 30 to 77, 88 to 131), and the triangles of an outline are the engine's (src/core/standins.ts 147). A twin of
  that under src/world/ would be a second copy of the engine's sums. So the room's rule stays where it stands, and the
  function takes its answer. For a sheet under the open sky, with the eyes in its own area, nothing is handed in: the
  scenes' check calls the function alone, without a page. For a room's flip (later, not now) a scenes' TEST may read
  `roomSheetsOf` and `wetRoomOf` of src/world/pool.ts beside it (the lead's point 2: a test may).
- Who calls it:
  - The hook's member (the engine's, src/core/look-hook.ts): its filling in src/world/index.ts is mine and is one call
    of `waterDrawnOf` for the picture set last, with the room's parts of that picture.
  - The look's own drawing decides by it: index.ts 398 hides the drawer's flat shape of a built sheet only where the
    function names a surface for its part; pool.ts 608 hides a built sheet's flat shape by the same answer.
- The lines of mine that would be laid with it in step 2 (named so that you can strike any):
  - new: src/world/water-drawn.ts (about 70 lines), tests/world/water-drawn.test.ts (the cases below);
  - src/world/index.ts 320 (the key of the list holds built sheets too), 323 (the function's answer is kept for the
    picture), 398 (the hiding above), and the member's filling (about 4 lines);
  - src/world/outside.ts 708 (standInTriangles takes built sheets too, so a built sheet at another height is drawn
    from its own triangles and the look's count at 1128 does not fall); no shader line, no number;
  - src/world/pool.ts 93, 117, 504 (a sheet of either kind, through `sheetOf`), 608 (the hiding);
  - src/world/inside.ts 351 (a built sheet's flat shape wears the look's plain grey in a room as a stand-in sheet does).
  - Not touched: config/look.json, src/world/look.ts, every shader text, every test line that stands today.
  - STATED: while no list holds a built sheet (none does on main), each of these lines gives what it gives today.
- The engine's lines these rest on. I write nothing in src/core/:
  1. The type of a built sheet: `BuiltWater`, `is: 'water'`, in src/core/draw.ts (the plan's section 2; main line 303
     has `StandIn | Words | BuiltModel` alone). My file reads a sheet by its fields from `unknown`, so it compiles on
     main before that type stands; my tests build a built sheet as a plain object.
  2. On the drawer's flat shape of a built sheet: userData `{ part, unit, piece, standIn: false, water: true }` (the
     plan's section 3; src/core/standins.ts, show, 454 to 476). Until it stands no shape carries `water: true`, so my
     lines at index.ts 398, pool.ts 608 and inside.ts 351 lie idle, and only the shapes my tests make by hand carry it.
  3. The member's name and form in src/core/look-hook.ts. UNKNOWN to me. Until you name it I would lay its filling on my
     own LookOut (index.ts 102) as `waterDrawn(): readonly SheetDrawn[]`.

## b to d. The text of the cases (one new file, tests/world/water-drawn.test.ts; no standing test line changes)

The harness, shared by every case:

```ts
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import type { FrameRenderer, SampleContext } from '../../src/core/renderer.ts';
import type { WorldPicture } from '../../src/core/standins.ts';
import { areaAt, areasOf, makeLook } from '../../src/world/index.ts';
import { readLook } from '../../src/world/look.ts';
import { ripples } from '../../src/world/outside.ts';
import { roomSheetsOf, wetRoomOf } from '../../src/world/pool.ts';
import { waterDrawnOf, type WaterFacts } from '../../src/world/water-drawn.ts';

type Solid = { name: string; kind?: string; centre: number[]; size: number[]; turn_y_deg?: number };
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as unknown as Record<string, unknown> & { seed: number; clock: { tickHz: number }; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const layout = read(config.world.layout.path) as { areas: { id: string | number; fog_end_m?: number; bounds: { min: number[]; max: number[] }; solids?: Solid[] }[] };
const lookFile = read(config.look.file);
const look = readLook(lookFile, config.look.lightGroups, layout.areas.map((a) => String(a.id)));
const w = look.water;
const sides = config.engine.standInRoundSidesCount;
const areas = areasOf(layout);
const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
const NO_TURN: [number, number, number, number] = [0, 0, 0, 1];
const unit = 'a unit';
const middle = (a: { bounds: { min: readonly number[]; max: readonly number[] } }) => [0, 1, 2].map((i) => (a.bounds.min[i] + a.bounds.max[i]) / 2);
const pictureOf = (things: unknown[], eyes: number[]): WorldPicture => ({ things, eyes: { p: eyes, q: NO_TURN } }) as unknown as WorldPicture;
// The look's facts for the function, made here apart from the hook: the outside's areas, their water, their middle.
const open = areas.filter((a) => a.outside);
const ends = (i: number) => [Math.min(...open.map((a) => a.bounds.min[i])), Math.max(...open.map((a) => a.bounds.max[i]))];
const swampY = open.find((a) => a.waterY !== null)!.waterY!;
const mid = [(ends(0)[0] + ends(0)[1]) / 2, (ends(2)[0] + ends(2)[1]) / 2] as const;
const factsOf = (reachM = w.reachM): WaterFacts => ({ areas, waterY: swampY, middle: mid, reachM, nearM: w.mirrorKeepUnderM });
// The layout's sheets of water under the open sky, made here apart from the scenes' code: the solid's plan at its top.
const waters = layout.areas.filter((a) => typeof a.fog_end_m === 'number').flatMap((a) => (a.solids ?? []).filter((s) => s.kind === 'water').map((solid) => ({ area: String(a.id), solid })));
const outlineOf = (x: number, z: number): [number, number][] => [[-x, -z], [x, -z], [x, z], [-x, z]];
const sheet = (part: string, built: boolean, half: [number, number], p: number[], depthM: number | null = null) => ({ is: built ? 'water' : 'standin', part, unit, standIn: !built, shape: { kind: 'water', outline: outlineOf(half[0], half[1]), depthM }, pose: { p, q: NO_TURN } });
const sheetFrom = (s: Solid, built: boolean) => sheet(`the part of ${s.name}`, built, [s.size[0] / 2, s.size[2] / 2], [s.centre[0], s.centre[1] + s.size[1] / 2, s.centre[2]]);
const cornersOf = (s: Solid) => outlineOf(s.size[0] / 2, s.size[2] / 2).map(([x, z]) => [s.centre[0] + x, s.centre[2] + z]);
const boardwalk = waters.find((x) => x.solid.name === 'Swamp water, boardwalk')!;
const eyesIn = (id: string) => middle(areas.find((a) => a.id === id)!);
const dryRoom = areas.find((a) => !a.outside && a.waterY === null && areaAt(areas, middle(a))?.id === a.id)!;
/** A flat shape as the drawer keeps one for a thing, with what it carries. */
const flat = (data: Record<string, unknown>) => Object.assign(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial()), { userData: data });
/** The look's own surface of water in what is drawn: the mesh whose material holds the ripples and the mirror. It lies in the look's world itself, so its own flag says whether it is drawn. */
const waterOf = (drawn: THREE.Object3D): THREE.Mesh | null => {
  let found: THREE.Mesh | null = null;
  drawn.traverse((o) => {
    const u = ((o as THREE.Mesh).material as THREE.ShaderMaterial | undefined)?.uniforms;
    if (u && u.uWaves && u.tMirror) found = o as THREE.Mesh;
  });
  return found;
};
interface Seen { target: unknown; planes: number; water: boolean; time: number; waves: number[][]; fresnel: number[]; mirror: unknown; ownCamera: boolean; shown: boolean[]; sheet: number[] }
/** One sample of the clean picture through the hook, on a renderer that draws nothing and writes down what the look hands it at each draw of the look's world. */
const sample = (things: unknown[], eyes: number[], shapes: THREE.Object3D[] = [], seconds = 0, file: unknown = lookFile, seed = config.seed) => {
  const hook = makeLook({ config: { ...config, seed }, layout, inventory: null, lookFile: file }, null);
  const picture = pictureOf(things, eyes);
  hook.setPicture(picture);
  const group = new THREE.Scene();
  if (shapes.length) group.add(...shapes);
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(eyes[0], eyes[1], eyes[2]);
  const seen: Seen[] = [];
  let target: unknown = null;
  let draws = 0;
  let added = 0;
  const renderer = {
    autoClear: true, toneMapping: THREE.NoToneMapping, xr: { enabled: false }, shadowMap: { needsUpdate: false }, clippingPlanes: [] as THREE.Plane[],
    getRenderTarget: () => target, setRenderTarget: (t: unknown) => { target = t; }, getActiveCubeFace: () => 0, getActiveMipmapLevel: () => 0,
    setClearColor: () => undefined, getClearColor: (c: THREE.Color) => c, clear: () => undefined, clearDepth: () => undefined, compile: () => undefined,
    render: (drawn: THREE.Object3D, by: THREE.Camera) => {
      draws += 1;
      const water = waterOf(drawn);
      // A draw of something that is not the look's world (the blur of the surround, a room's group) holds no such mesh.
      if (water === null) return;
      const u = (water.material as THREE.ShaderMaterial).uniforms;
      seen.push({ target, planes: renderer.clippingPlanes.length, water: water.visible, time: u.uTime.value, waves: u.uWaves.value.map((v: THREE.Vector4) => v.toArray()), fresnel: u.uFresnel.value.toArray(), mirror: u.tMirror.value, ownCamera: by === camera, shown: shapes.map((o) => o.visible), sheet: Array.from(water.geometry.getAttribute('position').array) });
    },
  };
  const sceneTarget = { texture: null, depthTexture: null };
  hook.beginFrame({ renderer, width: 64, height: 36 } as unknown as FrameRenderer, seconds, 1, 'rough');
  const ctx = { frame: { renderer }, camera, sceneTarget, sample: { index: 0, count: 1, dither: 0 }, time: seconds, width: 64, height: 36, diagnostic: null, lightGroup: null, accumulate: () => { added += 1; } } as unknown as SampleContext;
  hook.drawSample(ctx, { group, camera, picture });
  return { seen, sceneTarget, draws, added, after: shapes.map((o) => o.visible) };
};
```

STATED, not run: that the look's `beginFrame` passes on such a renderer. It makes the surround's blur there (outside.ts
1321 to 1336, three's PMREMGenerator); by reading three 0.185.0 (`node_modules/three/src/extras/PMREMGenerator.js`) it
asks the renderer for the members written above and no other. UNKNOWN until it runs. If it does not pass, I mail you
before I take any other way.

### b. The test that fails if my side goes blind for the boardwalk's sheet

```ts
describe('the water the look draws for a sheet of the list', () => {
  it('lays one sheet of open water under every outdoor sheet of the layout at the water line, hides the drawer\'s flat shape of a built sheet there and of no other, and names that sheet\'s part as drawn for', () => {
    // The layout's sheets under the open sky, the boardwalk's among them: each flat at the water line, none turned.
    expect(waters.length).toBeGreaterThan(0);
    expect(boardwalk.area).toBe(areaAt(areas, eyesIn(boardwalk.area))?.id);
    for (const { solid } of waters) expect([solid.centre[1] + solid.size[1] / 2, solid.turn_y_deg ?? 0]).toEqual([swampY, 0]);
    // The function: every one of them, stand-in or built, is drawn by the open water for eyes that stand in its own area.
    for (const { area, solid } of waters) for (const built of [false, true]) {
      const got = waterDrawnOf([sheetFrom(solid, built)], eyesIn(area), factsOf());
      expect(got, solid.name).toEqual([{ part: `the part of ${solid.name}`, piece: null, built, by: 'the open water', why: expect.any(String) }]);
    }
    // The drawing: the boardwalk's sheet built, a built sheet at the water line beyond the look's sheet, a built model's shape and a grey box.
    const own = sheetFrom(boardwalk.solid, true);
    const beyond = sheet('a far water', true, [1, 1], [mid[0] + 2 * w.reachM, swampY, mid[1]]);
    const things = [own, beyond];
    const eyes = eyesIn(boardwalk.area);
    const shapes = () => [flat({ part: own.part, unit, piece: null, standIn: false, water: true }), flat({ part: beyond.part, unit, piece: null, standIn: false, water: true }), flat({ part: 'a model', unit, standIn: false }), flat({ part: 'a box', unit, piece: null, standIn: true })];
    const { seen, sceneTarget, after } = sample(things, eyes, shapes());
    // Three draws of the look's world in the sample: the shadow's, the mirror's, the picture's. The last is the picture, with the water in it.
    expect(seen.map((s) => s.water)).toEqual([false, false, true]);
    expect(seen[2].target).toBe(sceneTarget);
    // The one sheet (its numbers are kept as single floats, so the sums are rounded the same way): its first two triangles lie at the water line and reach `water.reachM` each way about the middle of the outside.
    const one = seen[2].sheet.slice(0, 18);
    const xs = [0, 3, 6, 9, 12, 15].map((i) => one[i]);
    const zs = [0, 3, 6, 9, 12, 15].map((i) => one[i + 2]);
    expect([0, 3, 6, 9, 12, 15].map((i) => one[i + 1])).toEqual(Array(6).fill(Math.fround(swampY)));
    expect([Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)]).toEqual([mid[0] - w.reachM, mid[0] + w.reachM, mid[1] - w.reachM, mid[1] + w.reachM].map(Math.fround));
    // No triangle of the sheets themselves is added: both lie at the water line.
    expect(seen[2].sheet).toHaveLength(18);
    // Every corner of every outdoor sheet of the layout lies under it.
    for (const { solid } of waters) for (const [x, z] of cornersOf(solid)) expect(Math.abs(x - mid[0]) <= w.reachM && Math.abs(z - mid[1]) <= w.reachM, solid.name).toBe(true);
    // The hiding, in every draw of the sample: the built sheet the look draws for is out, the built sheet it draws nothing for stays, the model stays, the grey box is out as today.
    for (const s of seen) expect(s.shown).toEqual([false, true, true, false]);
    expect(after).toEqual([true, true, true, true]);
    // And the function names the two so: the drawing and the telling are one answer.
    expect(waterDrawnOf(things, eyes, factsOf()).map((d) => [d.part, d.built, d.by])).toEqual([[own.part, true, 'the open water'], [beyond.part, true, null]]);
    // The drawing decides by the function: with a look file whose sheet reaches 5 m alone, the function names no surface for the boardwalk's sheet, and its flat shape stays in the picture.
    const short = { ...lookFile, water: { ...lookFile.water, reachM: 5 } };
    expect(waterDrawnOf(things, eyes, factsOf(5)).map((d) => d.by)).toEqual([null, null]);
    for (const s of sample(things, eyes, shapes(), 0, short).seen) expect(s.shown).toEqual([true, true, true, false]);
  });
```

- It fails if the look lays no sheet (outside.ts 1116 to 1127), if the sheet no longer covers a sheet of the layout, if
  the sample draws the flat shape of a built sheet over the look's water or hides one it draws nothing for (index.ts
  398), and if the function names nothing or another thing than the drawing does.
- Seen red in step 2 before the look's lines: on main the built sheet's flat shape stays shown (398 reads `standIn ===
  true` alone), so `[false, true, true, false]` fails with `[true, true, true, false]`.
- UNKNOWN: whether the look file's reader lets `water.reachM` be 5. If it does not, the smallest number it lets that
  leaves a corner of the boardwalk's sheet outside; a number in a test's own copy, never in config/look.json.

### c. The three room cases holding a built sheet

They mirror tests/world/pool.test.ts lines 52, 76 and 496, which hold the same for a stand-in sheet and stay as they are.

```ts
  // The room that holds water, and a built sheet in it, as tests/world/pool.test.ts makes its stand-in sheet (lines 30 to 44).
  const wet = areas.find((a) => !a.outside && a.waterY !== null && typeof a.bedY === 'number')!;
  const room = { bounds: wet.bounds, waterY: wet.waterY!, bedY: wet.bedY! };
  const at = middle(wet);
  const half = Math.min(wet.bounds.max[0] - wet.bounds.min[0], wet.bounds.max[2] - wet.bounds.min[2]) / 4;
  const near = w.mirrorKeepUnderM;
  const inRoom = (part: string, built: boolean, y = room.waterY, x = at[0]) => sheet(part, built, [half, half], [x, y, at[2]]);
  const overWater = [at[0], room.waterY + 1, at[2]];

  it('a room\'s sheets are the picture\'s built sheets that lie in its box at the height of its water, as its stand-in sheets are, and no other', () => {
    const grey = roomSheetsOf(pictureOf([inRoom('room.water', false)], overWater), sides, room, near);
    const got = roomSheetsOf(pictureOf([inRoom('room.water', true)], overWater), sides, room, near);
    expect(got.parts).toEqual(['room.water']);
    expect(got.triangles.length).toBeGreaterThanOrEqual(18);
    expect(got.triangles).toEqual(grey.triangles);
    // A built sheet at another height, and one that lies outside the room's box, are not the room's.
    const high = inRoom('high.water', true, room.waterY + 2 * near);
    const away = inRoom('away.water', true, room.waterY, wet.bounds.max[0] + 4 * half);
    expect(roomSheetsOf(pictureOf([high, away], overWater), sides, room, near)).toEqual({ triangles: new Float32Array(0), parts: [] });
    // A part that holds a box beside its built sheet is not named.
    const box = { is: 'standin', part: 'mixed', unit, standIn: true, shape: { kind: 'box', size: [1, 1, 1] }, pose: { p: at, q: NO_TURN } };
    expect(roomSheetsOf(pictureOf([inRoom('mixed', true), box, inRoom('room.water', true)], overWater), sides, room, near).parts).toEqual(['room.water']);
  });

  it('a room\'s water is taken from a built sheet of the tick\'s picture as from a stand-in sheet: the room\'s own line and bed where the sheet stands there, and the higher sheet where water has risen, whichever kind each is', () => {
    expect(wetRoomOf(pictureOf([inRoom('room.water', true)], overWater), sides, wet, near)).toEqual({ bounds: wet.bounds, waterY: room.waterY, bedY: room.bedY });
    const riseM = 8 * near;
    const deepM = riseM + (room.waterY - room.bedY);
    for (const [low, top] of [[false, true], [true, false], [true, true]]) {
      const own = inRoom('room.water', low);
      const risen = { ...inRoom('rising.water', top, room.waterY + riseM), shape: { ...own.shape, depthM: deepM } };
      for (const things of [[own, risen], [risen, own]]) {
        const got = wetRoomOf(pictureOf(things, overWater), sides, wet, near)!;
        expect(got.waterY).toBeCloseTo(room.waterY + riseM, 6);
        expect(got.bedY).toBeCloseTo(room.bedY, 6);
        expect(roomSheetsOf(pictureOf(things, overWater), sides, got, near).parts).toEqual(['rising.water']);
      }
    }
  });

  it('a room\'s built sheet is drawn twice for an eye over it: its flat shape is out of the mirror and out of the picture, the look\'s sheets lie there, the function names its part as drawn by the water of the room, and afterwards the group stands as it stood; a built sheet that is not the room\'s stays', () => {
    const own = inRoom('room.water', true);
    const other = sheetFrom(boardwalk.solid, true);
    const things = [own, other];
    const hook = makeLook({ config, layout, inventory: null, lookFile }, null);
    const picture = pictureOf(things, overWater);
    hook.setPicture(picture);
    const group = new THREE.Scene();
    const shapes = [flat({ part: own.part, unit, piece: null, standIn: false, water: true }), flat({ part: other.part, unit, piece: null, standIn: false, water: true }), flat({ part: 'a box', unit, piece: null, standIn: true })];
    const material = shapes[1].material;
    group.add(...shapes);
    const before = [...group.children];
    const camera = new THREE.PerspectiveCamera();
    camera.position.set(overWater[0], overWater[1], overWater[2]);
    const seen: { turned: number; planes: number; keeps: number | null; shown: boolean[]; water: boolean; target: unknown; plain: boolean }[] = [];
    let target: unknown = 'none';
    const renderer = {
      clippingPlanes: [] as THREE.Plane[],
      setRenderTarget: (t: unknown) => { target = t; }, setClearColor: () => undefined, clear: () => undefined,
      render: (s: THREE.Object3D) => {
        let water = false;
        s.traverse((o) => { if (o.name === 'the water of a room') water = true; });
        const planes = renderer.clippingPlanes;
        seen.push({ turned: s.matrixWorld.elements[5], planes: planes.length, keeps: planes.length ? planes[0].constant : null, shown: shapes.map((o) => o.visible), water, target, plain: shapes[1].material !== material });
      },
    };
    const sceneTarget = { texture: null, depthTexture: null };
    const ctx = { frame: { renderer }, camera, sceneTarget, sample: { dither: 0 }, time: 0, width: 64, height: 36, diagnostic: null, lightGroup: null, accumulate: () => undefined } as unknown as SampleContext;
    hook.drawSample(ctx, { group, camera, picture });
    expect(seen).toHaveLength(2);
    // The mirror: turned over, cut a little under the water's line, the built sheet's flat shape and the look's own sheets out of it.
    expect([seen[0].turned, seen[0].planes, seen[0].water]).toEqual([-1, 1, false]);
    expect(seen[0].keeps).toBeCloseTo(room.waterY + near, 9);
    expect(seen[0].target).not.toBe(sceneTarget);
    // The picture: the look's sheets in it, the room's built sheet out of it; the built sheet that is not the room's stays, in the look's plain grey; the box stays.
    expect([seen[1].turned, seen[1].planes, seen[1].water, seen[1].target]).toEqual([1, 0, true, sceneTarget]);
    for (const s of seen) expect([s.shown, s.plain]).toEqual([[false, true, true], true]);
    // Afterwards the group stands as it stood.
    expect(group.children.every((c, i) => c === before[i]) && group.children.length === before.length).toBe(true);
    expect([shapes.map((o) => o.visible), shapes[1].material === material]).toEqual([[true, true, true], true]);
    // The function, with the room's parts as the look finds them: the room's sheet by the water of the room, the other by nothing.
    const parts = roomSheetsOf(picture, sides, wetRoomOf(picture, sides, wet, near)!, near).parts;
    expect(waterDrawnOf(things, overWater, factsOf(), parts).map((d) => [d.part, d.built, d.by])).toEqual([[own.part, true, 'the water of a room'], [other.part, true, null]]);
  });
```

- Seen red in step 2 before the look's lines: the first gives no part (pool.ts 93 passes a built sheet by); the second
  gives null (pool.ts 117); the third shows the room's built sheet in both draws (pool.ts 608) and leaves the other in
  the drawer's own colour (inside.ts 351).
- They go green only with lines in a room's file: pool.ts 93, 117, 504, 608, and outside.ts 708 for the triangles
  (pool.ts 94 and 118 rest on it). No list holds a built sheet, so no room's picture, row or pool moves by them
  (STATED). Your note n3638 says: "The rooms are untouched: no room's water, row or pool changes." I read that as the
  rooms' pictures and rows. If it means no line of pool.ts, say so: then the three cases stay text and red, and I lay
  the rest.
- STATED: the eye of the third case stands over the room's water in the room that holds it (pool.test.ts line 491
  holds the same place). UNKNOWN until it runs: that the room's two draws are the only draws (pool.test.ts 498 holds 2
  for a stand-in sheet).

### d. The three tests by code of the lead's point 4 (no picture drawn; a film-tier picture stays UNKNOWN)

```ts
  it('the surface is in the pass for a sample with the eyes in the sheet\'s area: the look\'s water is drawn into the picture, with the mirror of the same sample, and into no other draw; with the eyes in a room it is in no draw', () => {
    const eyes = eyesIn(boardwalk.area);
    const { seen, sceneTarget, added } = sample([sheetFrom(boardwalk.solid, true)], eyes);
    // The shadow's map, the mirror, the picture: the water is drawn in the last alone.
    expect(seen.map((s) => s.water)).toEqual([false, false, true]);
    // The mirror: its own target at the look file's share of the frame, cut at the water line; the picture: the frame's own target, uncut, by the sample's own camera, reading that mirror.
    const mirror = seen[1].target as THREE.WebGLRenderTarget;
    expect([mirror.width, mirror.height, seen[1].planes]).toEqual([Math.max(8, Math.round(64 * w.mirrorScale01)), Math.max(8, Math.round(36 * w.mirrorScale01)), 1]);
    expect([seen[2].target, seen[2].planes, seen[2].ownCamera, seen[2].mirror]).toEqual([sceneTarget, 0, true, mirror.texture]);
    // The sample is added to the frame once, after it.
    expect(added).toBe(1);
    // The surface lies under the eyes and under every corner of the sheet, at the sheet's own height.
    const one = seen[2].sheet.slice(0, 18);
    for (const [x, z] of [[eyes[0], eyes[2]], ...cornersOf(boardwalk.solid)]) {
      expect(x).toBeGreaterThan(Math.min(one[0], one[3], one[6], one[9], one[12], one[15]));
      expect(x).toBeLessThan(Math.max(one[0], one[3], one[6], one[9], one[12], one[15]));
      expect(z).toBeGreaterThan(Math.min(one[2], one[5], one[8], one[11], one[14], one[17]));
      expect(z).toBeLessThan(Math.max(one[2], one[5], one[8], one[11], one[14], one[17]));
    }
    expect(one[1]).toBe(Math.fround(boardwalk.solid.centre[1] + boardwalk.solid.size[1] / 2));
    // Eyes in a dry room: the group is drawn, the look's water is in no draw, and the function says so.
    const inside = sample([sheetFrom(boardwalk.solid, true)], middle(dryRoom));
    expect([inside.draws > 0, inside.seen.length]).toEqual([true, 0]);
    expect(waterDrawnOf([sheetFrom(boardwalk.solid, true)], middle(dryRoom), factsOf()).map((d) => d.by)).toEqual([null]);
  });

  it('the ripple changes with the tick: the seconds of a tick reach the water\'s own time, the waves are the seed\'s, and the surface\'s normal at a place of the boardwalk\'s sheet differs from one tick to the next', () => {
    const hz = config.clock.tickHz;
    const eyes = eyesIn(boardwalk.area);
    const things = [sheetFrom(boardwalk.solid, true)];
    // The shader's own lines, held by their text: the phase runs with the time, the slope is the waves' sum, the normal is the slope's.
    for (const line of ['float ph = dot(vWorld.xz, w.xy) + uTime * w.z;', 'g += w.xy * (w.w * cos(ph) * (1.0 - smoothstep(uFade.x, uFade.y, turn)));', 'vec3 n = normalize(vec3(-g.x, 1.0, -g.y));']) expect(source).toContain(line);
    // The same sum in numbers, for near water (no wave has gone out: the fade is 1). The calm patches scale it by a number of the place (line 302); rings and wakes add to it after.
    const normalAt = (x: number, z: number, seconds: number, waves: number[][]) => {
      let gx = 0;
      let gz = 0;
      for (const [kx, kz, speed, slope] of waves) {
        const c = slope * Math.cos(x * kx + z * kz + seconds * speed);
        gx += kx * c;
        gz += kz * c;
      }
      const l = Math.hypot(gx, 1, gz);
      return [-gx / l, 1 / l, -gz / l];
    };
    const far = (a: number[], b: number[]) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[2] - b[2]));
    const places = [[boardwalk.solid.centre[0], boardwalk.solid.centre[2]], ...cornersOf(boardwalk.solid).slice(0, 2)];
    for (const tick of [0, 1, 600]) {
      // The time the water holds in the picture's draw is the tick's own seconds, and its waves are those of the config's seed.
      const now = sample(things, eyes, [], tick / hz).seen[2];
      const next = sample(things, eyes, [], (tick + 1) / hz).seen[2];
      expect([now.time, next.time]).toEqual([tick / hz, (tick + 1) / hz]);
      expect(now.waves).toEqual(ripples(config.seed, w).map((r) => [...r]));
      expect(now.waves).toHaveLength(w.rippleCount);
      for (const [x, z] of places) {
        // One tick on, the normal has turned; at the same tick it is the same.
        expect(far(normalAt(x, z, now.time, now.waves), normalAt(x, z, next.time, next.waves))).toBeGreaterThan(1e-6);
        expect(normalAt(x, z, now.time, now.waves)).toEqual(normalAt(x, z, now.time, sample(things, eyes, [], tick / hz).seen[2].waves));
      }
    }
    // Another seed: other waves, another normal at the same place and tick.
    const other = sample(things, eyes, [], 0, lookFile, config.seed + 1).seen[2];
    expect(other.waves).not.toEqual(ripples(config.seed, w).map((r) => [...r]));
    expect(far(normalAt(places[0][0], places[0][1], 0, other.waves), normalAt(places[0][0], places[0][1], 0, ripples(config.seed, w)))).toBeGreaterThan(1e-6);
  });

  it('the mix changes with the view angle: the share of the mirror in what the water gives back is the look file\'s floor straight down, rises as the look flattens and is whole along the surface', () => {
    // The shader's own lines, held by their text: the angle is the eye's against the rippled normal, the share is its power, the colour is the deep and the mirror by that share.
    for (const line of ['vec3 toEye = cameraPosition - vWorld;', 'vec3 V = toEye / dist;', 'float cosV = max(dot(n, V), 0.0);', 'float fres = uFresnel.x + (1.0 - uFresnel.x) * pow(1.0 - cosV, uFresnel.y);', 'vec3 col = uDeep * deepLit * (1.0 - fres) + refl * fres;']) expect(source).toContain(line);
    // The two numbers the water holds in the picture's draw are the look file's, and the eye is the sample's own camera.
    const drawn = sample([sheetFrom(boardwalk.solid, true)], eyesIn(boardwalk.area)).seen[2];
    expect(drawn.fresnel).toEqual([w.fresnelFloor01, w.fresnelPower]);
    expect(drawn.ownCamera).toBe(true);
    // The same line in numbers, by the angle between the look and the surface's normal.
    const share = (deg: number) => drawn.fresnel[0] + (1 - drawn.fresnel[0]) * Math.pow(1 - Math.cos((deg * Math.PI) / 180), drawn.fresnel[1]);
    const mix = (deg: number, deep: number, mirror: number) => deep * (1 - share(deg)) + mirror * share(deg);
    expect(share(0)).toBeCloseTo(w.fresnelFloor01, 12);
    expect(share(90)).toBeCloseTo(1, 12);
    for (let deg = 0; deg < 90; deg += 5) expect(share(deg + 5)).toBeGreaterThanOrEqual(share(deg));
    for (let deg = 30; deg < 90; deg += 5) expect(share(deg + 5)).toBeGreaterThan(share(deg));
    // A dark deep under a bright mirror, and a bright deep under a dark mirror: what comes back differs between a steep look (30 degrees) and a flat one (80 degrees).
    expect(mix(80, 0, 1) - mix(30, 0, 1)).toBeGreaterThan(0.1);
    expect(mix(30, 1, 0) - mix(80, 1, 0)).toBeGreaterThan(0.1);
  });
});
```

What each samples, at which tick or angle, and what it holds, in plain words:

| Term | What is sampled | At | What it holds |
|---|---|---|---|
| The surface is in the pass | One sample of the clean picture through the hook (`setPicture`, `beginFrame`, `drawSample`), on a renderer that draws nothing; the list holds the boardwalk's sheet, built | Eyes at the middle of the boardwalk's area (the layout's area 2); and once at the middle of a dry room | Of the three draws of the look's world (shadow, mirror, picture) the look's water is drawn in the picture alone; the picture goes to the frame's own target by the sample's own camera and reads the mirror drawn just before; the surface lies under the eyes and under each corner of the sheet at the sheet's height. In the room: the water is in no draw |
| The ripple changes with the tick | The time and the waves the water's material holds at the picture's draw; the shader's three lines by their text; the same sum in numbers at three places of the boardwalk's sheet (its middle, two corners) | Ticks 0 and 1, 1 and 2, 600 and 601, as seconds by `clock.tickHz` (60) | The seconds handed for a tick are the water's time; the waves are `ripples(seed, water)` (9 of them); the normal differs from one tick to the next by more than 1e-6 at each place, is the same at the same tick, and differs with another seed |
| The mix changes with the view angle | The two numbers the water's material holds at the picture's draw; the shader's five lines by their text; the same line in numbers | 0, 5, ... 90 degrees between the look and the surface's normal; 30 against 80 | The share of the mirror is `water.fresnelFloor01` straight down, never falls as the look flattens, rises from 30 degrees on, and is 1 along the surface; a dark deep under a bright mirror and the reverse each give back a different amount at 30 and at 80 |

- By my reckoning from the look file's two numbers (0.04 and 7.5; STATED, not run): the share is 0.04 at 0 degrees,
  0.04000027 at 30, 0.0453 at 60, 0.2697 at 80, 1 at 90.
- Seen red once: these three hold what stands on main today, so each would be green at its first run. I would see each
  red by ONE line broken in my working tree and put back before any commit, the break named in the mail: for the pass,
  outside.ts 1405 (`this.water.visible = true`) left out; for the ripple, outside.ts 1251 (the time is not handed on);
  for the mix, the power left out of line 341. If you want another way to see them red, say which.
- What they do NOT hold, said plainly: that the graphics card reckons these lines so, and how any of it reads in a
  picture. A film-tier picture of the boardwalk's sheet is UNKNOWN. No picture is drawn for any of the three.
- The engine's lines they rest on, named, none written by me:
  - src/core/renderer.ts 976 and 977: `scene.setTime(opts.time + ...)` and `scene.beginFrame(this, opts.time,
    samples.length, opts.tier)`. That the seconds handed to the look's `beginFrame` are the picture's tick by the clock
    is the engine's; my test hands the seconds itself and holds what the look does with them (index.ts 331; outside.ts
    1251).
  - src/core/renderer.ts, the sample's context (`SampleContext`): that `ctx.camera` is the eyes of the picture and
    `ctx.sceneTarget` the frame's target is the engine's; my test holds that the look draws its water by that camera
    into that target (outside.ts 1415 to 1418).
  - For the built sheet in these lists: the type of the plan's section 2 (a above, line 1 of the engine's).
- On my water `4df4761fa` (lead/batch18) the shader has more lines after the mix (scum, weed, leaves). The lines these
  tests hold by text stand there too, each once (MEASURED by grep -F at both heads: 313, 316, 362, 304, 306, 363, 364, 383). At laying I check by `git merge-tree`
  that the branch from main and `4df4761fa` meet without a clash, and say what it gives.

## e. Can the look's own record name, by picture, the built sheets of its list it drew no surface for

YES. An answer only; nothing is laid for it.

- Where the look's words reach a still's record today (MEASURED): the hook's `without` (src/core/look-hook.ts 105, 106;
  mine at src/world/index.ts 427 to 429) is read by the drawer into `modelsDrawn.lookWithout` (src/core/standins.ts
  906) and from there into the still (src/capture/interface.ts 419 to 421). It is the one list of the look's in the
  record.
- How: `without` would give, beside the sheets it could not load, one row for each built sheet of the picture set last
  for which `waterDrawnOf` gives null: the part (and piece) and the function's reason. The answer is kept for the
  picture at `setPicture` already (a, index.ts 323), so it is the same answer the drawing and the member use.
- The cost in lines (STATED): in src/world/index.ts about 5 (the getter at 427 to 429 joins the two lists); one case in
  tests/world/ of about 15. In src/core/ none, IF a row of `lookWithout` may carry a part's id in the field named
  `file`. If it may not, the engine widens that row by one field (look-hook.ts 106, standins.ts 906, interface.ts 419
  to 421: about 3 lines of the engine's), or the record is written from the hook's member itself (then my cost is the
  member's filling alone, which step 2 holds already).
- Two limits, said plainly:
  1. It reaches the record only where the drawer holds models: standins.ts 906 writes `modelsDrawn` as null without
     them. UNKNOWN to me which scenes that leaves out.
  2. "By picture" is the picture set last. A still taken with the eyes in a room, whose list holds an outdoor built
     sheet, would name that sheet every time (no surface is drawn for it there: my last paper's 2f). That is true and
     loud; whether it is wanted is the lead's.

## What I ask of the helper before step 2

1. The room lines (c): laid with the rest, or the three cases stay text.
2. The member's name and form (a, the engine's line 3), or my own name until it stands.
3. The way the three standing terms are seen red once (d): one line broken in my working tree and put back, or another.

## Added 8:56 PM MT: the lines named again as they read on the new main (the helper's note n3660)

Main moved to `8b2bb151c` at 8:54 PM MT, after this paper was pushed. It holds my water `4df4761fa` (MEASURED: `git
merge-base --is-ancestor`), and old main `c660244ee` is its ancestor.

- Of the files this paper names, ONE differs between `c660244ee` and `8b2bb151c`: src/world/outside.ts (MEASURED by `git
  diff --stat` over src/world/index.ts, pool.ts, inside.ts, outside.ts, src/core/draw.ts, standins.ts, look-hook.ts,
  renderer.ts, src/capture/interface.ts, tests/world/pool.test.ts, index.test.ts and world/layout.json).
  config/look.json differs too (my water's first values); the numbers this paper reads from it (`reachM`,
  `mirrorKeepUnderM`, `fresnelFloor01`, `fresnelPower`, `rippleCount`, `mirrorScale01`) are read by the tests at their
  run, not written into them.
- So every line number of index.ts, pool.ts, inside.ts, the engine's files and the tests stands as written above.
- src/world/outside.ts, each line this paper names, old main to new main (MEASURED: python difflib over the two files,
  each line's own text found again unchanged):

| At `c660244ee` | At `8b2bb151c` | The line |
|---|---|---|
| 294 to 300 | 311 to 317 | the shader's sum of the ripples |
| 302 | 319 | the calm patches scale it |
| 339, 340, 341 | 362, 363, 364 | the normal, the angle, the mirror's share |
| 360 | 383 | the mix of the deep and the mirror |
| 708 | 768 | standInTriangles reads the list |
| 1116 to 1121 | 1183 to 1188 | the one sheet of open water |
| 1117 to 1119 | 1184 to 1186 | the middle of the outside |
| 1124, 1125 | 1191, 1192 | the skip at the water line; a sheet's own triangles |
| 1127, 1128 | 1194, 1195 | the surface is set; the look's count |
| 1251 | 1318 | the time is handed to the water |
| 1321 to 1336 | 1388 to 1403 | the surround's blur in `beginFrame` |
| 1405 | 1472 | the water is shown again after the mirror |
| 1415 to 1418 | 1482 to 1485 | the picture's draw |

- The cut of step 2: n3647 says a branch from main `c660244ee`; n3660, the newer, says "an offer is cut from that head"
  (`8b2bb151c`). Two lines against each other, the newest taken: the branch of step 2 is cut from `8b2bb151c`, and the
  check by `git merge-tree` named in d falls away (my water is in that head).
- The lines the tests hold by text stand once each at `8b2bb151c` (MEASURED above in d for lead/batch18 `383553163`,
  whose src/world/ and tests/world/ equal the new main's: `git diff --stat`, nothing).

## Added 8:59 PM MT: the notes n3663 and n3664 of the helper; the member under its own name (text only; nothing is laid)

- n3664: step 2, when it is allowed, is cut from main `8b2bb151c`; the lines as named again in the section above are
  the ones that count.
- n3663 point 1: the room lines (src/world/pool.ts 93, 117, 504, 608) are with the lead. No line of step 2 is laid
  before his answer, so that the step lands as one.
- n3663 point 3: the three terms that stand today are seen red my way: one line broken in the working tree, the test
  run and seen red, the line put back, nothing committed. For each of the three the mail of step 2 names the line
  (file, line, before, broken), the test's own failing words, and `git status` clean after.
- n3663 point 2: the engine's member is `surfaceOf(sheet: BuiltWater): boolean` in src/core/look-hook.ts, a word on
  the sheet alone, asked of a picture whose eyes stand where the sheet's own part of the world is drawn (outside for
  an outdoor sheet, in its room for a room's). It is laid in the engine's step 1, on the engine's branch, not on main.
  So point 3 under "The engine's lines these rest on" in section a is answered, and the design changes so (STATED; no
  code is written):
  1. The name `waterDrawn(): readonly SheetDrawn[]` on my LookOut falls away. The filling is laid on LookOut
     (src/world/index.ts, 102 on) under the member's own name and form: `surfaceOf(sheet: Sheet): boolean`, where
     `Sheet` is my file's own reading of a sheet's fields (section a). When the engine's step 1 is on main the one
     word `Sheet` in that line becomes `BuiltWater`, or the line falls away where LookOut takes the member from the
     engine's type. No second name stands at any time.
  2. The plain file gets one export more, so that the member stays one call of the same function:
     `export function surfaceOf(sheet: Sheet, facts: WaterFacts, roomParts?: readonly string[]): boolean`. It sets
     the eyes at the sheet's own place (the place of its pose) and gives `waterDrawnOf([sheet], thatPlace, facts,
     roomParts)[0].by !== null`. By the function's rule 1 the eyes then stand in the smallest area that holds the
     sheet's place.
  3. That this is the sheet's own part of the world, MEASURED now by python over world/layout.json (the centre of each
     sheet of water against each area's box, the smallest box taken as src/world/index.ts 149 to 158 takes it): each
     of the seven outdoor sheets lies in its own area, which has a fog (landing 1; boardwalk 2, held also by 1 and 9,
     2 the smallest; crossing 2a; causeway left and right 3; forecourt left and right 4); each of the three room
     sheets lies in its own room (7, 7a, 8), which has none.
  4. The filling in src/world/index.ts is one call of it with the look's own facts. `roomParts` is handed only where
     the sheet's place lies in a room: the parts src/world/pool.ts finds for that room (`roomSheetsOf`, line 88) in
     the picture set last. Whether that room side is laid waits on the lead's answer; without it the member says
     false for a room's sheet, and the paper's room cases stay text.
  5. The look's own drawing decides as section a has it, by `waterDrawnOf` with the picture's true eyes (index.ts
     398; pool.ts 608 if the room lines are laid). Unchanged.
  6. The cases: b holds one thing more, in the same case: `hook.surfaceOf(sheet)` is true for the boardwalk's sheet
     and equals the plain function's word for it; and it is false for a sheet the plain function gives null for. No
     other case changes.
- UNKNOWN: the fields of `BuiltWater` as the engine's step 1 lays them (I have not read the engine's branch for
  revision 2). If a field of my `Sheet` is named otherwise there, my reading follows the engine's type in the same
  commit that takes the type, and I mail you the line first.
