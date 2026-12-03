// The heavy test scene's pieces, placed by seed (kit/08-BUILD-ORDER.md, Phase 0, step 8).
// Plain test pieces: nothing here ships, and the world's code never imports this folder.
// How the counts were reached: COUNT.md, beside this file.
import { Random } from '../core/random.ts';

export type PieceKind = 'trunk' | 'root' | 'plank' | 'beam' | 'post' | 'vine' | 'drape' | 'moss' | 'leaves' | 'log' | 'branch' | 'fungus';

export interface Piece {
  kind: PieceKind;
  /** The piece's number inside its kind, from 0. */
  index: number;
  /** Metres, in the layout's frame: +y up, forward into the site is -z. */
  position: [number, number, number];
  /** Radians, applied in the order X, Y, Z (three.js Euler 'XYZ'). */
  rotation: [number, number, number];
  scale: [number, number, number];
  /** A base-colour multiplier in linear light. */
  tint: [number, number, number];
  /** For a hanging piece: how far it swings (radians) and at which phase (radians). */
  sway?: [number, number];
}

/** The numbers of the place, from world/layout.json, area 2 (The boardwalk). STATED there. */
export const PLACE = {
  waterY: -1.2,
  bedY: -2.2,
  deckY: -0.7,
  deckWidth: 1.4,
  deckX: 0.5,
  deckStartZ: 61,
  deckEndZ: 40,
  plankWidth: 0.2,
  eyeHeight: 1.65,
  directionToSun: [0.33, 0.259, -0.908] as [number, number, number],
};

/** The count of each kind: the estimate COUNT.md explains. */
export const COUNTS: Record<PieceKind, number> = {
  trunk: 30,
  root: 180,
  plank: 56,
  beam: 17,
  post: 18,
  vine: 58,
  drape: 18,
  moss: 200,
  leaves: 220,
  log: 5,
  branch: 1,
  fungus: 10,
};

export function totalCount(counts: Record<PieceKind, number> = COUNTS): number {
  return Object.values(counts).reduce((a, b) => a + b, 0);
}

/** The unit shape of each kind, in words, so that another tool (the Blender light bake) can build the same pieces. */
export const SHAPES: Record<PieceKind, string> = {
  trunk: 'A round tapered trunk standing on y=0 at its origin, 22 m tall. Radius at height h: 0.55 + 0.85*exp(-h/1.7) m, times 1 + 0.16*exp(-h/2.2)*sin(5*angle + 0.3*h). The base goes 1.2 m under y=0.',
  root: 'An arched root. Its centre line runs from (0,1,0) to (1,-0.55,0): x(t) = t, y(t) = 1 - 1.55*t^1.5 + 0.25*sin(pi*t), z(t) = 0.05*sin(4t), radius 0.075 tapering to 0.025 (unit sizes, then scaled: x by its reach, y by its rise, z by its thickness factor).',
  plank: 'A box 1 x 1 x 1 centred on its origin, scaled to the plank (width, thickness, length along z).',
  beam: 'A box 1 x 1 x 1 centred on its origin, scaled to the cross beam (length along x, height, depth).',
  post: 'A box 1 x 1 x 1 with its top at the origin, scaled to the post (width, height, width).',
  vine: 'A hanging vine. Origin at its top; the centre line runs down to (0,-1,0) with x = 0.5*sin(7t), z = 0.5*sin(5t+1), radius 0.5 in x and z before scale (scale x and z give its thickness in metres, y its length).',
  drape: 'A draped vine: a sagging arc from (-0.5,0,0) to (0.5,0,0), y(t) = -0.3*(1-(2t-1)^2) - 0.02*sin(9t), radius 0.009 (unit sizes, then scaled by span, sag and span).',
  moss: 'A hanging strand of moss. Origin at its top; a strand to (0,-1,0), radius 0.5 at the top tapering to 0.08, before scale.',
  leaves: 'A clump of leaves: 500 flat two-sided quads, each 0.14 to 0.32 across, placed by the stream "testscene.leafshape" inside a ball of radius 1, flattened to 0.55 in y.',
  log: 'A lying log along x from -0.5 to 0.5, radius 0.5 before scale (scale x is its length, y and z its thickness).',
  branch: 'A fallen branch along x from -0.5 to 0.5 with a bend of 0.06 in z, radius 0.5 tapering to 0.2 before scale.',
  fungus: 'A bracket fungus: half a flat disc of radius 1 in the xz plane, 0.25 thick, its straight side at x=0, growing along +x.',
};

function wrapAngle(a: number): number {
  return a - Math.PI * 2 * Math.floor(a / (Math.PI * 2));
}

/**
 * Places every piece from the seed. A stream per kind: a change of one kind's count moves no other kind.
 * The same seed gives the same list, in the same order, on every machine.
 */
