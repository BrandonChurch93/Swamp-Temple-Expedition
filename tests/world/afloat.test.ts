// What rides the swamp's water beside the duckweed (src/world/afloat.ts): the scum, the floating leaves and the
// parting of all three where something passes (kit/03-METHOD.md, Water). Held by numbers and by the shader's own
// lines; no picture is drawn here.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { leafCover, leafHash, leafMeanCover, leafOf, leafPlace, leafReachM, partOpen, scumShare } from '../../src/world/afloat.ts';
import { readLook } from '../../src/world/look.ts';
import { wakeSlots } from '../../src/world/outside.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const config = readRawConfig(root) as { look: { file: string; lightGroups: string[] }; world: { layout: { path: string } } };
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const raw = () => read(config.look.file) as Record<string, Record<string, unknown>>;
const look = readLook(raw(), config.look.lightGroups, areaIds);
const w = look.water;
const seed = 1936;
const open = () => 0;
const shore = () => 1;
const source = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
const start = source.indexOf('const waterFrag = (waves: number, rings: number, wakes: number) =>');
const frag = source.slice(start, source.indexOf('`;', start));

describe('the scum on the water', () => {
  it('lies in patches on open water and at every waterline, by the look file\'s numbers', () => {
    // On open water the patch noise alone decides: none where it is low, a full patch where it is high.
    expect(scumShare(0, 0, w)).toBe(0);
    expect(scumShare(1, 0, w)).toBe(1);
    expect(scumShare(1 - w.scumCover01, 0, w)).toBeCloseTo(0.5, 9);
    // More noise is never less scum, and more shore is never less.
    for (let f = 0; f < 1; f += 0.05) {
      expect(scumShare(f + 0.05, 0, w)).toBeGreaterThanOrEqual(scumShare(f, 0, w));
      expect(scumShare(f, 1, w)).toBeGreaterThanOrEqual(scumShare(f, 0, w));
    }
    // At a waterline (the shore's whole share) the skin is there over nearly all the noise holds.
    let there = 0;
    for (let f = 0.005; f < 1; f += 0.01) if (scumShare(f, 1, w) > 0.5) there += 1;
    expect(there).toBeGreaterThanOrEqual(80);
    // With no shore's pull and no cover there is none anywhere.
    expect(scumShare(0.7, 1, { ...w, scumShore01: 0, scumCover01: 0 })).toBe(0);
  });

  it('is drawn in the water\'s own shader under the duckweed, as a thin skin, with the look file\'s numbers and no number of the code', () => {
    const scum = frag.indexOf('float scum = smoothstep(uScumShape.y - uScumShape.z, uScumShape.y + uScumShape.z, scumAt) * uScum.a * (1.0 - open);');
    expect(scum).toBeGreaterThan(0);
    expect(frag.indexOf('col = mix(col, uScum.rgb * light, scum);')).toBeGreaterThan(scum);
    expect(frag.indexOf('col = mix(col, weedCol + refl * uWeedSpeck.w, weed);')).toBeGreaterThan(frag.indexOf('col = mix(col, uScum.rgb * light, scum);'));
    expect(source).toContain('uScum: { value: new THREE.Vector4(w.scumColour[0] * w.weedLight, w.scumColour[1] * w.weedLight, w.scumColour[2] * w.weedLight, w.scumFilm01) }');
    expect(source).toContain('uScumShape: { value: new THREE.Vector4(1 / w.scumPatchM, 1 - w.scumCover01, w.scumEdge01, w.scumShore01) }');
  });
});

