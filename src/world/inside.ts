// The first light of the inside (kit/04-LOOK.md, 3. The light: "Daylight falls through the holes in the roof in
// pale gold-white shafts ... and lands in bright patches on the floor. ... What neither reaches is dark, and the
// shapes in it can still be made out."). Every light here comes from a thing world/layout.json gives: each entry
// of an inside area's `fires` whose `state` is the look file's `inside.shaftState` is daylight through an
// opening, the group `openings`. It is drawn as one narrow cone that starts far behind the opening, so its rays
// run almost side by side as the sun's do, and it lights what stands in it and a patch where it lands. The soft
// light is the same daylight thrown back by the room: a small share of it, from all round.
//
// The grey stand-ins take this light on the look file's one plain grey (`lightStandIns`).
// Not here yet, and said so: the cone casts no shadow (a root in the shaft does not shade the floor under it);
// the heart's sun through the leaves; the net of light on the roof of the flooded room. The shaft in the mist, the
// low mist and the dust are the room's air (./air.ts).
import * as THREE from 'three';
import type { LookNumbers, RisenAir, ShaftSplit, Triple } from './look.ts';

/** One shaft of daylight: `at` is the layout's place of it, `along` a unit direction the light travels, `halfWidthM` half its width at the opening. */
export interface Shaft {
  area: string;
  name: string;
  at: Triple;
  /** The point the middle of the light passes: the middle of the face of its opening the light leaves by, or `at` where it lies in no opening. */
  through: Triple;
  along: Triple;
  halfWidthM: number;
  /** How far behind its opening the light starts: far for the sun's own beam, whose sides run side by side; near for the daylight of a hole, which spreads below it. */
  fromM: number;
  /** What the group's light is multiplied by in this shaft, red, green and blue: 1, 1, 1 where the look file names none. */
  tint: Triple;
  /** What the group's light is multiplied by in this shaft's air alone (the mist it stands in), where the look file's row names one (`airTint` of `inside.shaftMistTimesByFire`); with none, `tint` holds in the air too. */
  airTint?: Triple;
  /** The opening the light comes in by, where its place lies in one: the box's middle, its sizes, and the axis the wall or the roof is cut through. */
  opening?: { centre: Triple; size: Triple; out: number };
  /** What hangs across the opening and lets the light through in gaps (`inside.shaftSplitByFire`): `across` is a unit way across the opening's face. */
  split?: ShaftSplit;
}

/**
 * How much of a shaft's light passes at `acrossM` metres from where the middle of the light meets the face of its
 * opening, along the way the gaps
 * follow one another: 1 in a gap, 0 behind what hangs between two gaps, eased over the row's `softM` at a gap's
 * edge. The gaps lie `everyM` apart and wander from their even places, so that no two rays stand alike. This stands
 * in for the shadow of the shapes that hang across the opening, which the cone does not cast yet. The air works the
 * same lines out on the card (./air.ts, BEAM_SHARE).
 */
export function splitShareAt(split: ShaftSplit, acrossM: number): number {
  const a = acrossM + split.wanderM * Math.sin(2 * Math.PI * acrossM / split.wanderEveryM);
  const s = a / split.everyM;
  // One gap lies at the opening's middle, where the middle of the light passes.
  const d = Math.abs(s + 0.5 - Math.floor(s + 0.5) - 0.5) * split.everyM;
  const t = Math.min(1, Math.max(0, (split.passM / 2 - d) / split.softM + 0.5));
  return t * t * (3 - 2 * t);
}

/**
 * The same for the gaps that lie the second way, across the first (`crossEveryM`, `crossPassM` of the row): with
 * them the light of a room under the open sky comes down as pencils through the holes of a crown, not as sheets;
 * 1 where the row names none. `crossM` is counted along `crossWayOf`.
 */
