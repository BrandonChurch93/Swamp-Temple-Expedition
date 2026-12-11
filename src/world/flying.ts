// The look's line for water that flies (src/core/draw.ts, `Particles`: a torrent out of a wall, spray where fast
// water meets standing water; the lead's ruling of Dec 11, 2026, 4:54 AM MT; the helper's note n4106). The drawer
// lays one mesh for each source of a picture and fills it with a square for every particle in the air, turned to
// the eyes (src/core/standins.ts: a mesh whose `userData.particles` is true, under the source's part and piece).
// Without a look those squares are flat: one tint, no light. With a look, for the length of a sample the look
// draws, each such mesh wears the look's own material and is drawn in the light of where it flies: the lights of
// its room, or the sun and the sky outside, with the air laid over it by its depth as over everything else. The
// drawer's material is put back before the sample returns, and the mesh's triangles are never touched.
//
// A first pass, to be seen as water that flies and no more: one plain white tone for every name the look has a
// line for, as wet as the look file's wet surfaces (`surfaces.wetRoughness01`), each square lit as the flat face
// it is (it faces the eyes). No value of the look file is added or moved for it. A source that names a surface
// the look has no line for is left as the drawer draws it, and the look says so (`sourceDrawn`).
import * as THREE from 'three';
import type { LookNumbers } from './look.ts';

/** The names of the surfaces of flying water that the look has a line for (the names src/core/draw.ts gives a source's `surface`). */
export const FLYING_SURFACES: readonly string[] = ['torrent-water', 'foam'];

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** A source of particles of a list, as far as the look reads one: the kind, the part, the piece and the surface's name. */
const sourceOf = (thing: unknown): { part: string; piece: string | null; surface: string } | null => {
  if (!isRecord(thing) || thing.is !== 'particles' || typeof thing.part !== 'string' || typeof thing.surface !== 'string') return null;
  return { part: thing.part, piece: typeof thing.piece === 'string' ? thing.piece : null, surface: thing.surface };
};

/** The key a source and its mesh are found by: the part and the piece, as the drawer keeps its meshes. */
const keyOf = (part: string, piece: string | null): string => `${part}\u0000${piece ?? ''}`;

/**
 * Whether the look draws a source of particles with its own line: true where the thing is a source and names a
 * surface of `FLYING_SURFACES`. The answer rests on the source alone, as it is handed: on no camera, no frame and
 * no state of the look's, so that the same answer is given for the same source wherever it is asked. A thing that
 * is no source answers false.
 */
export function sourceDrawn(thing: unknown): boolean {
  const source = sourceOf(thing);
  return source !== null && FLYING_SURFACES.includes(source.surface);
}

/** The sources of a list that the look draws with its own line, each by the key of its part and piece. */
export function sourcesDrawnOf(things: readonly unknown[]): Set<string> {
  const keys = new Set<string>();
  for (const thing of things) {
    const source = sourceOf(thing);
    if (source && sourceDrawn(thing)) keys.add(keyOf(source.part, source.piece));
  }
  return keys;
}

/**
 * Whether a mesh of the drawer's group is the mesh of a source the look draws: it is marked as the drawer marks
 * the mesh of a source (`userData.particles` true, no stand-in), and its part and piece are those of a source of
 * `keys` (sourcesDrawnOf). A stand-in, a built model and a sheet of water of the same part are not.
 */
export function wearsFlying(userData: unknown, keys: ReadonlySet<string>): boolean {
  if (!isRecord(userData) || userData.particles !== true || userData.standIn === true || typeof userData.part !== 'string') return false;
  return keys.has(keyOf(userData.part, typeof userData.piece === 'string' ? userData.piece : null));
}

/** The look's line for water that flies: the one material its meshes wear in a sample of the look. */
export class FlyingWater {
  /** The plain tone of water that flies: white in the light it stands in, as wet as the look's wet surfaces, each square lit as the flat face it is. */
  readonly material: THREE.MeshStandardMaterial;

  constructor(look: Pick<LookNumbers, 'surfaces'>) {
    this.material = new THREE.MeshStandardMaterial({ roughness: look.surfaces.wetRoughness01, metalness: 0, side: THREE.DoubleSide, flatShading: true });
    this.material.color.setRGB(1, 1, 1, THREE.LinearSRGBColorSpace);
  }

  /**
   * Puts the look's material on the mesh of every source of the picture that the look draws (sourceDrawn), and
   * answers what puts the drawer's own back. A mesh of a source the look has no line for, and every other thing
   * of the group, is left as it is. Nothing of a mesh but its material is touched.
   */
  wear(group: THREE.Object3D, things: readonly unknown[]): () => void {
    const keys = sourcesDrawnOf(things);
    const were: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
    if (keys.size > 0) {
      group.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (mesh.isMesh !== true || !wearsFlying(o.userData, keys)) return;
        were.push([mesh, mesh.material]);
        mesh.material = this.material;
      });
    }
    return () => {
      for (const [mesh, material] of were) mesh.material = material;
    };
  }
}
