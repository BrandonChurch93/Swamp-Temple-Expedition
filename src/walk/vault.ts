import { hash01, hashText } from '../core/random.ts';
import type { Vec3 } from './contract.ts';

/** The only history. No flight cursor or per-animal state survives a tick. */
export interface Vault { born: number; seed: number }
interface Holes { near: readonly number[]; far: readonly number[]; logs: readonly number[] }
interface Bat { i: number; p: Vec3 }
const lane = hashText('roots/vault');
const radiusM = .1; // .20 m span

function mix(a: Vec3, b: Vec3, u: number): Vec3 {
  return [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]), a[2] + u * (b[2] - a[2])];
}

/** One corner cut, then distance, not point number. Keep both endpoints. */
function along(points: Vec3[], u: number): Vec3 {
  const last = points[points.length - 1];
  if (u <= 0) return points[0];
  if (u >= 1) return last;
  const path = [points[0]];
  for (let j = 1; j < points.length; j++) {
    const a = points[j - 1], b = points[j];
    path.push(mix(a, b, .17), mix(a, b, .83));
  }
  path.push(last);
  const lengths = path.slice(1).map(([x, y, z], j) => Math.hypot(x - path[j][0], y - path[j][1], z - path[j][2]));
  let d = lengths.reduce((a, b) => a + b, 0) * u;
  for (let j = 0; j < lengths.length; j++) {
    if (d <= lengths[j]) return mix(path[j], path[j + 1], d / lengths[j]);
    d -= lengths[j];
  }
  return last;
}

// Fixed choreography in metres relative to each layout opening. The first pair thread
// left of the high veil. The lead measured >.123 m static clearance including tick chords
// on the two hall tiers, not moving creatures. Do not jitter the waypoints.
const from = (hole: readonly number[]) => (x: number, y: number, z: number): Vec3 =>
  [hole[0] + x, hole[1] + y, hole[2] + z];

function out(holes: Holes, s: number, far: boolean): Vec3[] {
  const a = from(holes.near), b = from(holes.far);
  const path = [a(.43 * s - .3, -1.26, 7.35), a(-.38 * s - .3, -2.84, 3.75),
    a(-.05, -.46, 1.82), a(-.05, -.45, .59)];
  if (far) path.push(
    b(.12, -1.3, 4.85), b(-.06, -1.98, 3.95), b(-.16, -2.22, 3.47), b(-.04, -2.1, 3.17),
    b(-.1, -2.16, 2.57), b(-.14, -2.24, 2.29), b(-.5, -2.18, 2.02), b(-.49, -2.16, 1.83),
    b(-.64, -2.05, 1.5), b(-.55, -1.41, .9), b(-.68, -1.36, .55), b(-.98, -1.21, .07),
    b(-.83, -1.25, -.23), b(-.45, -.89, -.2), b(0, -.36, -.25), b(0, .77, -.25));
  else path.push(a(-.3, -.4, .15), a(-.3, .77, -.09));
  return path;
}

// One global clock through turnbacks and setbacks. Leave at least a second of quiet
// at each edge of every twelve-second interval. No scan back to the birth tick.
function crossing(vault: Vault, age: number, hz: number) {
  const elapsed = age - 3 * hz;
  const window = Math.floor(elapsed / (12 * hz));
  const onset = hz + Math.floor(hash01(vault.seed, lane, window, 1) * (9 * hz + 1));
  return { window, t: elapsed % (12 * hz) - onset };
}

/** A candidate only: the actual flight still has to clear the walker in this room. */
export function flightOnset(vault: Vault, tick: number, tickSeconds: number): 0 | 8 | undefined {
  const age = tick - vault.born;
  if (age === 0) return 0;
  const hz = Math.round(1 / tickSeconds);
  if (age >= 3 * hz && crossing(vault, age, hz).t === 0) return 8;
}

/** Point 23 of 02: eight departures, then a single crossing now and then. Times on the
 * departure sheet are at 60 Hz; round absolute keys once at the world's tick rate. */
export function flightAt(vault: Vault, tick: number, tickSeconds: number, room: string | undefined,
  downM: number, headTopM: number, holes: Holes): Bat[] {
  const age = tick - vault.born;
  if (age < 0) return [];
  const hz = Math.round(1 / tickSeconds);
  const key = (n: number) => Math.round(n * hz / 60);
  const bats: Bat[] = [];
  function add(i: number, path: Vec3[], u: number) {
    // Suppress the whole low lane rather than flattening it or moving it into stone.
    if (path.some(p => p[1] - downM - radiusM <= headTopM)) return;
    const p = along(path, u);
    p[1] -= downM;
    bats.push({ i, p });
  }
  if (age < 3 * hz) {
    const sign = hash01(vault.seed, lane) < .5 ? -1 : 1;
    for (let i = 0; i < 8; i++) {
      const start = key(i * 8), end = key(i * 8 + (i < 2 ? 168 : 96));
      if (age >= start && age <= end) add(i, out(holes, i % 2 ? -sign : sign, i < 2), (age - start) / (end - start));
    }
    return bats;
  }
  if (room !== 'roots' && room !== 'logrun') return [];
  const { window, t } = crossing(vault, age, hz);
  if (t < 0 || t >= hz) return [];
  const a = from(holes.near), b = from(holes.logs);
  const path = room === 'roots'
    ? [a(-1.66, -2.5, 3.55), a(-.58, -2.19, 3.23), a(1.04, -2.57, 2.55)]
    : [b(-.9, -.6, -.04), b(0, -.69, -.01), b(.95, -.56, -.04)];
  const u = t / Math.max(1, hz - 1);
  add(8, path, hash01(vault.seed, lane, window, 2) < .5 ? u : 1 - u);
  return bats;
}