export function crossShareAt(split: ShaftSplit, crossM: number): number {
  if (split.crossEveryM === undefined || split.crossPassM === undefined) return 1;
  return splitShareAt({ ...split, everyM: split.crossEveryM, passM: split.crossPassM }, crossM);
}

/** The unit way that lies across the light and across the gaps' first way alike. */
export function crossWayOf(along: Triple, across: Triple): Triple {
  const c: Triple = [along[1] * across[2] - along[2] * across[1], along[2] * across[0] - along[0] * across[2], along[0] * across[1] - along[1] * across[0]];
  const l = Math.hypot(c[0], c[1], c[2]);
  return [c[0] / l, c[1] / l, c[2] / l];
}

/** The cut of one shaft by the edges of its opening: the cone's angle that holds the whole opening, and a square sheet of shares the cone's light is laid through. */
export interface ShaftCut {
  /** The cone's half angle: wide enough that its soft rim lies outside the opening. */
  angle: number;
  cells: number;
  /** `cells` by `cells` shares, 0 to 255, row by row from the sheet's low edge: how much of the light passes at that place of the cone. */
  share: Uint8Array;
}

/**
 * The edge that cuts a shaft is the edge of its opening on the face the light leaves by (kit/addenda/014, rule 1:
 * "The wall's thickness behind that face cuts nothing of the light"). For each cell of a square sheet laid across
 * the cone, as the drawer lays a spot light's sheet (the light's own camera: it looks along the light, the layout's
 * up is its up, and its field is twice the cone's angle), the ray from the light's place through that cell meets
 * the face's plane; inside the opening the light passes, outside it does not, and across `softM` metres at the
 * edge it fades. A shaft whose place lies in no opening has no cut and stays a round cone.
 */
export function cutOf(shaft: Shaft, softM: number, soft01: number, cells: number): ShaftCut | null {
  if (!shaft.opening) return shaft.split ? crownCutOf(shaft, shaft.split, cells) : null;
  if (!(softM > 0)) throw new Error(`The edge of a shaft's cut is ${softM} m soft in the look file: an edge fades over a length over 0.`);
  if (!(Number.isInteger(cells) && cells >= 2)) throw new Error(`The sheet of a shaft's cut has ${cells} cells a side in the look file: it needs a whole number, 2 or more.`);
  const { centre, size, out } = shaft.opening;
  const sides = [0, 1, 2].filter((i) => i !== out);
  const from: Triple = [shaft.through[0] - shaft.along[0] * shaft.fromM, shaft.through[1] - shaft.along[1] * shaft.fromM, shaft.through[2] - shaft.along[2] * shaft.fromM];
  const face = centre[out] + Math.sign(shaft.along[out]) * size[out] / 2;
  // The cone holds the opening's four corners and the soft edge beyond them, inside its own soft rim.
  let widest = 0;
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const corner = [0, 0, 0];
    corner[out] = face;
    corner[sides[0]] = centre[sides[0]] + a * (size[sides[0]] / 2 + softM);
    corner[sides[1]] = centre[sides[1]] + b * (size[sides[1]] / 2 + softM);
    const to = unit([corner[0] - from[0], corner[1] - from[1], corner[2] - from[2]], `The way from the light of "${shaft.name}" to a corner of its opening`);
    widest = Math.max(widest, Math.acos(Math.min(1, to[0] * shaft.along[0] + to[1] * shaft.along[1] + to[2] * shaft.along[2])));
  }
  const angle = Math.min(widest / (1 - soft01), WIDEST_CONE);
  const frame = new THREE.Matrix4().lookAt(new THREE.Vector3(...from), new THREE.Vector3(from[0] + shaft.along[0], from[1] + shaft.along[1], from[2] + shaft.along[2]), new THREE.Vector3(0, 1, 0));
  const right = new THREE.Vector3().setFromMatrixColumn(frame, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(frame, 1);
  // The camera's own way ahead, not the shaft's direction: straight down the two differ by the camera's small lean.
  const ahead = new THREE.Vector3().setFromMatrixColumn(frame, 2).negate();
  const spread = Math.tan(angle);
  // Where the middle of the light meets the face: the gaps are counted from there, so that one gap holds it.
  const toFace = (face - from[out]) / shaft.along[out];
  const middle: Triple = [from[0] + shaft.along[0] * toFace, from[1] + shaft.along[1] * toFace, from[2] + shaft.along[2] * toFace];
  const share = new Uint8Array(cells * cells);
  for (let j = 0; j < cells; j += 1) {
    for (let i = 0; i < cells; i += 1) {
      const u = ((i + 0.5) / cells * 2 - 1) * spread;
      const v = ((j + 0.5) / cells * 2 - 1) * spread;
      const ray: Triple = [ahead.x + right.x * u + up.x * v, ahead.y + right.y * u + up.y * v, ahead.z + right.z * u + up.z * v];
      const reach = (face - from[out]) / ray[out];
      if (!(reach > 0) || !Number.isFinite(reach)) continue;
      const inA = size[sides[0]] / 2 - Math.abs(from[sides[0]] + ray[sides[0]] * reach - centre[sides[0]]);
      const inB = size[sides[1]] / 2 - Math.abs(from[sides[1]] + ray[sides[1]] * reach - centre[sides[1]]);
      const t = Math.min(1, Math.max(0, Math.min(inA, inB) / softM + 0.5));
      // What hangs across the opening lets the light through in gaps (`inside.shaftSplitByFire`).
      const gaps = shaft.split ? splitShareAt(shaft.split, [0, 1, 2].reduce((sum, k) => sum + (from[k] + ray[k] * reach - middle[k]) * shaft.split!.across[k], 0)) : 1;
      share[j * cells + i] = Math.round(t * t * (3 - 2 * t) * gaps * FULL_SHARE);
    }
  }
  return { angle, cells, share };
}