describe('the floating leaves', () => {
  it('have their numbers from three whole numbers, the same at every asking', () => {
    expect(leafHash(3, -7, seed)).toEqual(leafHash(3, -7, seed));
    expect(leafHash(3, -7, seed)).not.toEqual(leafHash(4, -7, seed));
    expect(leafHash(3, -7, seed)).not.toEqual(leafHash(3, -6, seed));
    expect(leafHash(3, -7, seed)).not.toEqual(leafHash(3, -7, seed + 1));
    for (const n of leafHash(-12, 5, seed)) {
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(2 ** 32);
    }
    // The shader takes the same steps.
    expect(frag).toContain('v = v * 1664525u + 1013904223u;');
    expect(frag).toContain('v ^= v >> 16u;');
    expect(frag.match(/v\.x \+= v\.y \* v\.z; v\.y \+= v\.z \* v\.x; v\.z \+= v\.x \* v\.y;/g)).toHaveLength(2);
  });

  it('are placed by the seed: thin on open water, thick where the shore gathers them, never in rows', () => {
    let onOpen = 0;
    let atShore = 0;
    const cells = 100;
    const inCellX: number[] = [];
    for (let z = -cells / 2; z < cells / 2; z += 1) for (let x = -cells / 2; x < cells / 2; x += 1) {
      const leaf = leafOf(x, z, seed, w, open);
      if (leaf) {
        onOpen += 1;
        inCellX.push(leaf.homeX / w.leafCellM - x);
        // A leaf rests in its own cell.
        expect(leaf.homeX / w.leafCellM - x).toBeGreaterThanOrEqual(0);
        expect(leaf.homeX / w.leafCellM - x).toBeLessThan(1);
        expect(leaf.homeZ / w.leafCellM - z).toBeGreaterThanOrEqual(0);
        expect(leaf.homeZ / w.leafCellM - z).toBeLessThan(1);
        expect(leaf.lengthM).toBeLessThanOrEqual(w.leafLengthM);
        expect(leaf.lengthM).toBeGreaterThanOrEqual(w.leafLengthM * (1 - w.leafSmall01) - 1e-12);
        expect(leaf.widthM).toBeCloseTo(leaf.lengthM * w.leafWidth01, 12);
        expect(leaf.shade01).toBeLessThanOrEqual(1);
        expect(leaf.shade01).toBeGreaterThanOrEqual(1 - w.leafShade01 - 1e-12);
      }
      if (leafOf(x, z, seed, w, shore)) atShore += 1;
    }
    const all = cells * cells;
    expect(onOpen / all).toBeGreaterThan(w.leafShare01 * 0.85);
    expect(onOpen / all).toBeLessThan(w.leafShare01 * 1.15);
    expect(atShore / all).toBeGreaterThan((w.leafShare01 + w.leafShore01) * 0.85);
    expect(atShore).toBeGreaterThan(onOpen);
    // No rows: the places within the cells fill every tenth of a cell's width about alike.
    const tenths = Array.from({ length: 10 }, () => 0);
    for (const at of inCellX) tenths[Math.min(9, Math.floor(at * 10))] += 1;
    for (const count of tenths) {
      expect(count).toBeGreaterThan(inCellX.length / 10 * 0.6);
      expect(count).toBeLessThan(inCellX.length / 10 * 1.4);
    }
    // Another seed, other leaves.
    let same = 0;
    for (let x = 0; x < 200; x += 1) if ((leafOf(x, 0, seed, w, open) === null) === (leafOf(x, 0, seed + 1, w, open) === null)) same += 1;
    expect(same).toBeLessThan(200);
  });

  it('drift on a small round as a function of the time alone, and stay inside half a cell', () => {
    expect(leafReachM(w)).toBeLessThanOrEqual(w.leafCellM / 2);
    let leaf = null;
    let cellX = 0;
    for (; leaf === null; cellX += 1) leaf = leafOf(cellX, 3, seed, w, open);
    const at0 = leafPlace(leaf, 0, w);
    const at20 = leafPlace(leaf, 20, w);
    expect(leafPlace(leaf, 20, w)).toEqual(at20);
    expect(Math.hypot(at0[0] - leaf.homeX, at0[1] - leaf.homeZ)).toBeCloseTo(w.leafDriftM, 9);
    expect(Math.hypot(at20[0] - leaf.homeX, at20[1] - leaf.homeZ)).toBeCloseTo(w.leafDriftM, 9);
    // In 20 seconds it has gone 20 seconds of its speed along its round (the chord is a little shorter than the way).
    const moved = Math.hypot(at20[0] - at0[0], at20[1] - at0[1]);
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThanOrEqual(w.leafDriftMps * 20 + 1e-9);
    // A leaf that may not drift lies still.
    expect(leafPlace(leaf, 20, { ...w, leafDriftM: 0 })).toEqual([leaf.homeX, leaf.homeZ]);
    // A file whose leaf would leave half its cell fails loudly.
    const file = raw();
    (file.water as { leafDriftM: number }).leafDriftM = w.leafCellM;
    expect(() => readLook(file, config.look.lightGroups, areaIds)).toThrow(/stays inside half of `leafCellM`/);
  });

  it('cover the water where a leaf lies and nowhere else, with a leaf\'s outline', () => {
    let leaf = null;
    let cellX = 0;
    for (; leaf === null; cellX += 1) leaf = leafOf(cellX, -4, seed, w, open);
    const [x, z] = leafPlace(leaf, 7, w);
    const fine = 0.0005;
    // At its middle the leaf covers the water whole.
    expect(leafCover(x, z, 7, seed, w, open, fine).cover01).toBe(1);
    expect(leafCover(x, z, 7, seed, w, open, fine).shade01).toBe(leaf.shade01);
    const along = [Math.cos(leaf.turn), Math.sin(leaf.turn)];
    const across = [-along[1], along[0]];
    // Along it: covered to just short of its point, bare just past it.
    const half = leaf.lengthM / 2;
    expect(leafCover(x + along[0] * half * 0.5, z + along[1] * half * 0.5, 7, seed, w, open, fine).cover01).toBe(1);
    // Across it at the middle: covered inside half its width, and the outline narrows toward the point.
    expect(leafCover(x + across[0] * leaf.widthM * 0.4, z + across[1] * leaf.widthM * 0.4, 7, seed, w, open, fine).cover01).toBe(1);
    const nearPoint = [x + along[0] * half * 0.9, z + along[1] * half * 0.9];
    expect(leafCover(nearPoint[0] + across[0] * leaf.widthM * 0.4, nearPoint[1] + across[1] * leaf.widthM * 0.4, 7, seed, w, open, fine).cover01).toBeLessThan(1);
    // Over all the water the leaves cover about the share the far water shows.
    let sum = 0;
    let count = 0;
    for (let pz = 0; pz < 36; pz += 0.02) for (let px = 0; px < 36; px += 0.02) { sum += leafCover(px, pz, 0, seed, w, open, fine).cover01; count += 1; }
    expect(sum / count).toBeGreaterThan(leafMeanCover(w) * 0.7);
    expect(sum / count).toBeLessThan(leafMeanCover(w) * 1.3);
    expect(leafMeanCover({ ...w, leafShare01: 0 })).toBe(0);
  });

  it('are drawn in the water\'s own shader, over the duckweed, with the look file\'s numbers, the seed and no mesh', () => {
    const leaves = frag.indexOf('leaves = mix(leaves, uLeafDrift.z, leafFine) * (1.0 - open);');
    expect(leaves).toBeGreaterThan(frag.indexOf('col = mix(col, weedCol + refl * uWeedSpeck.w, weed);'));
    expect(frag).toContain('ivec2 leafBase = ivec2(floor(vWorld.xz * uLeaf.x - 0.5));');
    expect(frag).toContain('if (r0.z >= uLeaf.z + uLeaf.w * texture(tShore, (home - uShore.xy) * uShore.zw).r) continue;');
    expect(frag).toContain('float swing = 6.2831853 * r1.y + uTime * uLeafDrift.y;');
    expect(source).toContain('uLeaf: { value: new THREE.Vector4(1 / w.leafCellM, w.leafCellM, w.leafShare01, w.leafShore01) }');
    expect(source).toContain('uLeafSize: { value: new THREE.Vector4(w.leafLengthM, w.leafWidth01, w.leafSmall01, w.leafShade01) }');
    expect(source).toContain('uLeafDrift: { value: new THREE.Vector3(w.leafDriftM, w.leafDriftM > 0 ? w.leafDriftMps / w.leafDriftM : 0, leafMeanCover(w)) }');
    expect(source).toContain('uLeafColor: { value: vec(w.leafColour, w.weedLight) }, uLeafSeed: { value: facts.seed | 0 }, uPart: { value: w.partShare01 }');
    expect(source.match(/new THREE\.(Mesh|[A-Za-z]*Geometry)\([^)]*([Ll]eaf|[Ss]cum)/g)).toBeNull();
    // The surface lets nothing through where a leaf or the skin lies.
    expect(frag).toContain('gl_FragColor = vec4(col, 1.0 - (1.0 - fres) * (1.0 - weed) * (1.0 - glint) * (1.0 - scum) * (1.0 - leaves));');
  });
});

