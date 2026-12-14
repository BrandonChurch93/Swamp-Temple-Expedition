// The look's line for what flies (src/core/draw.ts, `Particles`: a torrent out of a wall, spray where fast water
// meets standing water; the lead's ruling of Dec 11, 2026, 4:54 AM MT; the helper's note n4106). The drawer lays
// one mesh for each source of a picture and fills it with a square for every particle in the air, turned to the
// picture's eyes (src/core/standins.ts: a mesh whose `userData.particles` is true, under the source's part and
// piece). Without a look those squares are flat: one tint, no light. With a look, for the length of a sample the
// look draws, each such mesh wears a material of the look's and is drawn in the light of where it flies: the
// lights of its room, or the sun and the sky outside, with the air laid over it by its depth as over everything
// else. The drawer's material is put back before the sample returns, and the mesh's triangles are never touched.
//
// A source asks for a surface by its name, as a made file names its materials. The look has a line for it where
// the look file has a row of that name (`surfaces.byName`): the particle is drawn in that row's colour as a
// marked point has it (the colour times the row's `secondTint`: on running water the pale tone of its foam and
// spray, as that row's own note says; 1, 1, 1 on nearly every other row), at the row's gloss. And it has a line
// for the one name `FOAM`, which needs no row: white, as wet as the look file's wet surfaces
// (`surfaces.wetRoughness01`). A first pass, to be seen as something that flies and no more: one plain tone a
// name, each square lit as the flat face it is. No value of the look file is added or moved for it, and no row's
// name is written here. A source that names anything else is left as the drawer draws it, and the look says so
// (`sourceDrawn`).
import * as THREE from 'three';
import type { LookNumbers, Triple } from './look.ts';

/** The one name the look draws without a row of the look file: the white of torn water. */
export const FOAM = 'foam';

/** What of the look the line reads: the rows of the surfaces by name, the gloss of a wet surface, the stand-in's gloss (the view of the light). */
export type FlyingLook = { surfaces: Pick<LookNumbers['surfaces'], 'byName' | 'wetRoughness01'>; standIn: Pick<LookNumbers['standIn'], 'roughness01'> };

/** The tone a particle is drawn in: its colour (linear, each part 0 to 1), its gloss and how much of a metal it is. */
export interface FlyingTone { colour: Triple; roughness01: number; metal01: number }

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/**
 * The tone the look draws a particle of a surface in, by the surface's name; null where the look has no line for
 * the name. A row of the look file gives its colour times its second tint (no part over 1), its gloss and its
 * metal; `FOAM` without a row is white and wet.
 */
export function flyingToneOf(surface: string, look: FlyingLook): FlyingTone | null {
  const row = Object.prototype.hasOwnProperty.call(look.surfaces.byName, surface) ? look.surfaces.byName[surface] : null;
  if (row) return { colour: [0, 1, 2].map((i) => Math.min(1, row.colour[i] * row.secondTint[i])) as unknown as Triple, roughness01: row.roughness01, metal01: row.metal01 };
  if (surface === FOAM) return { colour: [1, 1, 1], roughness01: look.surfaces.wetRoughness01, metal01: 0 };
  return null;
}

// Round particles (`puffSoft01` of a surface's row, a key a row may leave out; the lead's ruling of Dec 12, 2026,
// 3:12 PM MT, on the escape: "the spray reads as square confetti: soft round puffs"; the deputy's note n4651 of that
// day: "by a row that only the torrents' surfaces name, off everywhere else"). The drawer's mesh is not touched: a
// particle stays the square of two triangles the drawer lays (src/core/standins.ts, particleTriangles), and the
// look's material of a surface whose row holds the key leaves out the pixels of each square that lie outside the
// circle in it, and thins the circle toward its rim. The mesh has no number that says where in its square a point
// lies, so the vertex shader reads it from the corner's number in the mesh: the drawer writes six corners a
// particle, always in the one order of FLYING_CORNERS (the case of this key holds the drawer's triangles to it).
// The rim is thinned by laying the particle over what stands behind it, as a clear surface of a shape is laid
// (./surfaces.ts, clear01): drawn after everything that is not clear, by how much of it stands at each pixel, and
// it writes no depth, so the air's pass reads what stands behind it there. A pixel drawn whole or not at all by a
// number of its place in the picture was tried first (Dec 12, 2026, 3:36 PM MT) and read at the rough tier as
// ragged stars, not puffs. A surface without the key, foam, and the white of the
// view of the light wear the plain material of before the key stood: no line, no uniform, the same program.
/** The corners of a particle's square in the order the drawer writes them: across and up, each -1 or 1 from its middle. */
export const FLYING_CORNERS: readonly (readonly [number, number])[] = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
const ROUND_KEY = 'look-flying-round';
const ROUND_VERTEX_PARS = /* glsl */ `
varying vec2 vFlyCorner;`;
const ROUND_VERTEX = /* glsl */ `
  int flyCorner = gl_VertexID - 6 * (gl_VertexID / 6);
  vFlyCorner = vec2((flyCorner == 0 || flyCorner == 3 || flyCorner == 5) ? -1.0 : 1.0, (flyCorner == 0 || flyCorner == 1 || flyCorner == 3) ? -1.0 : 1.0);`;
