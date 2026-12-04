// The first light of the inside (kit/04-LOOK.md, 3. The light: "Daylight falls through the holes in the roof in
// pale gold-white shafts ... and lands in bright patches on the floor. ... What neither reaches is dark, and the
// shapes in it can still be made out."). Every light here comes from a thing world/layout.json gives: each entry
// of an inside area's `fires` whose `state` is the look file's `inside.shaftState` is daylight through an
// opening, the group `openings`. It is drawn as one narrow cone that starts far behind the opening, so its rays
// run almost side by side as the sun's do, and it lights what stands in it and a patch where it lands. The soft
// light is the same daylight thrown back by the room: a small share of it, from all round.
//
// Not here yet, and said so: the cone casts no shadow (a root in the shaft does not shade the floor under it);
// the shaft in the mist and the dust; the lantern; the heart's sun through the leaves; the net of light on the
// roof of the flooded room.
import * as THREE from 'three';
import type { LookNumbers, Triple } from './look.ts';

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
}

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
      let through: Triple = p;
      let halfWidthM = inside.shaftHalfWidthM;
      if (holds) {
        const centre = holds.centre as Triple;
        const size = holds.size as Triple;
        // An opening is a hole through a wall or a roof, and its box is thinnest through it. The shaft's middle passes
        // the middle of the opening (kit/03-METHOD.md, Fog and sun shafts; the manager's answer of 11:00 PM MT, Dec 3,
        // 2026: "light the whole opening, straight down, with the shaft's middle under the void's centre").
        const out = size.indexOf(Math.min(...size));
        if (along[out] === 0) throw new Error(`The shaft "${fire.name}" runs along the wall or the roof its opening is cut through: it never comes in.`);
        through = [centre[0], centre[1], centre[2]];
        halfWidthM = [0, 1, 2].filter((i) => i !== out).reduce((sum, i) => sum + size[i], 0) / 4;
      }
      shafts.push({ area: String(area.id), name: fire.name, at: p, through, along, halfWidthM, fromM });
    }
  }
  for (const name of Object.keys(inside.shaftAlongByFire)) {
    if (!shafts.some((s) => s.name === name)) throw new Error(`\`inside.shaftAlongByFire\` of the look file names "${name}", and no inside area of world/layout.json has such an entry of \`fires\` in the state "${inside.shaftState}".`);
  }
  for (const name of Object.keys(inside.shaftFromMByFire)) {
    if (!shafts.some((s) => s.name === name)) throw new Error(`\`inside.shaftFromMByFire\` of the look file names "${name}", and no inside area of world/layout.json has such an entry of \`fires\` in the state "${inside.shaftState}".`);
  }
  return shafts;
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

  constructor(facts: { look: LookNumbers; layout: unknown; openings: string }) {
    const { look, layout, openings } = facts;
    const light = look.lightGroups[openings];
    if (!light) throw new Error(`The look file has no light group "${openings}": the inside has no daylight.`);
    const n = look.inside;
    const colour = new THREE.Color().setRGB(light.colour[0], light.colour[1], light.colour[2], THREE.LinearSRGBColorSpace);
    this.group = openings;
    this.strength = light.strength;
    this.share = n.bounce01;
    this.shafts = shaftsOf(layout, n);
    this.rig.name = 'the light of the inside';
    this.cones = this.shafts.map((shaft) => {
      // The cone starts behind the opening and is as wide as the opening where it passes it. From far behind
      // (`shaftFromM`) its sides run side by side, a beam of the sun; from near behind (the look file's own length for
      // that opening, `shaftFromMByFire`) it spreads below the opening, the soft daylight of a hole.
      const cone = new THREE.SpotLight(colour, light.strength, 0, Math.atan2(shaft.halfWidthM, shaft.fromM), n.shaftSoft01, 0);
      cone.name = shaft.name;
      const t = shaft.through;
      cone.position.set(t[0] - shaft.along[0] * shaft.fromM, t[1] - shaft.along[1] * shaft.fromM, t[2] - shaft.along[2] * shaft.fromM);
      cone.target.position.set(t[0] + shaft.along[0], t[1] + shaft.along[1], t[2] + shaft.along[2]);
      this.rig.add(cone, cone.target);
      return cone;
    });
    // The daylight the room throws back: from above in the openings' colour, from below a share of it.
    this.soft = new THREE.HemisphereLight(colour, colour.clone().multiplyScalar(n.bounceBelow01), light.strength * n.bounce01);
    this.soft.name = 'the daylight the room throws back';
    this.rig.add(this.soft);
  }

  /** Draws one light group alone (the `light` view), or all of them with null. */
  showAlone(group: string | null): void {
    const on = group === null || group === this.group ? 1 : 0;
    for (const cone of this.cones) cone.intensity = this.strength * on;
    this.soft.intensity = this.strength * this.share * on;
  }
}