/**
 * The cut of a shaft under the open sky by the gaps of what stands over its room (`inside.shaftSplitByFire`): the
 * round cone as it is, laid through a sheet whose cells hold the gaps' share. The gaps are counted across the light's
 * own way, where the light passes its place in the layout (`fromM` ahead of where it starts), as `beamShareAt` in
 * ./air.ts counts them for the air.
 */
function crownCutOf(shaft: Shaft, split: ShaftSplit, cells: number): ShaftCut {
  if (!(Number.isInteger(cells) && cells >= 2)) throw new Error(`The sheet of a shaft's cut has ${cells} cells a side in the look file: it needs a whole number, 2 or more.`);
  const angle = Math.atan2(shaft.halfWidthM, shaft.fromM);
  const from: Triple = [shaft.through[0] - shaft.along[0] * shaft.fromM, shaft.through[1] - shaft.along[1] * shaft.fromM, shaft.through[2] - shaft.along[2] * shaft.fromM];
  const frame = new THREE.Matrix4().lookAt(new THREE.Vector3(...from), new THREE.Vector3(from[0] + shaft.along[0], from[1] + shaft.along[1], from[2] + shaft.along[2]), new THREE.Vector3(0, 1, 0));
  const right = new THREE.Vector3().setFromMatrixColumn(frame, 0);
  const up = new THREE.Vector3().setFromMatrixColumn(frame, 1);
  const ahead = new THREE.Vector3().setFromMatrixColumn(frame, 2).negate();
  const spread = Math.tan(angle);
  const other = crossWayOf(shaft.along, split.across);
  const share = new Uint8Array(cells * cells);
  for (let j = 0; j < cells; j += 1) {
    for (let i = 0; i < cells; i += 1) {
      const u = ((i + 0.5) / cells * 2 - 1) * spread;
      const v = ((j + 0.5) / cells * 2 - 1) * spread;
      const ray: Triple = [ahead.x + right.x * u + up.x * v, ahead.y + right.y * u + up.y * v, ahead.z + right.z * u + up.z * v];
      const forward = ray[0] * shaft.along[0] + ray[1] * shaft.along[1] + ray[2] * shaft.along[2];
      if (!(forward > 0)) continue;
      const acrossM = (ray[0] * split.across[0] + ray[1] * split.across[1] + ray[2] * split.across[2]) * shaft.fromM / forward;
      const crossM = (ray[0] * other[0] + ray[1] * other[1] + ray[2] * other[2]) * shaft.fromM / forward;
      share[j * cells + i] = Math.round(splitShareAt(split, acrossM) * crossShareAt(split, crossM) * FULL_SHARE);
    }
  }
  return { angle, cells, share };
}