const ROUND_PARS = /* glsl */ `
varying vec2 vFlyCorner;
uniform float uFlySoft;`;
const ROUND = /* glsl */ `
  float flyFromMiddle = length(vFlyCorner);
  if (flyFromMiddle > 1.0) discard;
  diffuseColor.a *= 1.0 - smoothstep(1.0 - max(uFlySoft, 0.0001), 1.0, flyFromMiddle);`;
const ROUND_AT = { vertexPars: '#include <common>', vertex: '#include <begin_vertex>', pars: '#include <common>', lines: '#include <clipping_planes_fragment>' } as const;
/** The lines of the two shaders that draw a particle round, the places they are laid after, and the program's key of a material that holds them. */
export const flyingRoundLines: { vertexPars: string; vertex: string; pars: string; lines: string; at: typeof ROUND_AT; key: string } = { vertexPars: ROUND_VERTEX_PARS, vertex: ROUND_VERTEX, pars: ROUND_PARS, lines: ROUND, at: ROUND_AT, key: ROUND_KEY };
/** How soft the rim of a surface's round particles is, by the look file's row for its name; null where the look has no row of the name or the row leaves the key out: squares, as before the key stood. */
export function flyingRoundOf(surface: string, look: FlyingLook): number | null {
  const row = Object.prototype.hasOwnProperty.call(look.surfaces.byName, surface) ? look.surfaces.byName[surface] : null;
  return row && row.puffSoft01 !== undefined ? row.puffSoft01 : null;
}
/**
 * How much of a round particle is drawn at a point of its square, as the lines above count it: `across` and `up`
 * are the point's place from the square's middle, each -1 to 1. None outside the circle; whole inside the soft rim;
 * from there less toward the rim, evenly both ways (a smooth step).
 */
export function flyingRoundShare(across: number, up: number, soft01: number): number {
  const from = Math.hypot(across, up);
  if (from > 1) return 0;
  const soft = Math.max(soft01, 0.0001);
  const t = Math.min(1, Math.max(0, (from - (1 - soft)) / soft));
  return 1 - t * t * (3 - 2 * t);
}
function layRound(material: THREE.MeshStandardMaterial, soft01: number): void {
  const uniform = { value: soft01 };
  const once = (text: string, at: string): void => {
    const times = text.split(at).length - 1;
    if (times !== 1) throw new Error(`Round particles (puffSoft01 of the look file) find the line "${at}" ${times} times in the shader, not once: they are laid nowhere rather than in a wrong place.`);
  };
  material.onBeforeCompile = (shader) => {
    once(shader.vertexShader, ROUND_AT.vertexPars);
    once(shader.vertexShader, ROUND_AT.vertex);
    once(shader.fragmentShader, ROUND_AT.pars);
    once(shader.fragmentShader, ROUND_AT.lines);
    shader.uniforms.uFlySoft = uniform;
    shader.vertexShader = shader.vertexShader.replace(ROUND_AT.vertexPars, () => `${ROUND_AT.vertexPars}${ROUND_VERTEX_PARS}`).replace(ROUND_AT.vertex, () => `${ROUND_AT.vertex}${ROUND_VERTEX}`);
    shader.fragmentShader = shader.fragmentShader.replace(ROUND_AT.pars, () => `${ROUND_AT.pars}${ROUND_PARS}`).replace(ROUND_AT.lines, () => `${ROUND_AT.lines}${ROUND}`);
  };
  // Laid over what stands behind it by how much of it is drawn at each pixel, after everything that is not clear, and it writes no depth, as a clear surface of a shape does (./surfaces.ts, clear01).
  material.transparent = true;
  material.depthWrite = false;
  // A program of its own: no other standard material shares it.
  material.customProgramCacheKey = () => ROUND_KEY;
}