describe('the parting where something passes', () => {
  const ring = { x: 2, z: -5, bornSeconds: 10, strength: 1 };

  it('opens the water inside the round a ring has run over, and closes again as the ring dies', () => {
    // Before the ring is born, and with no mark, nothing is open.
    expect(partOpen(2, -5, 9, [ring], [], w)).toBe(0);
    expect(partOpen(2, -5, 12, [], [], w)).toBe(0);
    // Once the ring's front has run past its own soft width, the middle lies open by the share the ring still has;
    // beyond the front nothing does.
    const age = 2 * w.ringWidthM / w.ringSpeedMps;
    const front = w.ringSpeedMps * age;
    expect(partOpen(2, -5, 10 + age, [ring], [], w)).toBeCloseTo(w.partShare01 * Math.exp(-age / w.ringLifeSeconds), 9);
    expect(partOpen(2 + front + w.ringWidthM + 0.01, -5, 10 + age, [ring], [], w)).toBe(0);
    // Inward is never less open than outward.
    for (let d = 0; d < front + w.ringWidthM; d += 0.05) expect(partOpen(2 + d, -5, 10 + age, [ring], [], w)).toBeGreaterThanOrEqual(partOpen(2 + d + 0.05, -5, 10 + age, [ring], [], w));
    // Later the middle has closed further, and long after it has closed.
    expect(partOpen(2, -5, 20, [ring], [], w)).toBeLessThan(partOpen(2, -5, 14, [ring], [], w));
    expect(partOpen(2, -5, 10 + 20 * w.ringLifeSeconds, [ring], [], w)).toBeLessThan(1e-6);
    // A weaker ring opens less, and a share of nought opens nothing.
    expect(partOpen(2, -5, 14, [{ ...ring, strength: 0.5 }], [], w)).toBeCloseTo(partOpen(2, -5, 14, [ring], [], w) / 2, 9);
    expect(partOpen(2, -5, 14, [ring], [], { ...w, partShare01: 0 })).toBe(0);
    // Never over the look's share.
    expect(partOpen(2, -5, 14, [{ ...ring, strength: 5 }], [], w)).toBeLessThanOrEqual(w.partShare01);
  });

  it('opens the water inside the V behind a thing that moves, and nowhere before it or outside its arms', () => {
    const [slot] = wakeSlots([{ x: 2, z: -5, heading: [0, -1], speedMps: 1, strong01: 1 }], 1, w.wakeLifeSeconds);
    const band = w.wakeCrests * w.wakeCrestWidthM / 2;
    const tan = Math.tan(w.wakeHalfAngleDeg * Math.PI / 180);
    // Before the mark and at it: closed.
    for (let aside = -3; aside <= 3; aside += 0.25) expect(partOpen(2 + aside, -6, 0, [], [slot], w)).toBe(0);
    expect(partOpen(2, -5, 0, [], [slot], w)).toBe(0);
    // Behind it on its own line: open, by what the wake still has there.
    const behind = 2;
    const mid = partOpen(2, -5 + behind, 0, [], [slot], w);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThanOrEqual(w.partShare01 * Math.exp(-behind / (1 * w.wakeLifeSeconds)) + 1e-12);
    // Well outside an arm: closed. Both sides alike.
    const outside = behind * tan + 2 * band + 0.5;
    expect(partOpen(2 + outside, -5 + behind, 0, [], [slot], w)).toBe(0);
    expect(partOpen(2 - outside, -5 + behind, 0, [], [slot], w)).toBe(0);
    expect(partOpen(2 - 0.2, -5 + behind, 0, [], [slot], w)).toBeCloseTo(partOpen(2 + 0.2, -5 + behind, 0, [], [slot], w), 9);
    // Further behind it has closed further; a weaker mark opens less.
    expect(partOpen(2, -5 + 3 * behind, 0, [], [slot], w)).toBeLessThan(mid);
    const [weak] = wakeSlots([{ x: 2, z: -5, heading: [0, -1], speedMps: 1, strong01: 0.5 }], 1, w.wakeLifeSeconds);
    expect(partOpen(2, -5 + behind, 0, [], [weak], w)).toBeCloseTo(mid / 2, 9);
  });

  it('is gathered in the rings\' and the wakes\' own loops of the water\'s shader, and parts the duckweed, the scum and the leaves alike', () => {
    const ringLine = frag.indexOf('open = max(open, uPart * min(ring.w, 1.0) * exp(-age / uRing.w) * (1.0 - smoothstep(-uRing.z, uRing.z, u)));');
    const wakeLine = frag.indexOf('open = max(open, uPart * run.y * exp(-behind / run.x) * (1.0 - smoothstep(-uWakeCrest.y, uWakeCrest.y, u)) * smoothstep(0.0, uWakeCrest.x, behind));');
    expect(ringLine).toBeGreaterThan(frag.indexOf('for (int i = 0; i < ${rings}; i++) {'));
    expect(ringLine).toBeLessThan(frag.indexOf('for (int i = 0; i < ${wakes}; i++) {'));
    expect(wakeLine).toBeGreaterThan(frag.indexOf('for (int i = 0; i < ${wakes}; i++) {'));
    expect(wakeLine).toBeLessThan(frag.indexOf('glint = min(glint, 1.0);'));
    expect(frag).toContain('weed *= 1.0 - open;');
    expect(frag).toContain('* uScum.a * (1.0 - open);');
    expect(frag).toContain('leaves = mix(leaves, uLeafDrift.z, leafFine) * (1.0 - open);');
    // No shape, speed or life of its own: the rings' and the wakes' numbers place it, and one share of the look file.
    expect(frag.match(/uniform float uPart;/g)).toHaveLength(1);
  });
});