/** A cone is narrower than a half turn's half: the widest the drawer's light can be. */
const WIDEST_CONE = Math.PI / 2 - 1 / 64;
/** A way across the light that has less than this of its length across it runs along the light itself. */
const ALONG_ITSELF = 1 / 1024;
/** A share of 1 in a sheet of bytes. */
const FULL_SHARE = 255;

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v);
const isTriple = (v: unknown): v is Triple => Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === 'number' && Number.isFinite(n));

function unit(v: Triple, what: string): Triple {
  const length = Math.hypot(v[0], v[1], v[2]);
  if (!(length > 0)) throw new Error(`${what} has no length: a shaft of light needs a direction.`);
  return [v[0] / length, v[1] / length, v[2] / length];
}

/**
 * The shafts of daylight of the inside, from world/layout.json: for each area without a fog, each entry of its
 * `fires` whose `state` is `inside.shaftState`. The direction is the look file's for that name
 * (`inside.shaftAlongByFire`), or `inside.shaftAlong` where it names none; so is the length behind its opening
 * the light starts at (`inside.shaftFromMByFire`, or `inside.shaftFromM`). The opening is the solid of the kind
 * `inside.openingKind` whose box holds the place: the light's middle passes the middle of that box, and the shaft
 * is as wide as the opening's face (the face across the box's thinnest side, the wall's or the roof's: half the
 * mean of its two sides). What cuts the light to the opening's own edge is the shapes' shadow, which is not drawn yet. Where no opening holds the place the light passes the
 * place itself, `inside.shaftHalfWidthM` wide. A name in the look file's table that no such entry of the layout
 * carries is a loud failure.
 */