// Mist (`puffMistM` and `puffMist01` of a surface's row, keys a row may leave out, read only where `puffSoft01`
// stands; the deputy's note n4813 of Dec 13, 2026, 5:07 PM MT, on the blind reader's word of the escape's spray:
// "a clump of same-size round beads, like polystyrene balls": it wants mist and loose drops of unlike sizes). A
// source has one size for all its particles (src/core/draw.ts, sizeM), so the unlike sizes are unlike sources; and
// a source whose particles are wider than the row's `fromM` is laid thinner over what stands behind it, the wider
// the thinner, down to `mist01` of a particle at `toM`: a few wide thin puffs lie over one another as mist. No line
// of a shader is added and none changed: the thinner material is the row's own round one made again (the same
// lines, the same uniform, the same program) with three.js's own opacity under 1, which the round lines multiply
// as they did. A source at `fromM` or under wears the row's one material, the very object, as before the keys
// stood; so does every source of a row without the keys, whatever its size.
/** A row's mist: the side of a particle from which it is laid thinner, the side at which it is thinnest, and how much of it is laid there. Null where the look has no row of the name, or the row leaves out the keys or `puffSoft01`. */
export function flyingMistOf(surface: string, look: FlyingLook): { fromM: number; toM: number; mist01: number } | null {
  const row = Object.prototype.hasOwnProperty.call(look.surfaces.byName, surface) ? look.surfaces.byName[surface] : null;
  return row && row.puffSoft01 !== undefined && row.puffMist !== undefined ? row.puffMist : null;
}
/**
 * How much of a particle of a source is laid, by the side of the source's particles: whole (1) at `fromM` and
 * under, `mist01` at `toM` and over, and between them evenly both ways (a smooth step).
 */
export function flyingMistShare(sizeM: number, mist: { fromM: number; toM: number; mist01: number }): number {
  const t = Math.min(1, Math.max(0, (sizeM - mist.fromM) / (mist.toM - mist.fromM)));
  return 1 + (mist.mist01 - 1) * (t * t * (3 - 2 * t));
}
/** The sources of a list that the look draws with its own line (sourcesDrawnOf): for the key of each one's part and piece, the side of its particles in metres. */
export function sizesDrawnOf(things: readonly unknown[], look: FlyingLook): Map<string, number> {
  const sizes = new Map<string, number>();
  for (const thing of things) {
    const source = sourceOf(thing);
    const sizeM = isRecord(thing) ? thing.sizeM : undefined;
    if (source && typeof sizeM === 'number' && flyingToneOf(source.surface, look) !== null) sizes.set(keyOf(source.part, source.piece), sizeM);
  }
  return sizes;
}
/** The side of the particles of the source a mesh of the drawer's group is the mesh of, by `sizes` (sizesDrawnOf); null for every other thing. */
export function flyingSizeOf(userData: unknown, sizes: ReadonlyMap<string, number>): number | null {
  if (!isSourceMesh(userData)) return null;
  const data = userData as { part: string; piece?: unknown };
  return sizes.get(keyOf(data.part, typeof data.piece === 'string' ? data.piece : null)) ?? null;
}

/** A source of particles of a list, as far as the look reads one: the kind, the part, the piece and the surface's name. */
const sourceOf = (thing: unknown): { part: string; piece: string | null; surface: string } | null => {
  if (!isRecord(thing) || thing.is !== 'particles' || typeof thing.part !== 'string' || typeof thing.surface !== 'string') return null;
  return { part: thing.part, piece: typeof thing.piece === 'string' ? thing.piece : null, surface: thing.surface };
};

/** The key a source and its mesh are found by: the part and the piece, as the drawer keeps its meshes. */
const keyOf = (part: string, piece: string | null): string => `${part}\u0000${piece ?? ''}`;

/**
 * Whether the look draws a source of particles with its own line: true where the thing is a source and the look
 * has a tone for the surface it names (flyingToneOf). The answer rests on the source alone, as it is handed, and
 * on the look file the look was made from: on no camera, no frame and no state of the look's, so that the same
 * answer is given for the same source wherever it is asked. A thing that is no source answers false.
 */
export function sourceDrawn(thing: unknown, look: FlyingLook): boolean {
  const source = sourceOf(thing);
  return source !== null && flyingToneOf(source.surface, look) !== null;
}

/** The sources of a list that the look draws with its own line: for the key of each one's part and piece, the name of its surface. */
export function sourcesDrawnOf(things: readonly unknown[], look: FlyingLook): Map<string, string> {
  const drawn = new Map<string, string>();
  for (const thing of things) {
    const source = sourceOf(thing);
    if (source && flyingToneOf(source.surface, look) !== null) drawn.set(keyOf(source.part, source.piece), source.surface);
  }
  return drawn;
}

/** Whether marks are those of the mesh the drawer lays for a source (`userData.particles` true, under a part). No other mark is read: not whether it counts as a stand-in. */
export function isSourceMesh(userData: unknown): boolean {
  return isRecord(userData) && userData.particles === true && typeof userData.part === 'string';
}

