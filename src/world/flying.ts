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
import { TEXELS_KEY, noPatternMark } from './texels.ts';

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
    // In the view of the texture detail (./texels.ts): one plain tone, with no pattern laid over it. Named for the lead's ruling.
    material.userData[TEXELS_KEY] = noPatternMark('water that flies');
    return material;
  }

  /** The material the look draws a surface's particles in, one for a name; null where the look has no line for the name. */
  materialOf(surface: string): THREE.MeshStandardMaterial | null {
    const made = this.byName.get(surface);
    if (made) return made;
    const tone = flyingToneOf(surface, this.look);
    if (!tone) return null;
    const material = this.make(tone);
    this.byName.set(surface, material);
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
    const were: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    if (drawn.size > 0) {
      group.traverse((o) => {
        const mesh = o as THREE.Mesh;
        const surface = mesh.isMesh === true ? flyingSurfaceOf(o.userData, drawn) : null;
        const material = surface === null ? null : lightAlone ? this.white : this.materialOf(surface);
        if (!material) return;
        were.push([mesh, mesh.material]);
        mesh.material = material;
      });
    }
    return () => {
      for (let i = were.length - 1; i >= 0; i -= 1) were[i][0].material = were[i][1];
    };
  }
}