export function shaftsOf(layout: unknown, inside: LookNumbers['inside']): Shaft[] {
  if (!isRecord(layout) || !Array.isArray(layout.areas)) throw new Error('world/layout.json has no list `areas`.');
  const shafts: Shaft[] = [];
  for (const area of layout.areas as unknown[]) {
    if (!isRecord(area) || typeof area.fog_end_m === 'number' || !Array.isArray(area.fires)) continue;
    const openings = (Array.isArray(area.solids) ? area.solids : []).filter((s): s is Record<string, unknown> => isRecord(s) && s.kind === inside.openingKind && isTriple(s.centre) && isTriple(s.size));
    for (const fire of area.fires as unknown[]) {
      if (!isRecord(fire) || fire.state !== inside.shaftState) continue;
      if (typeof fire.name !== 'string' || !isTriple(fire.p)) throw new Error(`An entry of \`fires\` in area ${String(area.id)} of world/layout.json has no name or no place \`p\`.`);
      const p = fire.p;
      const holds = openings.find((s) => (s.centre as Triple).every((c, i) => Math.abs(p[i] - c) <= (s.size as Triple)[i] / 2));
      const named = inside.shaftAlongByFire[fire.name];
      const along = unit(named ?? inside.shaftAlong, named ? `\`inside.shaftAlongByFire.${fire.name}.along\` of the look file` : '`inside.shaftAlong` of the look file');
      const fromM = inside.shaftFromMByFire[fire.name] ?? inside.shaftFromM;
      if (!(fromM > 0)) throw new Error(`The shaft "${fire.name}" starts ${fromM} m behind its opening in the look file: a light starts behind the opening it comes in by.`);
      const tint = inside.shaftTintByFire[fire.name] ?? [1, 1, 1];
      if (!tint.every((t) => t >= 0) || !tint.some((t) => t > 0)) throw new Error(`The shaft "${fire.name}" has the tint ${tint.join(', ')} in the look file: a light's share is 0 or more, and one of the three is over 0.`);
      const airTint = inside.shaftAirTintByFire[fire.name];
      let through: Triple = p;
      // A room that stands open to the sky has the sky for its opening: its shaft is as wide as its row says (`inside.openSkyByArea`).
      let halfWidthM = inside.openSkyByArea[String(area.id)]?.shaftHalfWidthM ?? inside.shaftHalfWidthM;
      let opening: Shaft['opening'];
      if (holds) {
        const centre = holds.centre as Triple;
        const size = holds.size as Triple;
        // An opening is a hole through a wall or a roof, and its box is thinnest through it. The shaft's middle passes
        // the middle of the opening (kit/03-METHOD.md, Fog and sun shafts; the manager's answer of 11:00 PM MT, Dec 3,
        // 2026: "light the whole opening, straight down, with the shaft's middle under the void's centre").
        const out = size.indexOf(Math.min(...size));
        if (along[out] === 0) throw new Error(`The shaft "${fire.name}" runs along the wall or the roof its opening is cut through: it never comes in.`);
        through = [centre[0], centre[1], centre[2]];
        opening = { centre: [centre[0], centre[1], centre[2]], size: [size[0], size[1], size[2]], out };
        halfWidthM = [0, 1, 2].filter((i) => i !== out).reduce((sum, i) => sum + size[i], 0) / 4;
      }
      const row = inside.shaftSplitByFire[fire.name];
      let split: ShaftSplit | undefined;
      if (row) {
        const open = inside.openSkyByArea[String(area.id)] !== undefined;
        if (!opening && !open) throw new Error(`\`inside.shaftSplitByFire\` of the look file names "${fire.name}", whose place lies in no opening of world/layout.json and whose room is not open to the sky: gaps lie across an opening, or across the light of a room under the open sky.`);
        let across = unit(row.across, `\`inside.shaftSplitByFire.${fire.name}.across\` of the look file`);
        if (!opening) {
          // A room under the open sky has no hole for its light: what cuts it is what stands over the room (the crown
          // of its tree). The gaps then follow one another across the light's own way, so the part of `across` that
          // runs along the light is left out.
          const part = across[0] * along[0] + across[1] * along[1] + across[2] * along[2];
          const lying: Triple = [across[0] - along[0] * part, across[1] - along[1] * part, across[2] - along[2] * part];
          if (!(Math.hypot(lying[0], lying[1], lying[2]) > ALONG_ITSELF)) throw new Error(`\`inside.shaftSplitByFire.${fire.name}.across\` of the look file runs along the light itself: the gaps follow one another across the light's way.`);
          across = unit(lying, `The part of \`inside.shaftSplitByFire.${fire.name}.across\` of the look file that lies across the light's way`);
        } else if (row.crossEveryM !== undefined) throw new Error(`\`inside.shaftSplitByFire.${fire.name}\` of the look file names gaps the second way (crossEveryM) for a light that comes through an opening: pencils are the light of a room under the open sky; what hangs across an opening lets it through in one row of gaps.`);
        else if (across[opening.out] !== 0) throw new Error(`\`inside.shaftSplitByFire.${fire.name}.across\` of the look file leaves the face of its opening: the gaps follow one another across the opening, not through it.`);
        split = { ...row, across };
      }
      shafts.push({ area: String(area.id), name: fire.name, at: p, through, along, halfWidthM, fromM, tint: [tint[0], tint[1], tint[2]], ...(airTint ? { airTint: [airTint[0], airTint[1], airTint[2]] as Triple } : {}), ...(opening ? { opening } : {}), ...(split ? { split } : {}) });
    }
  }
  for (const name of Object.keys(inside.shaftAlongByFire)) {
    if (!shafts.some((s) => s.name === name)) throw new Error(`\`inside.shaftAlongByFire\` of the look file names "${name}", and no inside area of world/layout.json has such an entry of \`fires\` in the state "${inside.shaftState}".`);
  }
  for (const name of Object.keys(inside.shaftFromMByFire)) {
    if (!shafts.some((s) => s.name === name)) throw new Error(`\`inside.shaftFromMByFire\` of the look file names "${name}", and no inside area of world/layout.json has such an entry of \`fires\` in the state "${inside.shaftState}".`);
  }
  for (const name of Object.keys(inside.shaftTintByFire)) {
    if (!shafts.some((s) => s.name === name)) throw new Error(`\`inside.shaftTintByFire\` of the look file names "${name}", and no inside area of world/layout.json has such an entry of \`fires\` in the state "${inside.shaftState}".`);
  }
  for (const name of Object.keys(inside.shaftSplitByFire)) {
    if (!shafts.some((s) => s.name === name)) throw new Error(`\`inside.shaftSplitByFire\` of the look file names "${name}", and no inside area of world/layout.json has such an entry of \`fires\` in the state "${inside.shaftState}".`);
  }
  for (const name of Object.keys(inside.shaftMistTimesByFire)) {
    if (!shafts.some((s) => s.name === name)) throw new Error(`\`inside.shaftMistTimesByFire\` of the look file names "${name}", and no inside area of world/layout.json has such an entry of \`fires\` in the state "${inside.shaftState}".`);
  }
  return shafts;
}