export function placePieces(seed: number, counts: Record<PieceKind, number> = COUNTS): Piece[] {
  const random = new Random(seed);
  const pieces: Piece[] = [];
  const add = (kind: PieceKind, p: Omit<Piece, 'kind' | 'index'>) => {
    const index = pieces.filter((q) => q.kind === kind).length;
    pieces.push({ kind, index, ...p });
  };
  const { waterY, bedY, deckY, deckWidth, deckX, deckStartZ, deckEndZ, plankWidth } = PLACE;

  // Trunks. Two near ones frame the broken end, as in S02; eight stand in the fog beyond it; the rest ring the water.
  const tr = random.stream('testscene.trunks');
  const trunks: { x: number; z: number; s: number }[] = [];
  const tryTrunk = (x: number, z: number, s: number): boolean => {
    const clear = 1.5 * s + 1.6;
    if (z > deckEndZ - 2 && z < deckStartZ + 2 && Math.abs(x - deckX) < deckWidth / 2 + clear) return false;
    // Keep the way the camera looks open for a stretch past the break.
    if (z <= deckEndZ - 2 && z > deckEndZ - 16 && Math.abs(x - deckX) < 2.6) return false;
    for (const t of trunks) if (Math.hypot(t.x - x, t.z - z) < 4.2 + 1.4 * (t.s + s)) return false;
    trunks.push({ x, z, s });
    return true;
  };
  if (counts.trunk >= 1) trunks.push({ x: deckX - 3.9 + tr.range(-0.3, 0.3), z: 44.2 + tr.range(-0.5, 0.5), s: 1.05 });
  if (counts.trunk >= 2) trunks.push({ x: deckX + 4.3 + tr.range(-0.3, 0.3), z: 41.6 + tr.range(-0.5, 0.5), s: 0.98 });
  let guard = 0;
  while (trunks.length < Math.min(counts.trunk, 10) && guard < 4000) {
    guard += 1;
    tryTrunk(tr.range(-26, 27), tr.range(2, 36), tr.range(0.7, 1.05));
  }
  while (trunks.length < counts.trunk && guard < 12000) {
    guard += 1;
    const a = tr.range(0, Math.PI * 2);
    const r = tr.range(9, 44);
    tryTrunk(deckX + Math.cos(a) * r, 46 + Math.sin(a) * r * 0.9, tr.range(0.65, 1.1));
  }
  for (const t of trunks) {
    const g = tr.range(0.8, 1.15);
    add('trunk', {
      position: [t.x, waterY, t.z],
      rotation: [tr.range(-0.035, 0.035), tr.range(0, Math.PI * 2), tr.range(-0.035, 0.035)],
      scale: [t.s, tr.range(0.9, 1.2), t.s],
      tint: [0.9 * g, 0.95 * g, 0.88 * g],
    });
  }

  // Roots: arched from each trunk into the water. The near trunks get more.
  const ro = random.stream('testscene.roots');
  const perTrunk = trunks.length ? counts.root / trunks.length : 0;
  let rootsLeft = counts.root;
  trunks.forEach((t, i) => {
    const want = i === trunks.length - 1 ? rootsLeft : Math.min(rootsLeft, Math.round(perTrunk + (i < 2 ? 4 : -8 / Math.max(1, trunks.length - 2))));
    rootsLeft -= want;
    const first = ro.range(0, Math.PI * 2);
    for (let k = 0; k < want; k += 1) {
      const a = wrapAngle(first + (k / Math.max(1, want)) * Math.PI * 2 + ro.range(-0.25, 0.25));
      const reach = ro.range(1.6, 3.8) * t.s;
      const rise = ro.range(0.9, 2.6) * t.s;
      const start = 0.75 * t.s;
      const g = ro.range(0.75, 1.1);
      add('root', {
        position: [t.x + Math.cos(a) * start, waterY - 0.1, t.z - Math.sin(a) * start],
        rotation: [ro.range(-0.12, 0.12), a, 0],
        scale: [reach, rise, ro.range(0.8, 1.5) * t.s],
        tint: [0.85 * g, 0.9 * g, 0.8 * g],
      });
    }
  });

  // The deck: bays of lengthwise planks, seven across, on cross beams and posts. The last bay is broken.
  const dk = random.stream('testscene.deck');
  const across = Math.round(deckWidth / plankWidth);
  const bays = Math.max(1, Math.ceil(counts.plank / across));
  const bayLen = (deckStartZ - deckEndZ) / bays;
  let planks = 0;
  for (let b = 0; b < bays && planks < counts.plank; b += 1) {
    const last = b === bays - 1;
    for (let k = 0; k < across && planks < counts.plank; k += 1) {
      const len = last ? bayLen * dk.range(0.45, 1.02) : bayLen - 0.02;
      const zStart = deckStartZ - b * bayLen;
      const g = dk.range(0.7, 1.1);
      const fallen = last && k === across - 2;
      add('plank', {
        position: [deckX - deckWidth / 2 + (k + 0.5) * plankWidth, deckY - 0.0225 + dk.range(-0.006, 0.006) - (fallen ? 0.28 : 0), zStart - len / 2],
        rotation: [fallen ? -0.22 : dk.range(-0.004, 0.004), dk.range(-0.006, 0.006), dk.range(-0.02, 0.02)],
        scale: [plankWidth - dk.range(0.008, 0.02), 0.045, len],
        tint: [g, 0.93 * g, 0.84 * g],
      });
      planks += 1;
    }
  }
  for (let i = 0; i < counts.beam; i += 1) {
    const z = deckStartZ - 0.15 - (i / Math.max(1, counts.beam - 1)) * (deckStartZ - deckEndZ - 0.9);
    const g = dk.range(0.6, 0.9);
    add('beam', {
      position: [deckX, deckY - 0.045 - 0.07, z],
      rotation: [0, dk.range(-0.02, 0.02), dk.range(-0.01, 0.01)],
      scale: [deckWidth + 0.3, 0.14, 0.12],
      tint: [g, 0.92 * g, 0.82 * g],
    });
  }
  for (let i = 0; i < counts.post; i += 1) {
    const pair = Math.floor(i / 2);
    const pairs = Math.ceil(counts.post / 2);
    const z = deckStartZ - 0.15 - (pair / Math.max(1, pairs - 1)) * (deckStartZ - deckEndZ - 0.9);
    const side = i % 2 === 0 ? -1 : 1;
    const g = dk.range(0.55, 0.85);
    add('post', {
      position: [deckX + side * (deckWidth / 2 + 0.06), deckY + dk.range(-0.02, 0.35), z + dk.range(-0.05, 0.05)],
      rotation: [dk.range(-0.05, 0.05), dk.range(0, 0.4), dk.range(-0.05, 0.05)],
      scale: [0.16, deckY - bedY + 0.6, 0.16],
      tint: [g, 0.92 * g, 0.8 * g],
    });
  }

  // Hanging things. Thick vines hang near the near trunks and over the way; a curtain of thin ones hangs past the break.
  const vi = random.stream('testscene.vines');
  const thick = Math.min(counts.vine, 18);
  for (let i = 0; i < counts.vine; i += 1) {
    const isThick = i < thick;
    let x: number;
    let z: number;
    if (isThick) {
      const t = trunks.length ? trunks[i % Math.min(trunks.length, 12)] : { x: 0, z: 40, s: 1 };
      const a = vi.range(0, Math.PI * 2);
      const r = vi.range(1.4, 4.5);
      x = t.x + Math.cos(a) * r;
      z = t.z + Math.sin(a) * r;
    } else {
      // The vine curtain: 1.8 m wide, on the right past the break.
      x = deckX + 2.2 + vi.range(0, 1.8);
      z = deckEndZ - 5.5 + vi.range(-0.25, 0.25);
    }
    const top = isThick ? vi.range(9, 15) : vi.range(4.6, 5.4);
    const len = isThick ? vi.range(6.2, top - waterY - 0.3) : vi.range(2.6, 3.6);
    const w = isThick ? vi.range(0.05, 0.12) : vi.range(0.012, 0.03);
    const g = vi.range(0.7, 1.05);
    add('vine', {
      position: [x, top, z],
      rotation: [vi.range(-0.03, 0.03), vi.range(0, Math.PI * 2), vi.range(-0.03, 0.03)],
      scale: [w, len, w],
      tint: [0.8 * g, 0.9 * g, 0.7 * g],
      sway: [isThick ? vi.range(0.004, 0.012) : vi.range(0.01, 0.03), vi.range(0, Math.PI * 2)],
    });
  }
  const dr = random.stream('testscene.drapes');
  for (let i = 0; i < counts.drape; i += 1) {
    const a = trunks.length ? trunks[i % Math.min(trunks.length, 10)] : { x: -3, z: 44, s: 1 };
    const span = dr.range(5, 11);
    const yaw = dr.range(0, Math.PI * 2);
    const g = dr.range(0.7, 1.0);
    add('drape', {
      position: [a.x + Math.cos(yaw) * span * 0.5, dr.range(4.5, 11), a.z - Math.sin(yaw) * span * 0.5],
      rotation: [0, yaw, dr.range(-0.25, 0.25)],
      scale: [span, dr.range(3, 7), span],
      tint: [0.8 * g, 0.86 * g, 0.7 * g],
    });
  }
  const mo = random.stream('testscene.moss');
  for (let i = 0; i < counts.moss; i += 1) {
    const near = i < counts.moss * 0.45;
    const x = near ? deckX + mo.range(-7, 8) : mo.range(-30, 31);
    const z = near ? mo.range(34, 60) : mo.range(0, 70);
    const g = mo.range(0.6, 1.1);
    add('moss', {
      position: [x, mo.range(4.2, 11), z],
      rotation: [mo.range(-0.05, 0.05), mo.range(0, Math.PI * 2), mo.range(-0.05, 0.05)],
      scale: [mo.range(0.05, 0.16), mo.range(1, 3), mo.range(0.02, 0.05)],
      tint: [0.62 * g, 0.72 * g, 0.5 * g],
      sway: [mo.range(0.02, 0.06), mo.range(0, Math.PI * 2)],
    });
  }

  // The canopy: clumps of leaves with gaps between them, which cut the sun into shafts.
  const le = random.stream('testscene.leaves');
  for (let i = 0; i < counts.leaves; i += 1) {
    let x = 0;
    let z = 0;
    let y = 0;
    for (let tries = 0; tries < 6; tries += 1) {
      x = le.range(-46, 48);
      z = le.range(-34, 72);
      y = le.range(7.5, 19);
      // Gaps: a slow wave across the canopy leaves lanes open for the light.
      const lane = Math.sin(x * 0.21 + 1.3) * Math.sin(z * 0.17 + 0.4) + 0.35 * Math.sin(x * 0.05 - z * 0.09);
      if (lane < 0.42) break;
    }
    const s = le.range(1.8, 3.6);
    const g = le.range(0.6, 1.1);
    add('leaves', {
      position: [x, y, z],
      rotation: [le.range(-0.3, 0.3), le.range(0, Math.PI * 2), le.range(-0.3, 0.3)],
      scale: [s, s * le.range(0.7, 1.1), s],
      tint: [0.55 * g, 0.75 * g, 0.4 * g],
    });
  }

  // Low things: the pale sunken logs right of the break, the fallen branch, the bracket fungi on the near trunks.
  const lo = random.stream('testscene.low');
  for (let i = 0; i < counts.log; i += 1) {
    const g = lo.range(0.9, 1.2);
    add('log', {
      position: [deckX + 3.2 + lo.range(-0.9, 1.3), waterY - 0.02 - 0.05 * i, deckEndZ - 2.2 + lo.range(-1.6, 1.6)],
      rotation: [lo.range(-0.05, 0.05), lo.range(-0.5, 0.5) + 0.9, lo.range(-0.06, 0.06)],
      scale: [lo.range(2.8, 4.2), lo.range(0.22, 0.34), lo.range(0.22, 0.34)],
      tint: [1.5 * g, 1.42 * g, 1.2 * g],
    });
  }
  for (let i = 0; i < counts.branch; i += 1) {
    add('branch', {
      position: [deckX + lo.range(-0.2, 0.2), deckY + 0.07, deckEndZ + 4.5 + lo.range(-0.5, 0.5)],
      rotation: [0, 0.5 + lo.range(-0.3, 0.3), 0.03],
      scale: [3, 0.11, 0.11],
      tint: [0.8, 0.78, 0.7],
    });
  }
  for (let i = 0; i < counts.fungus; i += 1) {
    const t = trunks.length ? trunks[i % Math.min(2, trunks.length)] : { x: 0, z: 40, s: 1 };
    const a = lo.range(0, Math.PI * 2);
    const h = lo.range(0.5, 2.6);
    const r = (0.55 + 0.85 * Math.exp(-h / 1.7)) * t.s * 0.97;
    const s = lo.range(0.14, 0.3);
    add('fungus', {
      position: [t.x + Math.cos(a) * r, waterY + h, t.z - Math.sin(a) * r],
      rotation: [0, a, lo.range(-0.15, 0.15)],
      scale: [s, s, s],
      tint: [1.3, 1.1, 0.8],
    });
  }
  return pieces;
}

/** The pieces as the file the Blender light bake reads (out/work/testscene/pieces.json). */
export function piecesDocument(seed: number): Record<string, unknown> {
  const pieces = placePieces(seed);
  const counts: Record<string, number> = {};
  for (const p of pieces) counts[p.kind] = (counts[p.kind] ?? 0) + 1;
  return {
    what: 'The placed pieces of the heavy test scene (Phase 0). Plain test pieces: nothing in it ships.',
    seed,
    frame: 'metres; +y up; forward into the site is -z; rotation in radians, Euler order XYZ',
    place: PLACE,
    count: pieces.length,
    counts,
    shapes: SHAPES,
    pieces,
  };
}