/**
 * The surface a mesh of the drawer's group flies in, where it is the mesh of a source the look draws: its marks
 * are a source's mesh's (isSourceMesh), and its part and piece are those of a source of `drawn` (sourcesDrawnOf).
 * Null for every other thing: a stand-in, a built model and a sheet of water of the same part among them.
 */
export function flyingSurfaceOf(userData: unknown, drawn: ReadonlyMap<string, string>): string | null {
  if (!isSourceMesh(userData)) return null;
  const data = userData as { part: string; piece?: unknown };
  return drawn.get(keyOf(data.part, typeof data.piece === 'string' ? data.piece : null)) ?? null;
}

/** The look's line for what flies: the materials the meshes of the sources wear in a sample of the look. */
export class FlyingWater {
  private readonly look: FlyingLook;
  private readonly byName = new Map<string, THREE.MeshStandardMaterial>();
  /** What every source the look draws wears in the view that shows the light alone: white, as a stand-in is there. */
  readonly white: THREE.MeshStandardMaterial;

  constructor(look: FlyingLook) {
    this.look = look;
    this.white = this.make({ colour: [1, 1, 1], roughness01: look.standIn.roughness01, metal01: 0 });
  }

  /** A plain lit material in a tone: each square is lit as the flat face it is (it faces the eyes; the mesh's own normals point up and are not read), from both sides. */
  private make(tone: FlyingTone): THREE.MeshStandardMaterial {
    const material = new THREE.MeshStandardMaterial({ roughness: tone.roughness01, metalness: tone.metal01, side: THREE.DoubleSide, flatShading: true });
    material.color.setRGB(tone.colour[0], tone.colour[1], tone.colour[2], THREE.LinearSRGBColorSpace);
    return material;
  }

  /** The material the look draws a surface's particles in, one for a name; null where the look has no line for the name. */
  materialOf(surface: string): THREE.MeshStandardMaterial | null {
    const made = this.byName.get(surface);
    if (made) return made;
    const tone = flyingToneOf(surface, this.look);
    if (!tone) return null;
    const material = this.make(tone);
    // Round where the surface's row holds `puffSoft01`; the plain material of before the key stood where it does not.
    const round = flyingRoundOf(surface, this.look);
    if (round !== null) layRound(material, round);
    this.byName.set(surface, material);
    return material;
  }

  /** The thinner materials of mist, one for a surface and a share. */
  private readonly thin = new Map<string, THREE.MeshStandardMaterial>();

  /**
   * The material of a surface's mist for a source whose particles are `sizeM` wide: the row's round material made
   * again and laid thinner (flyingMistShare), one for a surface and a share. Null where the row has no mist or the
   * source's particles are not over the row's `fromM`: such a source wears the row's own material (materialOf).
   */
  mistOf(surface: string, sizeM: number): THREE.MeshStandardMaterial | null {
    const mist = flyingMistOf(surface, this.look);
    const [tone, round] = [flyingToneOf(surface, this.look), flyingRoundOf(surface, this.look)];
    if (!mist || !tone || round === null) return null;
    const share = flyingMistShare(sizeM, mist);
    if (!(share < 1)) return null;
    const key = `${surface}\u0000${share}`;
    const made = this.thin.get(key);
    if (made) return made;
    const material = this.make(tone);
    layRound(material, round);
    material.opacity = share;
    this.thin.set(key, material);
    return material;
  }

  /**
   * Puts the look's material on the mesh of every source of the picture that the look draws (sourceDrawn): the
   * material of its surface, or the white one in the view that shows the light alone. It answers what puts back
   * what each mesh wore. A mesh of a source the look has no line for, and every other thing of the group, is left
   * as it is. Nothing of a mesh but its material is touched.
   */
  wear(group: THREE.Object3D, things: readonly unknown[], lightAlone = false): () => void {
    const drawn = sourcesDrawnOf(things, this.look);
    const sizes = sizesDrawnOf(things, this.look);
    const were: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    if (drawn.size > 0) {
      group.traverse((o) => {
        const mesh = o as THREE.Mesh;
        const surface = mesh.isMesh === true ? flyingSurfaceOf(o.userData, drawn) : null;
        const material = surface === null ? null : lightAlone ? this.white : this.materialOf(surface);
        if (!material) return;
        were.push([mesh, mesh.material]);
        mesh.material = material;
        // Mist: a source of wide particles wears its row's thinner material (mistOf); never in the view of the light alone.
        const sizeM = lightAlone || surface === null ? null : flyingSizeOf(o.userData, sizes);
        const thin = sizeM === null || surface === null ? null : this.mistOf(surface, sizeM);
        if (thin) mesh.material = thin;
      });
    }
    return () => {
      for (let i = were.length - 1; i >= 0; i -= 1) were[i][0].material = were[i][1];
    };
  }
}