/**
 * The shafts of one room as they stand while water has risen in it (a row of `inside.risenAirByArea`; the flood of
 * the escape): each shaft of the room the row names wears the row's own tint, air tint and gaps in place of those
 * of the way in, and every other shaft, and every key the row leaves out, stands as it stood. Nothing of a shaft's
 * place, way, width or opening is moved. A name of the row that is no shaft of that room is a loud failure, and so
 * are gaps that lie across no opening or leave its face.
 */
export function risenShaftsOf(shafts: readonly Shaft[], id: string, row: RisenAir): Shaft[] {
  for (const name of Object.keys(row.shafts)) {
    if (!shafts.some((s) => s.area === id && s.name === name)) throw new Error(`\`inside.risenAirByArea.${id}.shafts\` of the look file names "${name}", and area ${id} of world/layout.json has no such shaft.`);
  }
  return shafts.map((shaft) => {
    const own = shaft.area === id && Object.hasOwn(row.shafts, shaft.name) ? row.shafts[shaft.name] : null;
    if (!own) return shaft;
    const worn: Shaft = { ...shaft };
    if (own.tint) worn.tint = [own.tint[0], own.tint[1], own.tint[2]];
    if (own.airTint) worn.airTint = [own.airTint[0], own.airTint[1], own.airTint[2]];
    if (own.split) {
      if (!shaft.opening) throw new Error(`\`inside.risenAirByArea.${id}.shafts.${shaft.name}.split\` of the look file names gaps for a light whose place lies in no opening of world/layout.json: gaps lie across an opening.`);
      const across = unit(own.split.across, `\`inside.risenAirByArea.${id}.shafts.${shaft.name}.split.across\` of the look file`);
      if (across[shaft.opening.out] !== 0) throw new Error(`\`inside.risenAirByArea.${id}.shafts.${shaft.name}.split.across\` of the look file leaves the face of its opening: the gaps follow one another across the opening, not through it.`);
      worn.split = { ...own.split, across };
    }
    return worn;
  });
}