describe('the look file\'s numbers of what rides the water', () => {
  it('are first values from the kit\'s words, each with its note, and are read as shares and sizes or fail loudly', () => {
    const file = raw().water as Record<string, unknown>;
    for (const key of ['scumColour', 'scumPatchM', 'scumCover01', 'scumEdge01', 'scumShore01', 'scumFilm01', 'leafCellM', 'leafShare01', 'leafShore01', 'leafLengthM', 'leafSmall01', 'leafWidth01', 'leafColour', 'leafShade01', 'leafDriftM', 'leafDriftMps', 'partShare01']) {
      expect(String(file[`${key}Note`]), key).toMatch(/a first value, set once from the kit's words/);
      expect(String(file[`${key}Note`]), key).toMatch(/unjudged/);
      expect(String(file[`${key}Note`]), key).toMatch(/Duckweed, scum and floating leaves ride the surface and part where something passes/);
      expect((w as unknown as Record<string, unknown>)[key], key).toEqual(file[key]);
    }
    for (const [key, bad, says] of [['scumCover01', 1.5, /a share is 0 to 1/], ['partShare01', -0.1, /a share is 0 to 1/], ['leafShare01', 2, /a share is 0 to 1/], ['scumPatchM', 0, /a size is over 0/], ['leafCellM', 0, /a size is over 0/], ['leafDriftMps', -1, /a leaf's speed is 0/], ['leafWidth01', 0, /over 0 and at most 1/]] as const) {
      const broken = raw();
      (broken.water as Record<string, unknown>)[key] = bad;
      expect(() => readLook(broken, config.look.lightGroups, areaIds), key).toThrow(says);
    }
  });
});