/** The sheet of a cut as the drawer's spot light takes it: grey, plain numbers, smooth between its cells. */
function sheetOf(cut: ShaftCut): THREE.DataTexture {
  const bytes = new Uint8Array(cut.share.length * 4);
  for (let i = 0; i < cut.share.length; i += 1) bytes.set([cut.share[i], cut.share[i], cut.share[i], FULL_SHARE], i * 4);
  const sheet = new THREE.DataTexture(bytes, cut.cells, cut.cells, THREE.RGBAFormat);
  sheet.colorSpace = THREE.NoColorSpace;
  sheet.magFilter = THREE.LinearFilter;
  sheet.minFilter = THREE.LinearFilter;
  sheet.generateMipmaps = false;
  sheet.needsUpdate = true;
  return sheet;
}

/** The lights of the inside, as one group the look lays into the drawer's scene for a sample and takes out again. */
export class InsideLook {
  readonly rig = new THREE.Group();
  readonly shafts: readonly Shaft[];
  readonly cones: readonly THREE.SpotLight[];
  readonly soft: THREE.HemisphereLight;
  private readonly strength: number;
  private readonly share: number;
  private readonly group: string;
  private readonly standIn: LookNumbers['standIn'];
  /** What a cone wears on the way in and while water has risen in its room (`inside.risenAirByArea`): its colour and the sheet of its cut. */
  /** The share of the thrown-back daylight a room keeps while water has risen in it (`softTimes` of its row of `inside.risenAirByArea`), by the area's id; what stands now; and whether the light group is shown (`showAlone`). */
  private readonly softTimesByArea = new Map<string, number>();
  private risenSoft = 1;
  private on = 1;
  private readonly worn: { cone: THREE.SpotLight; area: string; base: { colour: THREE.Color; map: THREE.Texture | null }; risen: { colour: THREE.Color; map: THREE.Texture | null } }[] = [];
  /** The one plain grey a stand-in wears under the inside's light. */
  readonly plain: THREE.MeshStandardMaterial;

  constructor(facts: { look: LookNumbers; layout: unknown; openings: string }) {
    const { look, layout, openings } = facts;
    const light = look.lightGroups[openings];
    if (!light) throw new Error(`The look file has no light group "${openings}": the inside has no daylight.`);
    const n = look.inside;
    const colour = new THREE.Color().setRGB(light.colour[0], light.colour[1], light.colour[2], THREE.LinearSRGBColorSpace);
    this.group = openings;
    this.standIn = look.standIn;
    this.plain = new THREE.MeshStandardMaterial({ roughness: look.standIn.roughness01, metalness: 0, side: THREE.DoubleSide });
    this.strength = light.strength;
    this.share = n.bounce01;
    this.shafts = shaftsOf(layout, n);
    this.rig.name = 'the light of the inside';
    this.cones = this.shafts.map((shaft) => {
      // The cone starts behind the opening and is as wide as the opening where it passes it. From far behind
      // (`shaftFromM`) its sides run side by side, a beam of the sun; from near behind (the look file's own length for
      // that opening, `shaftFromMByFire`) it spreads below the opening, the soft daylight of a hole.
      // Where the light comes in by an opening, the opening's own edges cut it (`cutOf`): the cone is laid through a
      // sheet of shares, and is wide enough that its round soft rim lies outside the opening.
      const cut = cutOf(shaft, n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells);
      // The group's colour, times the shaft's own tint where the look file names one (`shaftTintByFire`): the sun's
      // own beam through a gap is gold and strong, the daylight of a hole open to the sky pale.
      const own = colour.clone().multiply(new THREE.Color().setRGB(shaft.tint[0], shaft.tint[1], shaft.tint[2], THREE.LinearSRGBColorSpace));
      const cone = new THREE.SpotLight(own, light.strength, 0, cut ? cut.angle : Math.atan2(shaft.halfWidthM, shaft.fromM), n.shaftSoft01, 0);
      if (cut) cone.map = sheetOf(cut);
      cone.name = shaft.name;
      const t = shaft.through;
      cone.position.set(t[0] - shaft.along[0] * shaft.fromM, t[1] - shaft.along[1] * shaft.fromM, t[2] - shaft.along[2] * shaft.fromM);
      cone.target.position.set(t[0] + shaft.along[0], t[1] + shaft.along[1], t[2] + shaft.along[2]);
      this.rig.add(cone, cone.target);
      return cone;
    });
    // The roof light of a room while water has risen in it (`inside.risenAirByArea`): each shaft the room's row
    // names has a second colour and, where the row names gaps, a second sheet of its cut; `wearRisen` lays them.
    for (const [id, row] of Object.entries(n.risenAirByArea ?? {})) {
      const risen = risenShaftsOf(this.shafts, id, row);
      if (row.softTimes !== undefined) this.softTimesByArea.set(id, row.softTimes);
      this.shafts.forEach((shaft, i) => {
        if (risen[i] === shaft) return;
        const cone = this.cones[i];
        const cut = risen[i].split !== shaft.split ? cutOf(risen[i], n.shaftEdgeSoftM, n.shaftSoft01, n.shaftCutCells) : null;
        const own = colour.clone().multiply(new THREE.Color().setRGB(risen[i].tint[0], risen[i].tint[1], risen[i].tint[2], THREE.LinearSRGBColorSpace));
        this.worn.push({ cone, area: id, base: { colour: cone.color.clone(), map: cone.map }, risen: { colour: own, map: cut ? sheetOf(cut) : cone.map } });
      });
    }
    // The daylight the room throws back: from above in the openings' colour, from below a share of it.
    this.soft = new THREE.HemisphereLight(colour, colour.clone().multiplyScalar(n.bounceBelowTimes), light.strength * n.bounce01);
    this.soft.name = 'the daylight the room throws back';
    this.rig.add(this.soft);
  }

  /**
   * Lays the roof light of the room whose water has risen (the area's id), or of no room (null): the cones of that
   * room which its row of `inside.risenAirByArea` names wear the row's colour and cut, and every other cone wears
   * what it wore on the way in. A look with no such row moves nothing.
   */
  wearRisen(id: string | null): void {
    for (const w of this.worn) {
      const now = w.area === id ? w.risen : w.base;
      w.cone.color.copy(now.colour);
      w.cone.map = now.map;
    }
    // The daylight thrown back on what the eye sees keeps the row's own share (`softTimes`) while the eye stands in
    // the room whose water has risen; in every other room, and with no such number, the whole, as on the way in.
    this.risenSoft = id !== null ? this.softTimesByArea.get(id) ?? 1 : 1;
    this.soft.intensity = this.strength * this.share * this.on * this.risenSoft;
  }

  /** Draws one light group alone (the `light` view), or all of them with null. */
  showAlone(group: string | null): void {
    const on = group === null || group === this.group ? 1 : 0;
    this.on = on;
    for (const cone of this.cones) cone.intensity = this.strength * on;
    this.soft.intensity = this.strength * this.share * on * this.risenSoft;
  }

  /**
   * Lays the inside's light on the grey stand-ins of a group for one sample, and hands back what puts them as they
   * were. The drawer draws a stand-in unlit, in a fixed pale grey for each way a face looks: inside, under the
   * inside's own light, such a box stood out pale and flat in a dark room. Here it wears the one plain grey the look
   * file gives a stand-in (`standIn`), as it does outside, so that a box in the dark is dark. In the view that shows
   * the light without surfaces (`white`) it is white.
   */
  lightStandIns(group: THREE.Object3D, white: boolean): () => void {
    const grey = white ? 1 : this.standIn.albedo01;
    this.plain.color.setRGB(grey, grey, grey, THREE.LinearSRGBColorSpace);
    const were: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh === true && (o.userData as { standIn?: unknown }).standIn === true) {
        were.push([mesh, mesh.material]);
        mesh.material = this.plain;
      }
    });
    return () => {
      for (const [mesh, material] of were) mesh.material = material;
    };
  }
}
