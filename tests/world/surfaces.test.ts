// The surfaces of the look (src/world/surfaces.ts) and the runs of stand-ins that wear them (src/world/outside.ts,
// standInSurfaces): a surface is found by the name of its material in the look file and by no other, the grain of a
// thing runs where its shape says, and the grain's place in the world comes from the seed alone.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { readRawConfig } from '../../src/core/config-facts.ts';
import { NO_TURN, turnAboutY, type StandIn } from '../../src/core/draw.ts';
import { LEAST_DISTANCE_CHUNK } from '../../src/core/models.ts';
import { readLook } from '../../src/world/look.ts';
import { OutsideLook, standInSurfaces, type Worn } from '../../src/world/outside.ts';
import { COAT_ATTRIBUTE, clearOpacity, coatLines, coatOf, coatSheen, courseJointAt, courseWearAt, coursesOf, grainOffset, leastDecayOf, mossShare, rimShare, rimUnderShadow, lampThroughLines, lampThroughOf, seenUnder, sightBendOf, stainUnder, waterHue, sightDownUnder, softLightAt, softPlacesOf, surfaceMaterial, surfaceNames, throughLines, roomLines, roomSoftAt, roomSoftOf, sideLines, sidePlacesOf, sideShareAt, sunMirrorChunk, wetSunMirror, SUN_MIRROR_FROM, SUN_MIRROR_TO } from '../../src/world/surfaces.ts';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const config = readRawConfig(root) as { seed: number; look: { file: string; lightGroups: string[] }; world: { layout: { path: string } }; engine: { standInRoundSidesCount: number } };
const read = (path: string) => JSON.parse(readFileSync(resolve(root, path), 'utf8'));
const areaIds = (read(config.world.layout.path).areas as { id: string | number }[]).map((a) => String(a.id));
const look = readLook(read(config.look.file), config.look.lightGroups, areaIds);
const names = surfaceNames(look);
const pass = { uLookWaterY: { value: 0 }, uLookSee: { value: 1 }, uLookOn: { value: 1 }, uLookPlain: { value: 0 } };
const facts = { seed: config.seed, waterY: 0, pass };

const thing = (part: string, shape: StandIn['shape'], turnDeg = 0): StandIn => ({ is: 'standin', part, unit: 'a unit of the test', standIn: true, shape, pose: { p: [0, 0, 0], q: turnDeg === 0 ? NO_TURN : turnAboutY(turnDeg) } });

describe('the moss\'s edge', () => {
  const { mossEdge: edge, mossSoft: soft, mossBreak: breakBy, mossThin01: thin } = look.surfaces;

  it('is soft and broken by the fine grain, and the moss is thin: the skin under it shows through, more where the grain is dark', () => {
    // None below the edge, the full share above it, and in between it grows.
    expect(mossShare(edge - breakBy, 0.5, edge, soft, breakBy, thin)).toBe(0);
    expect(mossShare(edge + soft, 1, edge, soft, breakBy, thin)).toBe(1);
    expect(mossShare(edge + soft / 2, 0.5, edge, soft, breakBy, thin)).toBeCloseTo(0.5 * (1 - thin / 2), 12);
    // The fine grain breaks the edge: at one place of the field a bright grain has moss and a dark one has none.
    expect(mossShare(edge, 1, edge, soft, breakBy, thin)).toBeGreaterThan(0);
    expect(mossShare(edge, 0, edge, soft, breakBy, thin)).toBe(0);
    // Deep in the moss a dark grain still shows the skin: never a closed mat, never bare either.
    const deep = mossShare(edge + soft + breakBy, 0, edge, soft, breakBy, thin);
    expect(deep).toBeCloseTo(1 - thin, 12);
    expect(deep).toBeGreaterThan(0.2);
    expect(deep).toBeLessThan(0.8);
    // Far off, where the fine grain is filtered to one half, the moss is thinned evenly and its edge is the field's own.
    expect(mossShare(edge + soft + breakBy, 0.5, edge, soft, breakBy, thin)).toBeCloseTo(1 - thin / 2, 12);
    // The edge is a fringe, not a line: wider than the hard edge the look began with.
    expect(soft).toBeGreaterThan(0.2);
    expect(breakBy).toBeGreaterThan(0);
  });

  it('stands in the shader as the same two lines, once, and reads the look file\'s three numbers', () => {
    const source = readFileSync(resolve(root, 'src/world/surfaces.ts'), 'utf8');
    expect(source.split('- 1.0 + uSfMossEdge.y * (sfFine - 0.5);')).toHaveLength(2);
    expect(source.split('float sfMoss = smoothstep(uSfMossWhere.w, uSfMossWhere.w + uSfMossEdge.x, sfField) * (1.0 - uSfMossEdge.z * (1.0 - sfFine)) * step(0.001, uSfMore.y + sfMask.r);')).toHaveLength(2);
    expect(source.split('uSfMossEdge: { value: new THREE.Vector3(s.mossSoft, s.mossBreak, s.mossThin01) },')).toHaveLength(2);
    expect(source.match(/float sfMoss\b/g)).toHaveLength(1);
  });
});

describe('the rim of sunlight', () => {
  it('lies at the edge of a surface seen against the sun, on the side the sun falls on and a little way round it, and nowhere else', () => {
    const power = look.surfaces.rimPower;
    const wrap = look.surfaces.rimWrap;
    // The very edge, looking straight at the sun, the face turned to it: the whole share.
    expect(rimShare(0, 1, 0.3, power, wrap)).toBe(1);
    // A face that looks at the eye has none, and the rim narrows toward the edge.
    expect(rimShare(1, 1, 0.3, power, wrap)).toBe(0);
    expect(rimShare(0.5, 1, 0.3, power, wrap)).toBeCloseTo(Math.pow(0.5, power), 12);
    expect(rimShare(0.5, 1, 0.3, power, wrap)).toBeLessThan(rimShare(0.2, 1, 0.3, power, wrap));
    // With the sun behind the eye there is none.
    expect(rimShare(0, -0.4, 0.3, power, wrap)).toBe(0);
    expect(rimShare(0, 0, 0.3, power, wrap)).toBe(0);
    expect(rimShare(0, 0.5, 0.3, power, wrap)).toBeCloseTo(0.5, 12);
    // The sun in haze is a wide lamp: the rim reaches round a shape as far as the look file says, falling evenly,
    // and never to the face turned straight from the sun; with no reach a face turned from the sun has none.
    expect(wrap).toBeGreaterThanOrEqual(0);
    expect(wrap).toBeLessThan(1);
    expect(rimShare(0, 1, 0, power, wrap)).toBeCloseTo(wrap > 0 ? 1 : 0, 3);
    expect(rimShare(0, 1, -wrap / 2, power, wrap)).toBeCloseTo(wrap > 0 ? 0.5 : 0, 3);
    expect(rimShare(0, 1, -wrap, power, wrap)).toBe(0);
    expect(rimShare(0, 1, -wrap - 0.01, power, wrap)).toBe(0);
    expect(rimShare(0, 1, -1, power, wrap)).toBe(0);
    expect(rimShare(0, 1, -0.2, power, 0)).toBe(0);
    expect(rimShare(0, 1, 0.2, power, 0)).toBe(1);
    expect(power).toBeGreaterThan(1);
    expect(look.surfaces.rimGain).toBeGreaterThan(0);
  });

  it('is the sun\'s light in the surface\'s shader, by the look file\'s numbers: the sun\'s own share goes out under the sun\'s shadow, the lit air\'s share stands, and each surface takes its own share', () => {
    const source = readFileSync(resolve(root, 'src/world/surfaces.ts'), 'utf8');
    expect(source.match(/float sfRim = pow\(1\.0 - clamp\(dot\(geometryNormal, geometryViewDir\), 0\.0, 1\.0\), uSfRim\.y\) \* max\(-dot\(directionalLights\[0\]\.direction, geometryViewDir\), 0\.0\) \* clamp\(\(dot\(geometryNormal, directionalLights\[0\]\.direction\) \+ uSfRim\.w\) \/ max\(uSfRim\.w, 0\.0001\), 0\.0, 1\.0\);/g)).toHaveLength(1);
    expect(source.match(/if \(receiveShadow\) sfRim \*= uSfRim\.z \+ \(1\.0 - uSfRim\.z\) \* getShadow\(directionalShadowMap\[0\]/g)).toHaveLength(1);
    expect(source.match(/sfRim \*=/g)).toHaveLength(1);
    // In the sun the whole rim; in full shade the lit air's share alone; between them by how much sun arrives.
    const air = look.surfaces.rimAir01;
    expect(air).toBeGreaterThanOrEqual(0);
    expect(air).toBeLessThanOrEqual(1);
    expect(rimUnderShadow(1, air)).toBe(1);
    expect(rimUnderShadow(0, air)).toBe(air);
    expect(rimUnderShadow(0.5, air)).toBeCloseTo((1 + air) / 2, 12);
    expect(rimUnderShadow(0, 0)).toBe(0);
    expect(rimUnderShadow(0, 1)).toBe(1);
    expect(source.match(/reflectedLight\.directDiffuse \+= uSfRim\.x \* sfRim \* directionalLights\[0\]\.color \* BRDF_Lambert\(material\.diffuseColor\);/g)).toHaveLength(1);
    // The rim comes after the light through a leaf, after the carried light through the skin's thin parts and after
    // the coat's sheen, which multiplies what the lights have laid and so must not multiply the rim.
    expect(source.match(/\$\{THROUGH\}\\n\$\{LAMP_THROUGH\}\\n\$\{COAT_SHEEN\}\\n\$\{RIM\}/g)).toHaveLength(1);
    let withRim = 0;
    for (const name of names) {
      const m = surfaceMaterial(name, look, facts, 'attribute');
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: '#include <common>\n#include <project_vertex>', fragmentShader: '#include <common>\n#include <normal_fragment_maps>\n#include <lights_fragment_end>\n#include <opaque_fragment>' };
      m.onBeforeCompile(shader as never, null as never);
      const rim = shader.uniforms.uSfRim.value as { x: number; y: number; z: number; w: number };
      expect(rim.x).toBeCloseTo(look.surfaces.rimGain * look.surfaces.byName[name].rim01, 12);
      expect(rim.y).toBe(look.surfaces.rimPower);
      expect(rim.z).toBe(look.surfaces.rimAir01);
      expect(rim.w).toBe(look.surfaces.rimWrap);
      expect(shader.fragmentShader).toContain('uSfRim.x * sfRim');
      expect(look.surfaces.byName[name].rim01).toBeGreaterThanOrEqual(0);
      expect(look.surfaces.byName[name].rim01).toBeLessThanOrEqual(1);
      if (rim.x > 0) withRim++;
    }
    // Bark takes it; a surface that gives light by itself (the flame) and bare metal take none.
    expect(withRim).toBeGreaterThan(0);
    for (const name of names) if (look.surfaces.byName[name].glow > 0 || look.surfaces.byName[name].metal01 === 1) expect(look.surfaces.byName[name].rim01).toBe(0);
  });
});

describe('a surface of the look', () => {
  it('is found by the name of its material in the look file, and a name the file lacks is a loud failure', () => {
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      const m = surfaceMaterial(name, look, facts, 'attribute');
      expect(m.name).toBe(name);
    }
    expect(() => surfaceMaterial('a surface the look file lacks', look, facts, 'attribute')).toThrow(/has no surface "a surface the look file lacks"/);
  });

  it('gives the reeds a surface of their own, gold in the light where the ferns are green (the lead\'s ruling of Dec 3, 7:19 PM MT)', () => {
    // The names are the materials' own, as the reeds' and the ferns' built files carry them.
    const reed = look.surfaces.byName['reed'];
    const fern = look.surfaces.byName['fern'];
    expect(names).toContain('reed');
    expect(surfaceMaterial('reed', look, facts, 'attribute').name).toBe('reed');
    // Gold: more red than green and little blue; a fern: more green than red.
    expect(reed.colour[0]).toBeGreaterThan(reed.colour[1]);
    expect(reed.colour[1]).toBeGreaterThan(reed.colour[2] * 2);
    expect(fern.colour[1]).toBeGreaterThan(fern.colour[0]);
    // In its dark the reed is grey-green, never gold: the shade side of a blade.
    expect(reed.darkColour[1]).toBeGreaterThanOrEqual(reed.darkColour[0]);
    // Light comes through a blade as through a fern's.
    expect(reed.through01).toBeGreaterThan(0);
  });

  it('gives the giant spider a surface of its own: dark warm brown hair, matte, with a fringe that catches the light, carried with the body, and no light of its own (the lead\'s note n2483 of Dec 4, 1:48 PM MT)', () => {
    // The name is the build's, as the spider's built file carries it.
    const spider = look.surfaces.byName['spider-hair-and-fangs'];
    expect(names).toContain('spider-hair-and-fangs');
    expect(surfaceMaterial('spider-hair-and-fangs', look, facts, 'attribute').name).toBe('spider-hair-and-fangs');
    // Warm brown, as T-E has it: red over green over blue, and dark.
    expect(spider.colour[0]).toBeGreaterThan(spider.colour[1]);
    expect(spider.colour[1]).toBeGreaterThan(spider.colour[2]);
    expect(Math.max(...spider.colour)).toBeLessThan(0.25);
    // Between the hairs it is far darker.
    for (let i = 0; i < 3; i += 1) expect(spider.darkColour[i]).toBeLessThan(spider.colour[i] / 4);
    // A coat of hair: matte, no metal, nothing clear, a fuzz that takes the rim of light.
    expect(spider.roughness01).toBeGreaterThanOrEqual(0.8);
    expect(spider.metal01).toBe(0);
    expect(spider.clear01).toBe(0);
    expect(spider.rim01).toBeGreaterThan(0.5);
    // The hairs are long and fine: longer along than across.
    expect(spider.grainM[0]).toBeGreaterThan(spider.grainM[1] * 3);
    // It moves by itself: its grain goes with the body.
    expect(spider.carried01).toBe(1);
    // Nothing in this world glows by itself except a flame and a firefly; no moss grows on it.
    expect(spider.glow).toBe(0);
    expect(spider.moss01).toBe(0);
    expect(spider.mossMaskTimes).toBe(0);
  });

  it('gives the causeway\'s plinths a surface of their own, apart from the heads\': the same stone with smaller, fewer and dimmer flecks of lichen and a little more of the wet\'s sheen (the lead\'s note n2590 of Dec 4, 5:14 PM MT)', () => {
    const plinth = look.surfaces.byName['causeway-plinth-stone'];
    const head = look.surfaces.byName['causeway-head-stone-pitted-with-lichen'];
    expect(names).toContain('causeway-plinth-stone');
    expect(surfaceMaterial('causeway-plinth-stone', look, facts, 'attribute').name).toBe('causeway-plinth-stone');
    // A row of its own: a change of the heads' row does not move it, so it is no second name for the same object.
    expect(plinth).not.toBe(head);
    // Stone: no metal, matte, grey, and nothing in it gives light or lets light through.
    expect(plinth.metal01).toBe(0);
    expect(plinth.glow).toBe(0);
    expect(plinth.through01).toBe(0);
    expect(plinth.roughness01).toBeGreaterThanOrEqual(0.6);
    expect(Math.min(...plinth.colour) / Math.max(...plinth.colour)).toBeGreaterThan(0.7);
    for (let i = 0; i < 3; i += 1) expect(plinth.darkColour[i]).toBeLessThan(plinth.colour[i]);
    // The flecks: smaller, fewer and dimmer than the heads', and still there.
    expect(plinth.lichenSizeTimes).toBeLessThan(head.lichenSizeTimes);
    expect(plinth.lichenSizeTimes).toBeGreaterThan(0);
    expect(plinth.lichenMore).toBeLessThan(head.lichenMore);
    expect(plinth.lichen01).toBeLessThan(head.lichen01);
    expect(plinth.lichen01).toBeGreaterThan(0);
    // A little more of the wet's sheen than the heads', and no more than everywhere.
    expect(plinth.wetGloss01).toBeGreaterThan(head.wetGloss01);
    expect(plinth.wetGloss01).toBeLessThanOrEqual(1);
  });

  it('gives the heart tree a bark apart from the swamp trunks\': grey where theirs is orange-brown, in its colour and in the tint of its sheet, with more moss (the lead\'s note n2620 of Dec 4, beside S12)', () => {
    const heart = look.surfaces.byName['bark-of-the-heart-tree'];
    const swamp = look.surfaces.byName['swamp-trunk-bark'];
    expect(heart).not.toBe(swamp);
    const greyOf = (c: readonly number[]): number => Math.min(...c) / Math.max(...c);
    // Grey: its three parts stand nearer each other than the swamp trunk's, in the colour and in the sheet's tint.
    expect(greyOf(heart.colour)).toBeGreaterThan(0.7);
    expect(greyOf(heart.colour)).toBeGreaterThan(greyOf(swamp.colour));
    expect(greyOf(heart.sheetTint)).toBeGreaterThan(0.7);
    expect(greyOf(heart.sheetTint)).toBeGreaterThan(greyOf(swamp.sheetTint));
    for (let i = 0; i < 3; i += 1) expect(heart.darkColour[i]).toBeLessThan(heart.colour[i]);
    // More moss than the swamp's trunks carry, and the swamp's row keeps its own.
    expect(heart.moss01).toBeGreaterThan(swamp.moss01);
    expect(heart.mossMaskTimes).toBeGreaterThan(swamp.mossMaskTimes);
    // Bark: no metal, no light of its own, nothing through it.
    expect(heart.metal01).toBe(0);
    expect(heart.glow).toBe(0);
    expect(heart.through01).toBe(0);
  });

  it('gives the posts of the dock and the crossing a surface of their own, apart from the planks\': greyer and paler wood with more moss, and nothing in it of metal or light (the lead\'s note n2610 of Dec 4, 6:51 PM MT)', () => {
    const post = look.surfaces.byName['dock-post-wood'];
    const plank = look.surfaces.byName['dock-and-boardwalk-wood'];
    expect(names).toContain('dock-post-wood');
    expect(surfaceMaterial('dock-post-wood', look, facts, 'attribute').name).toBe('dock-post-wood');
    // A row of its own: a change of the planks' row does not move it.
    expect(post).not.toBe(plank);
    // Greyer (its three parts nearer each other) and paler than the planks.
    expect(Math.min(...post.colour) / Math.max(...post.colour)).toBeGreaterThan(Math.min(...plank.colour) / Math.max(...plank.colour));
    expect(post.colour[1] + post.colour[2]).toBeGreaterThan(plank.colour[1] + plank.colour[2]);
    for (let i = 0; i < 3; i += 1) expect(post.darkColour[i]).toBeLessThan(post.colour[i]);
    // More moss up its sides than the planks carry, and the planks' row keeps its own.
    expect(post.moss01).toBeGreaterThan(plank.moss01);
    expect(post.mossMaskTimes).toBeGreaterThan(plank.mossMaskTimes);
    // Wood standing in water: it takes the wet's gloss whole, and it is no metal and no light.
    expect(post.wetGloss01).toBe(1);
    expect(post.metal01).toBe(0);
    expect(post.glow).toBe(0);
    expect(post.through01).toBe(0);
  });

  it('keeps the boardwalk\'s planks old and the duckweed dull: planks mossed and darker than the posts under their sheets, a weed that is olive and no lemon yellow (the lead\'s note n3044 of Dec 5: planks too clean, weed too yellow)', () => {
    const post = look.surfaces.byName['dock-post-wood'];
    const plank = look.surfaces.byName['dock-and-boardwalk-wood'];
    // Moss on the planks: far more than a trace, and still under the posts' (the case above).
    expect(plank.moss01).toBeGreaterThanOrEqual(0.3);
    expect(plank.moss01).toBeLessThan(post.moss01);
    // Under their sheets the planks are darker than the posts in every part, and brown: more red than blue.
    for (let i = 0; i < 3; i += 1) expect(plank.sheetTint[i]).toBeLessThan(post.sheetTint[i]);
    expect(plank.sheetTint[0]).toBeGreaterThan(plank.sheetTint[2]);
    // The duckweed: dull (no part of its colour over a fifth), olive (its red no more than 1.2 times its green),
    // and a leaf still: more green than blue by far.
    const weed = look.water.weedColour;
    expect(Math.max(...weed)).toBeLessThan(0.2);
    // Under the low gold sun an olive of even red and green drew mustard yellow blots (seen at alligator.test and
    // boardwalk.test beside S02, Dec 7): the leaf's own colour is green, which that sun turns olive, never yellow.
    expect(weed[0] / weed[1]).toBeLessThan(0.85);
    expect(weed[0] / weed[1]).toBeGreaterThan(0.6);
    expect(weed[1]).toBeGreaterThan(2 * weed[2]);
  });

  it('keeps the rooms\' wall stone free of vein lines: its dark furrows are faint, fainter than on every other stone but the idol\'s, and its grain stays (the deputy\'s note n3060 of Dec 7, 2026, beside S09: marks as strong as veins of marble)', () => {
    // What drew the marks (rough stills of the flooded room, Dec 7): this row's furrow share, the dark winding
    // lines of the grain, at 0.5; at 0 they are gone, at 0.15 faint. Not the water's thrown light, not the wet
    // glow, not the ripples (each tried at 0: the marks stayed).
    const wall = look.surfaces.byName['wet-wall-block-stone'];
    expect(wall.furrow01).toBeGreaterThan(0);
    expect(wall.furrow01).toBeLessThanOrEqual(0.15);
    for (const name of ['log-run-wall-stone', 'gate-front-stone', 'round-door-stone', 'causeway-head-stone-pitted-with-lichen']) {
      expect(wall.furrow01, name).toBeLessThan(look.surfaces.byName[name].furrow01);
    }
    expect(wall.grainM[0]).toBeGreaterThan(0);
  });

  it('gives the temple\'s front at the gate a surface of its own, apart from the hall\'s wall and from the round door: weathered stone with lichen and more moss, matte, no light of its own (the lead\'s notes n2590 and n2610 of Dec 4)', () => {
    const front = look.surfaces.byName['gate-front-stone'];
    const hall = look.surfaces.byName['wet-wall-block-stone'];
    const door = look.surfaces.byName['round-door-stone'];
    expect(names).toContain('gate-front-stone');
    expect(surfaceMaterial('gate-front-stone', look, facts, 'attribute').name).toBe('gate-front-stone');
    expect(front).not.toBe(hall);
    expect(front).not.toBe(door);
    // Stone: no metal, matte, grey, darker than chalk, and nothing in it gives light or lets light through.
    expect(front.metal01).toBe(0);
    expect(front.glow).toBe(0);
    expect(front.through01).toBe(0);
    expect(front.roughness01).toBeGreaterThanOrEqual(0.6);
    expect(Math.min(...front.colour) / Math.max(...front.colour)).toBeGreaterThan(0.7);
    expect(Math.max(...front.colour)).toBeLessThan(0.4);
    for (let i = 0; i < 3; i += 1) expect(front.darkColour[i]).toBeLessThan(front.colour[i]);
    // Out in the weather: paler than the hall's wall in the dark, with lichen, which that wall has not.
    expect(front.colour[0]).toBeGreaterThan(hall.colour[0]);
    expect(front.lichen01).toBeGreaterThan(hall.lichen01);
    // More moss than the door's own face, on its ledges and in its joints.
    expect(front.moss01).toBeGreaterThan(door.moss01);
    // Restated Dec 8, 2026 (the deputy's note n3084: the built door beside S05 is 'one flat even tan', where S05's has
    // 'moss in its grooves and darker damp low down'): the door's moss stands twice over where the maker's mask puts it,
    // as the front's does, and no more than the front's; its share stays under the front's (the line above).
    expect(front.mossMaskTimes).toBeGreaterThanOrEqual(door.mossMaskTimes);
    // Laid in courses, as S05 has the tiers: a seam between courses, each a block high (between a hand and a stride),
    // where the door is one round slab with no seam (the lead's note n3040 of Dec 5: the gate's side light and bark; the
    // light showed a flat face).
    // Restated Dec 8, 2026 (the deputy's note n3084: 'the gate's front blocks read as courses of clean stacked
    // bricks, where S05 has large worn blocks'; the far builder's finding of Dec 7: drawn seams every 0.55 m over
    // laid stones): the front is laid stone by stone by the maker now and carries its own joints, so the look draws
    // no seam over it, as it draws none on the door. Before: over 0.25 and under 1.
    expect(front.seamM).toBe(0);
    expect(door.seamM).toBe(0);
  });

  it('gives the escape\'s torrents a surface of their own: brown running water, glossier than any stone, streaked along the flow, nothing growing on it, foam where the files mark it (the lead\'s note n2610 of Dec 4)', () => {
    const torrent = look.surfaces.byName['torrent-water'];
    const wall = look.surfaces.byName['wet-wall-block-stone'];
    expect(names).toContain('torrent-water');
    expect(surfaceMaterial('torrent-water', look, facts, 'attribute').name).toBe('torrent-water');
    expect(torrent).not.toBe(wall);
    // Water, not stone: glossier than the wall it bursts from, and nothing in it gives light (only a flame and a
    // firefly do). Restated on Dec 5, 2026, 9:30 PM MT: this line asked a roughness under 0.3; with the streaks' relief
    // by the flow the water at 0.28 read as running metal beside S13. Torn water scatters the light: under a half.
    expect(torrent.roughness01).toBeLessThan(0.5);
    expect(torrent.roughness01).toBeLessThan(wall.roughness01);
    expect(torrent.metal01).toBe(0);
    expect(torrent.glow).toBe(0);
    // Muddy brown: red over green over blue, and dark.
    expect(torrent.colour[0]).toBeGreaterThan(torrent.colour[1]);
    expect(torrent.colour[1]).toBeGreaterThan(torrent.colour[2]);
    expect(Math.max(...torrent.colour)).toBeLessThan(0.4);
    // Streaked along the flow: the grain far longer along its way (the first number, as the drawer reads the pair)
    // than across it (the second), most of the relief in furrows. Restated on Dec 5, 2026: this line held the pair
    // the other way round, which lay the grain across a way that runs down the fall.
    expect(torrent.grainM[0] / torrent.grainM[1]).toBeGreaterThanOrEqual(4);
    expect(torrent.grainM[1]).toBeLessThanOrEqual(0.1);
    expect(torrent.furrow01).toBeGreaterThan(0.5);
    // The streaks have a relief that breaks the gloss along the flow, so that the flat faces of the shape do not
    // read as folds of cloth. Restated on Dec 5, 2026, 9:30 PM MT: this line held the relief under a centimetre for
    // as long as the streaks followed each face's own direction; the shapes carry the flow's way now (the grain's
    // way 'flow'), and the streaks run down the fall on every face. Deeper than a centimetre, no deeper than five.
    expect(torrent.reliefM).toBeGreaterThan(0.01);
    expect(torrent.reliefM).toBeLessThanOrEqual(0.05);
    // Nothing grows on running water.
    expect(torrent.moss01).toBe(0);
    expect(torrent.lichen01).toBe(0);
    expect(torrent.mossMaskTimes).toBe(0);
    // Foam where the files mark a point: paler than the brown, near grey, and no brighter than white paper.
    const foam = torrent.colour.map((c, i) => c * torrent.secondTint[i]);
    // Restated on Dec 5, 2026, 9:30 PM MT: this line asked a foam over twice the brown in each number; so white a
    // foam on nearly every point read as pale cloth beside S13. Half as bright again at the least, and the more
    // the less red the number is: the foam is greyer than the brown.
    for (let i = 0; i < 3; i += 1) expect(foam[i]).toBeGreaterThan(1.5 * torrent.colour[i]);
    expect(torrent.secondTint[2]).toBeGreaterThan(torrent.secondTint[1]);
    expect(torrent.secondTint[1]).toBeGreaterThan(torrent.secondTint[0]);
    expect(Math.min(...foam) / Math.max(...foam)).toBeGreaterThan(0.7);
    expect(Math.max(...foam)).toBeLessThanOrEqual(0.8);
    // Torn white water with light in it (the lead's note n3030 of Dec 5, point 4d): the daylight behind it comes
    // through it toward the eyes, though nothing is seen through it; it scatters the light and is no mirror; its
    // brown is pale, paler than the wall it bursts from.
    // Restated on 12:18 PM MT, Dec 7, 2026 (the deputy's note n3070 with the far builder's three asks, beside S13):
    // these two lines held the share of the daylight that comes through the water from behind at 0.3 to 0.6; S13's
    // falls are opaque ochre water, and with a share ours read as lit foil. None comes through.
    expect(torrent.through01).toBe(0);
    // No dark veins run down the falls (the same note): the furrows' colour stays under the water's own in each
    // part and over a third of it, where it stood at a sixth; the furrows' share stays over a half and under 0.7.
    for (let i = 0; i < 3; i += 1) {
      expect(torrent.darkColour[i]).toBeLessThan(torrent.colour[i]);
      expect(torrent.darkColour[i]).toBeGreaterThan(torrent.colour[i] / 3);
    }
    expect(torrent.furrow01).toBeLessThan(0.7);
    // Ochre, redder than yellow (the same note): the green under four fifths of the red.
    expect(torrent.colour[1]).toBeLessThan(0.8 * torrent.colour[0]);
    expect(torrent.clear01).toBe(0);
    expect(torrent.roughness01).toBeGreaterThanOrEqual(0.2);
    // Restated on 1:47 AM MT, Dec 8, 2026 (the deputy's note n3081, beside S13: "each fall is a broad pale cream sheet, like draped
    // cloth or wax; S13's is brown rushing water"): this line asked the largest part over 0.3, a pale brown (the
    // lead's note n3030: "its brown is pale"). Brown water: the largest part under 0.3, and over 0.2, for under
    // that the falls stand as dark polished wood in the room's light.
    expect(Math.max(...torrent.colour)).toBeLessThan(0.3);
    expect(Math.max(...torrent.colour)).toBeGreaterThan(0.2);
    // Restated on 7:06 AM MT, Dec 6, 2026: this line asked each of the three parts over the wall's. The wall's face is a
    // cool grey now (more blue than a brown of the same lightness has), so paler is said as it is seen: the mean of
    // the three parts, and the red and the green each, over the wall's.
    // Restated on 1:47 AM MT, Dec 8, 2026 (the same note n3081): these lines asked the mean and the green over the wall's as well,
    // paler than the wall; that pale water read as cream cloth. A brown beside a grey wall: the red over the
    // wall's red, the blue under half the wall's blue.
    expect(torrent.colour[0]).toBeGreaterThan(wall.colour[0]);
    expect(torrent.colour[2]).toBeLessThan(wall.colour[2] / 2);
  });

  it('keeps the torrents\' row to the things that wear its name: no file of the build names it, and a look read with another row for the torrents differs in that one row alone, so that the swamp\'s water and a room\'s water read the same numbers as before (the deputy\'s note n3081 of Dec 8)', () => {
    // A surface is found by the name of its material and by no other way: no file of the build under src/ that is
    // no test names the torrents' row.
    const named: string[] = [];
    const walk = (folder: string) => {
      for (const e of readdirSync(resolve(root, folder), { withFileTypes: true })) {
        const path = `${folder}/${e.name}`;
        if (e.isDirectory()) walk(path);
        else if (/\.(ts|tsx|mjs|js|json)$/.test(e.name) && !/\.test\./.test(e.name) && readFileSync(resolve(root, path), 'utf8').includes('torrent-water')) named.push(path);
      }
    };
    walk('src');
    expect(named).toEqual([]);
    // Another row for the torrents: every number of the look but that row's own is what it was, the water's among
    // them (the swamp's, a room's) and every other surface's.
    const file = read(config.look.file);
    const row = file.surfaces.byName['torrent-water'];
    row.colour = [row.colour[0] / 2, row.colour[1] / 2, row.colour[2] / 2];
    row.darkColour = [row.darkColour[0] / 2, row.darkColour[1] / 2, row.darkColour[2] / 2];
    const other = readLook(file, config.look.lightGroups, areaIds);
    expect(other.surfaces.byName['torrent-water'].colour).not.toEqual(look.surfaces.byName['torrent-water'].colour);
    expect(other.water).toEqual(look.water);
    const without = (l: typeof look) => {
      const { 'torrent-water': _own, ...rest } = l.surfaces.byName;
      return { ...l, surfaces: { ...l.surfaces, byName: rest } };
    };
    expect(without(other)).toEqual(without(look));
    expect(Object.keys(other.surfaces.byName)).toEqual(Object.keys(look.surfaces.byName));
  });

  it('gives the risers and side walls of the causeway\'s flight a surface of their own, apart from the deck\'s paving: the same stone darker and wetter, with fewer pale flecks, so that the deck stays pale (the lead\'s note n2620 of Dec 4)', () => {
    const riser = look.surfaces.byName['causeway-riser-stone'];
    const paving = look.surfaces.byName['causeway-paving'];
    const kerb = look.surfaces.byName['mossy-kerb-stone'];
    expect(names).toContain('causeway-riser-stone');
    expect(surfaceMaterial('causeway-riser-stone', look, facts, 'attribute').name).toBe('causeway-riser-stone');
    expect(riser).not.toBe(paving);
    // Darker than the deck's paving and than the kerb in each part, in the light and in the cracks.
    for (let i = 0; i < 3; i += 1) {
      expect(riser.colour[i]).toBeLessThan(0.8 * paving.colour[i]);
      expect(riser.colour[i]).toBeLessThan(0.8 * kerb.colour[i]);
      expect(riser.darkColour[i]).toBeLessThan(paving.darkColour[i]);
      expect(riser.darkColour[i]).toBeLessThan(riser.colour[i]);
    }
    // Wet with running water: it takes the wet's gloss whole and is smoother than the paving; fewer pale flecks.
    expect(riser.wetGloss01).toBe(1);
    expect(riser.roughness01).toBeLessThan(paving.roughness01);
    expect(riser.lichen01).toBeLessThan(paving.lichen01);
    // Stone: no metal, no light of its own, nothing through it.
    expect(riser.metal01).toBe(0);
    expect(riser.glow).toBe(0);
    expect(riser.through01).toBe(0);
  });

  it('gives the idol a stone of its own, mottled green: green over red and blue in both its colours, the mottling a few centimetres wide, smoother than the kerb it wore, and no light of its own (the lead\'s note n2620 of Dec 4)', () => {
    const idol = look.surfaces.byName['idol-stone-mottled-green'];
    const kerb = look.surfaces.byName['mossy-kerb-stone'];
    expect(names).toContain('idol-stone-mottled-green');
    expect(surfaceMaterial('idol-stone-mottled-green', look, facts, 'attribute').name).toBe('idol-stone-mottled-green');
    expect(idol).not.toBe(kerb);
    // Green: the green part over the red and the blue, in the light patches and in the dark ones.
    for (const c of [idol.colour, idol.darkColour]) {
      expect(c[1]).toBeGreaterThan(1.2 * c[0]);
      expect(c[1]).toBeGreaterThan(1.2 * c[2]);
    }
    // Mottled: the dark patches well under the light ones, and a patch a few centimetres wide on a thing a quarter of a metre wide.
    for (let i = 0; i < 3; i += 1) expect(idol.darkColour[i]).toBeLessThan(0.5 * idol.colour[i]);
    for (const g of idol.grainM) { expect(g).toBeGreaterThanOrEqual(0.01); expect(g).toBeLessThanOrEqual(0.08); }
    // Carved and handled stone: smoother than the kerb, its colour its own and not a mat of moss; no metal, no light.
    expect(idol.roughness01).toBeLessThan(kerb.roughness01);
    expect(idol.moss01).toBeLessThan(kerb.moss01);
    expect(Math.max(...idol.colour)).toBeLessThan(0.4);
    expect(idol.metal01).toBe(0);
    expect(idol.glow).toBe(0);
    expect(idol.through01).toBe(0);
  });

  it('gives the side room its five surfaces as its picture has them: bone, khaki cloth, the journal\'s paper and leather, the candle\'s wax; and the carried disc a grey pitted stone of its own (the lead\'s note n2700 of Dec 4)', () => {
    const row = (name: string) => {
      expect(names).toContain(name);
      expect(surfaceMaterial(name, look, facts, 'attribute').name).toBe(name);
      const r = look.surfaces.byName[name];
      // Nothing of these gives light by itself, none is metal, and none grows moss or lichen but the disc from the water.
      expect(r.glow).toBe(0);
      expect(r.metal01).toBe(0);
      for (let i = 0; i < 3; i += 1) expect(r.darkColour[i]).toBeLessThan(r.colour[i]);
      return r;
    };
    const [bone, cloth, paper, leather, wax, disc] = ['bone', 'khaki-cloth', 'journal-paper', 'journal-leather', 'candle-wax', 'disc-stone-pitted-grey'].map(row);
    const top = (r: typeof bone) => Math.max(...r.colour);
    for (const r of [bone, cloth, paper, leather, wax]) { expect(r.moss01).toBe(0); expect(r.lichen01).toBe(0); expect(r.carried01).toBe(0); }
    // Bone: a yellowed ivory, pale, red over green over blue, with a fine grain.
    expect(top(bone)).toBeGreaterThan(0.4);
    expect(bone.colour[0]).toBeGreaterThan(bone.colour[1]);
    expect(bone.colour[2]).toBeLessThan(0.75 * bone.colour[0]);
    expect(Math.min(...bone.grainM)).toBeLessThanOrEqual(0.05);
    // Khaki cloth: a dull olive, far darker than bone, its blue well under its red and green, matte, a fine weave.
    expect(top(cloth)).toBeLessThan(0.6 * top(bone));
    expect(cloth.colour[2]).toBeLessThan(0.7 * Math.min(cloth.colour[0], cloth.colour[1]));
    expect(cloth.roughness01).toBeGreaterThanOrEqual(0.9);
    expect(Math.max(...cloth.grainM)).toBeLessThanOrEqual(0.02);
    // Paper: the palest thing of the room, cream, browner at its edges, matte.
    for (const r of [bone, cloth, leather]) expect(top(paper)).toBeGreaterThan(top(r));
    expect(paper.colour[0]).toBeGreaterThan(paper.colour[2]);
    expect(paper.darkColour[2]).toBeLessThan(0.5 * paper.darkColour[0]);
    expect(paper.roughness01).toBeGreaterThanOrEqual(0.8);
    // The journal's leather: a dark red-brown, a third of the paper at most, smoother than the cloth.
    expect(top(leather)).toBeLessThan(top(paper) / 3);
    expect(leather.colour[0]).toBeGreaterThan(1.5 * leather.colour[2]);
    expect(leather.roughness01).toBeLessThan(cloth.roughness01);
    // Wax: pale, the smoothest of the five, and a little of the light comes through it.
    expect(top(wax)).toBeGreaterThan(0.4);
    for (const r of [bone, cloth, paper, leather]) expect(wax.roughness01).toBeLessThan(r.roughness01);
    expect(wax.through01).toBeGreaterThan(0);
    // The disc: grey (its three parts near one another, not the idol's green), pitted and rough, wet from the water, carried.
    const idol = look.surfaces.byName['idol-stone-mottled-green'];
    expect(disc).not.toBe(idol);
    expect(Math.min(...disc.colour)).toBeGreaterThan(0.8 * top(disc));
    expect(disc.colour[1]).toBeLessThan(1.2 * disc.colour[0]);
    expect(disc.furrow01).toBeGreaterThanOrEqual(0.4);
    expect(disc.roughness01).toBeGreaterThan(idol.roughness01);
    expect(disc.wetGloss01).toBe(1);
    // Both are carried in the hand: the grain goes with the shape.
    expect(disc.carried01).toBe(1);
    expect(idol.carried01).toBe(1);
    expect(disc.through01).toBe(0);
  });

  it('sees what stands a hand\'s depth under the water by the bent sight, not by the straight line from the eye: a low sight dives under the surface, so a root just under it keeps its light, and deep water stays black', () => {
    // scenes_near_builder's measure of Dec 5, 2026, 3:59 AM MT, beside S03: a wading walker's sight falls by a sine of
    // 0.09 to 0.17, and the depth divided by that sine hid a root 0.1 m under the water as 1 m of water would.
    const w = look.water;
    const bend = sightBendOf(w.fresnelFloor01);
    // The bend is the mirror's own fact: the index that mirrors `fresnelFloor01` straight down, as one over its square.
    const index = (1 + Math.sqrt(w.fresnelFloor01)) / (1 - Math.sqrt(w.fresnelFloor01));
    expect(index).toBeGreaterThan(1.2);
    expect(index).toBeLessThan(1.8);
    expect(bend).toBeCloseTo(1 / (index * index), 12);
    expect(sightBendOf(0)).toBe(1);
    // Straight down nothing bends; a sight that skims the water still dives under it, by the index alone.
    expect(sightDownUnder(1, bend)).toBe(1);
    expect(sightDownUnder(0, bend)).toBeCloseTo(Math.sqrt(1 - bend), 12);
    expect(sightDownUnder(0, bend)).toBeGreaterThan(0.6);
    for (let k = 0; k < 20; k += 1) expect(sightDownUnder((k + 1) / 20, bend)).toBeGreaterThan(sightDownUnder(k / 20, bend));
    // With no bend at all it is the straight line again, whose sine goes to nothing with a low sight.
    expect(sightDownUnder(0.1, 1)).toBeCloseTo(0.1, 12);
    // Seen straight down, the loss is the depth's alone, as it was.
    expect(seenUnder(w.seeIntoM, 1, w.seeIntoM, bend)).toBeCloseTo(Math.exp(-1), 12);
    expect(seenUnder(0, 0.1, w.seeIntoM, bend)).toBe(1);
    // A low sight has the longer way under the water: it loses more than the plumb sight, by the bent way's length.
    expect(seenUnder(w.seeIntoM, 0.1, w.seeIntoM, bend)).toBeLessThan(seenUnder(w.seeIntoM, 1, w.seeIntoM, bend));
    expect(seenUnder(w.seeIntoM, 0.1, w.seeIntoM, bend)).toBeCloseTo(Math.exp(-1 / Math.sqrt(1 - (1 - 0.1 * 0.1) * bend)), 12);
    // A thing a third of the sight's depth under the surface keeps more than half its light however low the sight.
    for (const sine of [0.05, 0.09, 0.17, 0.5, 1]) {
      expect(seenUnder(w.seeIntoM / 3, sine, w.seeIntoM, bend), String(sine)).toBeGreaterThan(0.5);
      expect(seenUnder(w.seeIntoM / 3, sine, w.seeIntoM, bend), String(sine)).toBeLessThan(0.75);
    }
    // And the water stays black: four times that depth down, nothing of a thing is left at a walker's sight.
    for (const sine of [0.05, 0.17, 0.5]) expect(seenUnder(4 * w.seeIntoM, sine, w.seeIntoM, bend), String(sine)).toBeLessThan(0.02);
    // The surface's own lines lose the light by that way, with the bend handed to them.
    const m = surfaceMaterial(names[0], look, facts, 'attribute');
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    expect(shader.uniforms.uSfSeeBend.value).toBe(bend);
    expect(shader.fragmentShader).toContain('uniform float uSfSeeBend;');
    expect(shader.fragmentShader).toContain('float sfDeep = uLookWaterY - vLookWorld.y;');
    expect(shader.fragmentShader).toContain('float sfWay = sfDeep / sqrt(1.0 - (1.0 - sfDown * sfDown) * uSfSeeBend);');
    expect(shader.fragmentShader).toContain('gl_FragColor.rgb *= exp(-sfWay / uLookSee)');
    expect(shader.fragmentShader).toContain('float sfDown = clamp(lookV.y, 0.0, 1.0);');
    expect(shader.fragmentShader).not.toContain('max(lookV.y, 0.001) * uLookSee');
  });

  it('stains what stands under the swamp\'s water with the water\'s own hue, over the light\'s way down and the bent way up to the eye: a pale plank a hand\'s depth under tea-brown water is a brown plank (the lead\'s note n2940 of Dec 5, 2026, point 6: the wet plank)', () => {
    const w = look.water;
    const bend = sightBendOf(w.fresnelFloor01);
    const hue = waterHue(w.deepColour);
    // The hue is the water's own dark colour over its largest share: tea-brown, red over green over blue.
    const most = Math.max(...w.deepColour);
    expect(hue).toEqual([w.deepColour[0] / most, w.deepColour[1] / most, w.deepColour[2] / most]);
    expect(Math.max(...hue)).toBe(1);
    expect(hue[0]).toBeGreaterThan(hue[1]);
    expect(hue[1]).toBeGreaterThan(hue[2]);
    expect(waterHue([0, 0, 0])).toEqual([1, 1, 1]);
    // At the surface nothing is stained; the water's largest share never is.
    expect(stainUnder(0, 0.1, w.seeIntoM, bend, hue)).toEqual([1, 1, 1]);
    for (const depth of [0.05, 0.1, 0.3, 1]) expect(stainUnder(depth, 0.17, w.seeIntoM, bend, hue)[0], String(depth)).toBe(1);
    // Seen straight down from over a thing one length of water under the surface, the light went through two lengths.
    const plumb = stainUnder(w.seeIntoM, 1, w.seeIntoM, bend, hue);
    for (let c = 0; c < 3; c += 1) expect(plumb[c]).toBeCloseTo(hue[c] ** 2, 12);
    // A low sight has the longer way up: more stain, by the bent way's length and no more.
    const low = stainUnder(w.seeIntoM, 0.1, w.seeIntoM, bend, hue);
    expect(low[2]).toBeLessThan(plumb[2]);
    expect(low[2]).toBeCloseTo(hue[2] ** (1 + 1 / sightDownUnder(0.1, bend)), 12);
    // Deeper is browner, at every sight.
    for (const sine of [0.09, 0.17, 0.5, 1]) {
      let before = 1;
      for (const depth of [0.02, 0.05, 0.1, 0.2, 0.4]) {
        const blue = stainUnder(depth, sine, w.seeIntoM, bend, hue)[2];
        expect(blue, `${sine} ${depth}`).toBeLessThan(before);
        before = blue;
      }
    }
    // The sunken plank at a wading walker's sight (a third of the sight's depth down): its blue falls to between
    // a half and nine tenths of its red, its green less than its blue does: brown, and neither grey nor black.
    for (const sine of [0.09, 0.17, 0.5]) {
      const plank = stainUnder(w.seeIntoM / 3, sine, w.seeIntoM, bend, hue);
      expect(plank[2], String(sine)).toBeGreaterThan(0.5);
      expect(plank[2], String(sine)).toBeLessThan(0.9);
      expect(plank[1], String(sine)).toBeGreaterThan(plank[2]);
      expect(plank[1], String(sine)).toBeLessThan(1);
    }
    // The surface's own lines lay that stain, with the hue handed to them, by the same two ways.
    const m = surfaceMaterial(names[0], look, facts, 'attribute');
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    expect((shader.uniforms.uSfSeeHue.value as THREE.Vector3).toArray()).toEqual(hue);
    expect(shader.fragmentShader).toContain('uniform vec3 uSfSeeHue;');
    expect(shader.fragmentShader).toContain('gl_FragColor.rgb *= exp(-sfWay / uLookSee) * pow(uSfSeeHue, vec3((sfDeep + sfWay) / uLookSee));');
  });

  it('gives the thick hanging vines a bark of their own, a dark grey-brown apart from the swamp trunk\'s red-brown (scenes_near_builder\'s ask of Dec 4 beside the causeway\'s picture, and its line of Dec 5: S04\'s stems are dark grey-brown, not one flat black)', () => {
    const vine = look.surfaces.byName['thick-hanging-vine-bark'];
    const trunk = look.surfaces.byName['swamp-trunk-bark'];
    expect(names).toContain('thick-hanging-vine-bark');
    expect(surfaceMaterial('thick-hanging-vine-bark', look, facts, 'attribute').name).toBe('thick-hanging-vine-bark');
    expect(vine).not.toBe(trunk);
    // Darker than the trunk in its red, and no black: a bark's own grey-brown, with hollows darker than its face;
    // a maker's sheet is held under the trunk's; less of the sun's rim.
    expect(vine.colour[0]).toBeLessThan(trunk.colour[0]);
    for (let i = 0; i < 3; i += 1) {
      expect(vine.colour[i]).toBeGreaterThan(0.08);
      expect(vine.colour[i]).toBeLessThan(0.2);
      expect(vine.sheetTint[i]).toBeLessThan(0.7 * trunk.sheetTint[i]);
      expect(vine.darkColour[i]).toBeLessThan(vine.colour[i] / 2);
      expect(vine.darkColour[i]).toBeGreaterThan(vine.colour[i] / 5);
    }
    // Grey-brown: its red, green and blue lie near each other, red first.
    expect(vine.colour[0]).toBeGreaterThan(vine.colour[1]);
    expect(vine.colour[1]).toBeGreaterThan(vine.colour[2]);
    expect(vine.colour[0] / vine.colour[2]).toBeLessThan(1.8);
    // No redder than the trunk: red over blue under the trunk's. Restated Dec 7, 2026: it read 'well under' (0.7 of
    // the trunk's) and 'less of the sun's rim than the trunk', when the trunk's row was red-brown with a full rim; the
    // deputy's note n3050, line 4, which is newer, has the trunks grey-brown without hard rims (the case below), so
    // the vine's rim is held by its own bound.
    expect(vine.colour[0] / vine.colour[2]).toBeLessThan(trunk.colour[0] / trunk.colour[2]);
    expect(vine.rim01).toBeLessThanOrEqual(0.3);
    expect(vine.glow).toBe(0);
    expect(vine.metal01).toBe(0);
  });

  it('gives the swamp trunks a matt grey-brown bark of broad plates between deep furrows, with no rim of light along its ridges and moss on it (the deputy\'s note n3050, line 4, beside LOOK and S01: the bark drew striped bright orange with hard rims)', () => {
    const trunk = look.surfaces.byName['swamp-trunk-bark'];
    const greyOf = (c: readonly number[]): number => Math.min(...c) / Math.max(...c);
    // Grey-brown: red first, and its three parts near each other, in the colour and in the tint of the maker's sheet.
    expect(trunk.colour[0]).toBeGreaterThan(trunk.colour[1]);
    expect(trunk.colour[1]).toBeGreaterThan(trunk.colour[2]);
    expect(greyOf(trunk.colour)).toBeGreaterThan(0.55);
    expect(greyOf(trunk.sheetTint)).toBeGreaterThan(0.75);
    // Matt, and no bright line along a ridge: no rim of the sun, no wet glint.
    expect(trunk.rim01).toBeLessThanOrEqual(0.1);
    expect(trunk.wetGloss01).toBeLessThanOrEqual(0.1);
    expect(trunk.roughness01).toBeGreaterThanOrEqual(0.9);
    // Furrowed: broad plates, deep furrows that are dark and not black.
    expect(trunk.furrow01).toBeGreaterThanOrEqual(0.8);
    expect(trunk.grainM[1]).toBeGreaterThanOrEqual(0.1);
    expect(trunk.grainM[0]).toBeGreaterThan(4 * trunk.grainM[1]);
    expect(trunk.reliefM).toBeGreaterThanOrEqual(0.01);
    for (let i = 0; i < 3; i += 1) {
      expect(trunk.darkColour[i]).toBeLessThan(trunk.colour[i] / 2);
      expect(trunk.darkColour[i]).toBeGreaterThan(trunk.colour[i] / 5);
    }
    // Moss on it, and bark: no metal, no light of its own.
    expect(trunk.moss01).toBeGreaterThanOrEqual(0.5);
    expect(trunk.metal01).toBe(0);
    expect(trunk.glow).toBe(0);
  });

  it('gives the pull rings of the flooded room a green bronze of their own: greener than it is red or blue, dark in the hollows, dull, part metal, and no light of its own (walk_builder\'s line of Dec 5, 1:27 AM MT; the kit\'s material "Green bronze ring")', () => {
    const ring = look.surfaces.byName['green-bronze-ring'];
    const brass = look.surfaces.byName['tool-brass'];
    expect(names).toContain('green-bronze-ring');
    expect(surfaceMaterial('green-bronze-ring', look, facts, 'attribute').name).toBe('green-bronze-ring');
    expect(ring).not.toBe(brass);
    // Green leads, and blue stands over red: the green of old bronze, where the tools' brass is yellow.
    expect(ring.colour[1]).toBeGreaterThan(1.2 * ring.colour[0]);
    expect(ring.colour[1]).toBeGreaterThan(ring.colour[2]);
    expect(ring.colour[2]).toBeGreaterThan(ring.colour[0]);
    expect(brass.colour[0]).toBeGreaterThan(brass.colour[1]);
    for (let i = 0; i < 3; i += 1) expect(ring.darkColour[i]).toBeLessThan(ring.colour[i] / 2);
    // Duller than the brass, and a part of a metal: a whole one reads flat black with nothing to mirror.
    expect(ring.roughness01).toBeGreaterThan(brass.roughness01);
    expect(ring.metal01).toBeGreaterThan(0);
    expect(ring.metal01).toBeLessThan(0.5);
    expect(ring.glow).toBe(0);
    expect(ring.through01).toBe(0);
  });

  it('has a row for the stone of the causeway\'s two fallen heads: pale warm grey with little moss, where the standing heads\' stone is dark and mossed (the lead\'s note n2930, point 5, beside S04)', () => {
    const fallen = look.surfaces.byName['fallen-causeway-head-stone-pale-with-lichen'];
    const standing = look.surfaces.byName['causeway-head-stone-pitted-with-lichen'];
    expect(names).toContain('fallen-causeway-head-stone-pale-with-lichen');
    expect(surfaceMaterial('fallen-causeway-head-stone-pale-with-lichen', look, facts, 'attribute').name).toBe('fallen-causeway-head-stone-pale-with-lichen');
    expect(fallen).not.toBe(standing);
    // Pale: each share over twice the standing heads', the three together over three times, and still a stone's, under a half.
    const sum = (t: readonly number[]) => t[0] + t[1] + t[2];
    expect(sum(fallen.colour)).toBeGreaterThan(3 * sum(standing.colour));
    for (let i = 0; i < 3; i += 1) {
      expect(fallen.colour[i]).toBeGreaterThan(2 * standing.colour[i]);
      expect(fallen.colour[i]).toBeLessThan(0.5);
      expect(fallen.darkColour[i]).toBeLessThan(fallen.colour[i] / 2);
      expect(fallen.darkColour[i]).toBeGreaterThan(standing.darkColour[i]);
    }
    // Warm: red over green over blue, where the standing heads' stone is cool.
    expect(fallen.colour[0]).toBeGreaterThan(fallen.colour[1]);
    expect(fallen.colour[1]).toBeGreaterThan(fallen.colour[2]);
    expect(standing.colour[2]).toBeGreaterThan(standing.colour[0]);
    // Little moss: under half of the standing heads', and not none. The lichen and the stone's own grain stay.
    expect(fallen.moss01).toBeLessThan(standing.moss01 / 2);
    expect(fallen.moss01).toBeGreaterThan(0);
    expect(fallen.lichen01).toBe(standing.lichen01);
    expect(fallen.grainM).toEqual(standing.grainM);
    expect(fallen.reliefM).toBe(standing.reliefM);
    expect(fallen.glow).toBe(0);
  });

  it('has a row for the blossoms of the orchids at the foot of the heart\'s tree: pale pink, thin enough for the light to come through, and no light of their own (the lead\'s note n3000 of Dec 5, point 3, beside S12)', () => {
    const orchid = look.surfaces.byName.orchid;
    const cap = look.surfaces.byName['pale-fungus'];
    const leaf = look.surfaces.byName['vine-leaf'];
    expect(names).toContain('orchid');
    expect(surfaceMaterial('orchid', look, facts, 'attribute').name).toBe('orchid');
    expect(orchid).not.toBe(cap);
    // Pink: red over green and over blue, by more than the pale cap's cream has; and pale, its red over a half, under chalk.
    expect(orchid.colour[0]).toBeGreaterThan(orchid.colour[1]);
    expect(orchid.colour[0]).toBeGreaterThan(orchid.colour[2]);
    expect(orchid.colour[0] / orchid.colour[1]).toBeGreaterThan(cap.colour[0] / cap.colour[1]);
    expect(orchid.colour[0]).toBeGreaterThan(0.5);
    expect(Math.max(...orchid.colour)).toBeLessThan(0.8);
    // No leaf: never green over red.
    expect(leaf.colour[1]).toBeGreaterThan(leaf.colour[0]);
    expect(orchid.colour[1]).toBeLessThan(orchid.colour[0]);
    // The veins and the throat are a deeper pink: darker in every part, and redder.
    for (let i = 0; i < 3; i += 1) expect(orchid.darkColour[i]).toBeLessThan(orchid.colour[i]);
    expect(orchid.darkColour[0] / orchid.darkColour[1]).toBeGreaterThan(orchid.colour[0] / orchid.colour[1]);
    // A thin petal: more of the light comes through than through a mushroom's cap, less than all; a soft edge against the light.
    expect(orchid.through01).toBeGreaterThan(cap.through01);
    expect(orchid.through01).toBeLessThan(1);
    expect(orchid.rim01).toBeGreaterThan(0);
    // Nothing grows on it, it is no metal and no glass, and it gives no light by itself.
    expect(orchid.moss01).toBe(0);
    expect(orchid.lichen01).toBe(0);
    expect(orchid.metal01).toBe(0);
    expect(orchid.clear01).toBe(0);
    expect(orchid.glow).toBe(0);
  });

  it('gives the round door at the gate a surface of its own: the temple\'s grey stone out in the weather, matte, with lichen, and no light of its own (the lead\'s note n2510 of Dec 4, 2:59 PM MT)', () => {
    // The name is the build's, as the gate's built files carry it.
    const door = look.surfaces.byName['round-door-stone'];
    expect(names).toContain('round-door-stone');
    expect(surfaceMaterial('round-door-stone', look, facts, 'attribute').name).toBe('round-door-stone');
    // Stone: no metal in it, matte, and grey (its three parts near each other), darker than chalk.
    expect(door.metal01).toBe(0);
    expect(door.roughness01).toBeGreaterThanOrEqual(0.6);
    expect(Math.min(...door.colour) / Math.max(...door.colour)).toBeGreaterThan(0.7);
    expect(Math.max(...door.colour)).toBeLessThan(0.4);
    for (let i = 0; i < 3; i += 1) expect(door.darkColour[i]).toBeLessThan(door.colour[i]);
    // Out in the weather it carries lichen, which the hall's stone in the dark does not.
    expect(door.lichen01).toBeGreaterThan(look.surfaces.byName['wet-wall-block-stone'].lichen01);
    // Nothing in this world glows by itself except a flame and a firefly; stone lets no light through.
    expect(door.glow).toBe(0);
    expect(door.through01).toBe(0);
    expect(door.clear01).toBe(0);
  });

  it('lays moss low on the round door, where the maker\'s mask puts it, in a stain and not a coat, and keeps the door\'s row to the door: a look read with another row for it differs in that one row alone (the deputy\'s note n3084 of Dec 8: the gate beside S05)', () => {
    const door = look.surfaces.byName['round-door-stone'];
    const hall = look.surfaces.byName['wet-wall-block-stone'];
    // More moss than the hall's stone in the dark, by the mask more than once over; a stain, not a coat: at the whole
    // share three times over the door stood as one even olive disc (a rough trial of Dec 8, 4:20 AM MT).
    expect(door.moss01).toBeGreaterThan(hall.moss01);
    expect(door.moss01).toBeLessThanOrEqual(0.6);
    expect(door.mossMaskTimes).toBeGreaterThan(1);
    expect(door.mossMaskTimes).toBeLessThan(3);
    // No more lichen than it had: at half the share in larger flecks the door wore hard white chips (the same trials).
    expect(door.lichen01).toBeLessThanOrEqual(0.25);
    // Another row for the door: every number of the look but that row's own is what it was, the water's among them
    // (outdoor water does not change) and every other surface's.
    const file = read(config.look.file);
    const row = file.surfaces.byName['round-door-stone'];
    row.moss01 = row.moss01 / 2;
    row.mossMaskTimes = 1;
    const other = readLook(file, config.look.lightGroups, areaIds);
    expect(other.surfaces.byName['round-door-stone'].moss01).not.toEqual(door.moss01);
    expect(other.water).toEqual(look.water);
    const without = (l: typeof look) => {
      const { 'round-door-stone': _own, ...rest } = l.surfaces.byName;
      return { ...l, surfaces: { ...l.surfaces, byName: rest } };
    };
    expect(without(other)).toEqual(without(look));
    expect(Object.keys(other.surfaces.byName)).toEqual(Object.keys(look.surfaces.byName));
  });

  it('gives the alligator three rows by part: a dark hide that takes little of the sun\'s rim, a wet glossy eye, dull ivory teeth (the lead\'s note n3030 of Dec 5, point 4b)', () => {
    const hide = look.surfaces.byName['alligator-hide'];
    const eye = look.surfaces.byName['alligator-eye'];
    const teeth = look.surfaces.byName['alligator-teeth'];
    for (const name of ['alligator-hide', 'alligator-eye', 'alligator-teeth']) {
      expect(names).toContain(name);
      expect(surfaceMaterial(name, look, facts, 'attribute').name).toBe(name);
      const row = look.surfaces.byName[name];
      // Each moves with the animal, glows by nothing, and nothing grows on it.
      expect(row.carried01, name).toBe(1);
      expect(row.glow, name).toBe(0);
      expect(row.metal01, name).toBe(0);
      expect(row.moss01, name).toBe(0);
      expect(row.lichen01, name).toBe(0);
    }
    // The hide: dark olive-brown; its sheet is not lifted over its own colour, and the low sun lays no pale band
    // along the back (S02 has a small dark low shape at the pass).
    expect(Math.max(...hide.colour)).toBeLessThan(0.15);
    for (const part of hide.sheetTint) expect(part).toBeLessThanOrEqual(1);
    for (const part of hide.sheetTint) expect(part).toBeGreaterThan(0.3);
    expect(hide.rim01).toBeLessThanOrEqual(0.2);
    // The eye: a dark wet ball, near a mirror, far smoother than the hide.
    expect(eye.roughness01).toBeLessThan(0.15);
    expect(eye.roughness01).toBeLessThan(hide.roughness01 / 2);
    expect(Math.max(...eye.colour)).toBeLessThan(0.15);
    expect(eye.wetGloss01).toBe(1);
    expect(eye.rim01).toBe(0);
    // The teeth: ivory, pale and warm (red over green over blue), and dull: rougher than the hide, no mirror.
    expect(teeth.colour[0]).toBeGreaterThan(0.4);
    expect(teeth.colour[0]).toBeLessThan(0.7);
    expect(teeth.colour[0]).toBeGreaterThan(teeth.colour[1]);
    expect(teeth.colour[1]).toBeGreaterThan(teeth.colour[2]);
    expect(teeth.roughness01).toBeGreaterThanOrEqual(0.5);
    expect(teeth.roughness01).toBeGreaterThan(hide.roughness01);
    expect(teeth.rim01).toBe(0);
  });

  it('gives the roots over the gate a bark of their own: dark warm brown and wet, never the stone\'s colour, apart from the pale bark of the temple tree (the lead\'s note n3030 of Dec 5, point 4a)', () => {
    const bark = look.surfaces.byName['gate-root-bark'];
    const pale = look.surfaces.byName['pale-root-bark-of-the-temple-tree'];
    const front = look.surfaces.byName['gate-front-stone'];
    expect(names).toContain('gate-root-bark');
    expect(surfaceMaterial('gate-root-bark', look, facts, 'attribute').name).toBe('gate-root-bark');
    expect(bark).not.toBe(pale);
    // Dark: darker than the pale bark and than the front's stone in each of its three parts.
    for (let i = 0; i < 3; i += 1) {
      expect(bark.colour[i]).toBeLessThan(pale.colour[i]);
      expect(bark.colour[i]).toBeLessThan(front.colour[i]);
      expect(bark.darkColour[i]).toBeLessThan(bark.colour[i]);
    }
    // Never the stone's colour: a brown, its red well over its blue, where the stone's three parts lie near each other.
    const spread = (c: readonly number[]) => Math.min(...c) / Math.max(...c);
    expect(spread(bark.colour)).toBeLessThan(0.5);
    expect(spread(front.colour)).toBeGreaterThan(0.7);
    expect(bark.colour[0]).toBeGreaterThan(bark.colour[1]);
    expect(bark.colour[1]).toBeGreaterThan(bark.colour[2]);
    // Wet: smoother than the pale bark, and still bark, far from a mirror; next to no pale lichen on it.
    expect(bark.roughness01).toBeLessThan(pale.roughness01);
    expect(bark.roughness01).toBeGreaterThanOrEqual(0.5);
    expect(bark.wetGloss01).toBe(1);
    expect(bark.lichen01).toBeLessThan(0.1);
    expect(bark.lichen01).toBeLessThan(pale.lichen01);
    // Bark that reads as bark from the paving before the gate: its furrows run along the root, wider and deeper than
    // the pale bark's fine grain, and most of its relief is furrow (the lead's note n3040 of Dec 5).
    expect(bark.grainM[0]).toBeGreaterThan(bark.grainM[1] * 4);
    expect(bark.grainM[1]).toBeGreaterThan(pale.grainM[1] * 2);
    expect(bark.reliefM).toBeGreaterThan(pale.reliefM * 2);
    expect(bark.furrow01).toBeGreaterThan(pale.furrow01);
    expect(bark.furrow01).toBeLessThanOrEqual(1);
    // Wood: no metal, no light of its own, none through it; it stands still in the world.
    expect(bark.metal01).toBe(0);
    expect(bark.glow).toBe(0);
    expect(bark.through01).toBe(0);
    expect(bark.clear01).toBe(0);
    expect(bark.carried01).toBe(0);
    // The pale bark stays pale and lichened: the tree of the heart and the hall's roots are not moved by this row.
    expect(spread(pale.colour)).toBeGreaterThan(0.7);
    expect(pale.lichen01).toBeGreaterThan(0.3);
  });

  it('gives the pale mushrooms of the hall a surface of their own: pale cream beside the bracket fungus\'s tan, a little light through the cap, and no light of its own (the lead\'s note n2390 of Dec 4, 5:20 AM MT)', () => {
    // The name is the build's, as the mushrooms' built files carry it.
    const pale = look.surfaces.byName['pale-fungus'];
    const bracket = look.surfaces.byName['bracket-fungus'];
    expect(names).toContain('pale-fungus');
    expect(surfaceMaterial('pale-fungus', look, facts, 'attribute').name).toBe('pale-fungus');
    // Pale: every part of its colour over the bracket fungus's lightest part, and no brighter than chalk.
    expect(Math.min(...pale.colour)).toBeGreaterThan(Math.max(...bracket.colour));
    expect(Math.max(...pale.colour)).toBeLessThan(0.8);
    // Cream, as S07 has the caps: red over green over blue, the three near each other.
    expect(pale.colour[0]).toBeGreaterThan(pale.colour[1]);
    expect(pale.colour[1]).toBeGreaterThan(pale.colour[2]);
    expect(Math.min(...pale.colour) / Math.max(...pale.colour)).toBeGreaterThan(0.7);
    // Its gills and its edge are darker, in the same hue.
    for (let i = 0; i < 3; i += 1) expect(pale.darkColour[i]).toBeLessThan(pale.colour[i] / 2);
    // A thin cap lets a little light through; it is no leaf.
    expect(pale.through01).toBeGreaterThan(0);
    expect(pale.through01).toBeLessThan(0.5);
    // Pale, never lit from inside: nothing in this world glows by itself except a flame and a firefly.
    expect(pale.glow).toBe(0);
    expect(pale.metal01).toBe(0);
    expect(pale.clear01).toBe(0);
    // No moss and no lichen grow on a mushroom's cap.
    expect(pale.moss01).toBe(0);
    expect(pale.mossMaskTimes).toBe(0);
    expect(pale.lichen01).toBe(0);
  });

  it('gives the murals one paint: red by itself, white where the second tint lies, matt, and no light of its own (the lead\'s ruling of Dec 4, 2:31 AM MT)', () => {
    // The name is the build's, after the kit's one paint ("Mural paint, red and white on stone").
    const paint = look.surfaces.byName['mural-paint'];
    expect(names).toContain('mural-paint');
    expect(surfaceMaterial('mural-paint', look, facts, 'attribute').name).toBe('mural-paint');
    // Red by itself: far more red than green, and more green than blue.
    expect(paint.colour[0]).toBeGreaterThan(paint.colour[1] * 2);
    expect(paint.colour[1]).toBeGreaterThan(paint.colour[2]);
    // White where the mesh's own tint is 1: the three parts near each other, paler than the red, and no brighter than chalk.
    const white = paint.colour.map((part, i) => part * paint.secondTint[i]);
    expect(Math.min(...white) / Math.max(...white)).toBeGreaterThan(0.75);
    expect(Math.min(...white)).toBeGreaterThan(paint.colour[0]);
    expect(Math.max(...white)).toBeLessThan(0.8);
    // The paint in the grain keeps the red's hue, so that the same tint turns it to a dim white and to no colour of its own.
    const dim = paint.darkColour.map((part, i) => part * paint.secondTint[i]);
    expect(Math.min(...dim) / Math.max(...dim)).toBeGreaterThan(0.75);
    expect(Math.max(...dim)).toBeLessThan(Math.min(...white));
    // Matt mineral paint: no metal, no shine, no light of its own, nothing seen or lit through it.
    expect(paint.roughness01).toBeGreaterThanOrEqual(0.8);
    expect(paint.metal01).toBe(0);
    expect(paint.glow).toBe(0);
    expect(paint.through01).toBe(0);
    expect(paint.clear01).toBe(0);
  });

  it('lets a share of the light through a thin sheet from each kind of light that falls on its far face: the sun, and inside the cone of each opening, so that a web in the hall is no board (the lead\'s note n2290, point 2)', () => {
    // The web's own numbers: a share of the light comes through it, and it is partly clear.
    const web = look.surfaces.byName['spider-web'];
    expect(web.through01).toBeGreaterThan(0);
    expect(web.clear01).toBeGreaterThan(0);
    expect(web.glow).toBe(0);
    // The sun's share and the cones' share are the same line: the far face, the light's own direction and colour, the sheet's share.
    const sun = 'uSfSheet.w * sfLit * directionalLights[0].color * BRDF_Lambert(material.diffuseColor)';
    const cone = 'uSfSheet.w * max(dot(sfBack, sfCone.direction), 0.0) * sfCone.color * BRDF_Lambert(material.diffuseColor)';
    expect(throughLines.split(sun)).toHaveLength(2);
    expect(throughLines.split(cone)).toHaveLength(2);
    // Every cone of the inside is asked, by the drawer's own count and its own reading of a cone, and only where it reaches.
    expect(throughLines).toContain('for (int sfI = 0; sfI < NUM_SPOT_LIGHTS; sfI++)');
    expect(throughLines).toContain('getSpotLightInfo(spotLights[sfI], geometryPosition, sfCone);');
    expect(throughLines).toContain('if (sfCone.visible)');
    expect(THREE.ShaderChunk.lights_pars_begin).toContain('void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light )');
    // Nothing is let through where the sheet has no share, and the lines stand in the web's shader once.
    expect(throughLines).toContain('uSfSheet.w > 0.0');
    const material = surfaceMaterial('spider-web', look, facts, 'attribute');
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    material.onBeforeCompile(shader as never, null as never);
    expect(shader.fragmentShader.split(throughLines)).toHaveLength(2);
    expect((shader.uniforms.uSfSheet.value as THREE.Vector4).w).toBe(web.through01);
  });

  it('is as much a metal as the look file says, and gives light by itself only where it is a flame or a firefly', () => {
    let metals = 0;
    let lit = 0;
    for (const name of names) {
      const numbers = look.surfaces.byName[name];
      const m = surfaceMaterial(name, look, facts, 'attribute');
      expect(m.metalness).toBe(numbers.metal01);
      expect(m.emissiveIntensity).toBe(numbers.glow);
      if (numbers.metal01 > 0) metals += 1;
      if (numbers.glow > 0) {
        lit += 1;
        // Nothing in this world glows by itself except a flame and a firefly (the kit's rule).
        expect(name).toMatch(/flame|firefly/);
        expect([m.emissive.r, m.emissive.g, m.emissive.b]).toEqual([...numbers.colour]);
      } else {
        expect(m.emissiveIntensity).toBe(0);
      }
    }
    expect(metals).toBeGreaterThan(0);
    expect(lit).toBeGreaterThan(0);
    // A stand-in with no surface is no metal and gives no light.
    const plain = surfaceMaterial(null, look, facts, 'attribute');
    expect(plain.metalness).toBe(0);
    expect(plain.emissive.getHex()).toBe(0);
  });

  it('gives a stand-in without a surface the one grey of the look file', () => {
    const m = surfaceMaterial(null, look, facts, 'attribute');
    expect(m.color.r).toBeCloseTo(look.standIn.albedo01, 6);
    expect(m.roughness).toBe(look.standIn.roughness01);
  });

  it('takes the place of its grain from the seed alone', () => {
    expect(grainOffset(config.seed)).toEqual(grainOffset(config.seed));
    expect(grainOffset(config.seed)).not.toEqual(grainOffset(config.seed + 1));
    for (const n of grainOffset(config.seed)) expect(Number.isFinite(n)).toBe(true);
  });
});

describe('the runs of stand-ins by the surface they wear', () => {
  const [first, second] = names;
  const things = [
    thing('trunk', { kind: 'cylinder', size: [2, 9, 2], axis: 'y' }),
    thing('deck', { kind: 'box', size: [2, 0.2, 12] }),
    thing('rail', { kind: 'box', size: [0.1, 0.1, 5] }, 90),
    thing('grey thing', { kind: 'box', size: [1, 1, 1] }),
    thing('pond', { kind: 'water', outline: [[0, 0], [1, 0], [1, 1]], depthM: null }),
  ];
  const worn: Record<string, Worn> = { trunk: { name: first, grain: 'long' }, deck: { name: second, grain: 'across' }, rail: { name: second, grain: 'long' } };
  const runs = standInSurfaces({ things, eyes: { p: [0, 0, 0], q: NO_TURN } } as never, config.engine.standInRoundSidesCount, (t) => worn[t.part] ?? null);

  it('puts every triangle that stands into one run, the grey ones first, and leaves the water out', () => {
    expect(runs.runs.map((r) => r.surface)).toEqual([null, ...[first, second].sort()]);
    let at = 0;
    for (const run of runs.runs) {
      expect(run.start).toBe(at);
      expect(run.count % 3).toBe(0);
      at += run.count;
    }
    expect(at).toBe(runs.positions.length / 3);
    expect(runs.grains.length).toBe(runs.positions.length);
    // A box is twelve triangles: the grey run is the one box without a surface.
    expect(runs.runs[0].count).toBe(36);
  });

  it('runs the grain up a trunk, across a deck and along a rail as the rail is turned', () => {
    const grainOf = (surface: string, corner: number) => {
      const run = runs.runs.find((r) => r.surface === surface)!;
      const i = (run.start + corner) * 3;
      return [runs.grains[i], runs.grains[i + 1], runs.grains[i + 2]];
    };
    const near = (a: number[], b: number[]) => a.forEach((n, i) => expect(Math.abs(n)).toBeCloseTo(Math.abs(b[i]), 6));
    near(grainOf(first, 0), [0, 1, 0]);
    // The deck comes first in its run (the order of the list): its planks lie across its long side.
    near(grainOf(second, 0), [1, 0, 0]);
    // The rail is long in z and turned a quarter about y: its grain runs along x.
    near(grainOf(second, 36), [1, 0, 0]);
  });
});

describe('a clear surface', () => {
  it('lets what is behind it be seen by its share: it is drawn after the others, over them, and writes no depth; a flame is never clear, so it stands before the glass is laid', () => {
    const clear = names.filter((name) => look.surfaces.byName[name].clear01 > 0);
    // The lantern's glass is one, by the name its file gives it, and more of the flame is seen than of the glass.
    const glass = names.find((name) => /glass/.test(name));
    expect(glass).toBeDefined();
    expect(clear).toContain(glass);
    expect(look.surfaces.byName[glass as string].clear01).toBeGreaterThan(0.5);
    for (const name of names) {
      const n = look.surfaces.byName[name];
      const m = surfaceMaterial(name, look, facts, 'up');
      expect(n.clear01).toBeGreaterThanOrEqual(0);
      expect(n.clear01).toBeLessThan(1);
      if (n.clear01 > 0) {
        expect(m.transparent).toBe(true);
        expect(m.depthWrite).toBe(false);
        expect(m.opacity).toBeCloseTo(1 - n.clear01, 12);
        // Glass gives no light by itself.
        expect(n.glow).toBe(0);
      } else {
        expect(m.transparent).toBe(false);
        expect(m.depthWrite).toBe(true);
        expect(m.opacity).toBe(1);
      }
      // What gives light by itself is solid: the drawer lays it with the solid things, before any clear one.
      if (n.glow > 0) expect(n.clear01).toBe(0);
    }
    expect(clearOpacity(0)).toBe(1);
    expect(clearOpacity(0.8)).toBeCloseTo(0.2, 12);
    expect(clearOpacity(1)).toBe(0);
    expect(clearOpacity(3)).toBe(0);
  });

  it('draws a thin sheet by its own cover where its file carries one: the fourth value of a point\'s colour thins what the sheet lays over the things behind it, so a web is thread and gaps and no pane (scenes_far_builder\'s bake of Dec 4, 2026, 3:40 AM MT)', () => {
    const web = look.surfaces.byName['spider-web'];
    expect(web.clear01).toBeGreaterThan(0);
    // The file's own material says that its points carry a colour; the look's material keeps that word, or the drawer hands the shader no fourth value at all.
    const own = new THREE.MeshStandardMaterial({ vertexColors: true });
    const material = surfaceMaterial('spider-web', look, facts, 'attribute', own);
    expect(material.vertexColors).toBe(true);
    expect(material.transparent).toBe(true);
    expect(material.opacity).toBeCloseTo(clearOpacity(web.clear01), 12);
    // The drawer's own lines lay the point's four values over the surface's colour and its share, before the look's lines.
    expect(THREE.ShaderChunk.color_pars_fragment).toContain('varying vec4 vColor;');
    expect(THREE.ShaderChunk.color_vertex).toContain('vColor *= color;');
    expect(THREE.ShaderChunk.color_fragment).toContain('diffuseColor *= vColor;');
    const plain = THREE.ShaderLib.standard.fragmentShader;
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: plain };
    material.onBeforeCompile(shader as never, null as never);
    expect(shader.fragmentShader.indexOf('#include <color_fragment>')).toBeGreaterThan(-1);
    expect(shader.fragmentShader.indexOf('#include <color_fragment>')).toBeLessThan(shader.fragmentShader.indexOf('diffuseColor.rgb = sfAlbedo;'));
    // The look's lines set the three values of the colour and never the fourth: the cover, times the surface's own share, reaches the frame as it was baked.
    let own3 = 0;
    for (const line of shader.fragmentShader.split('\n')) {
      if (plain.includes(line)) continue;
      for (const laid of line.matchAll(/diffuseColor(\.[a-z]+)?\s*[-+*/]?=(?!=)/g)) {
        expect(laid[1]).toBe('.rgb');
        own3 += 1;
      }
      expect(line).not.toMatch(/gl_FragColor(\.a|\.w|\.rgba)?\s*[-+*/]?=(?!=)/);
    }
    expect(own3).toBeGreaterThan(0);
  });
});

describe("the carried light's least distance", () => {
  it("rides on the look's own flame as the drawer of models carries it, and the look's surfaces change no line of the shader's light for it", () => {
    // The number is the look file's own, and it lies inside the reach.
    const [, , , lantern] = config.look.lightGroups;
    expect(look.lantern.leastM).toBe(read(config.look.file).lightGroups[lantern].leastM);
    expect(look.lantern.leastM).toBeGreaterThanOrEqual(0);
    expect(look.lantern.leastM).toBeLessThan(look.lantern.reachM);
    // The drawer's line stands in the light chunk once the look's files are loaded, and the look's flame rides on it:
    // a decay under 0 whose size is the least distance. No least distance: the light keeps its own decay.
    expect(THREE.ShaderChunk[LEAST_DISTANCE_CHUNK.chunk]).toContain(LEAST_DISTANCE_CHUNK.now);
    for (const leastM of [look.lantern.leastM, 0.7, 2]) expect(leastDecayOf(leastM)).toBe(leastM > 0 ? -leastM : null);
    expect(leastDecayOf(0)).toBeNull();
    // A light chunk without the drawer's line is a loud failure, never a decay under 0 handed to a shader that does not know it.
    expect(() => leastDecayOf(0.7, 'no such line')).toThrow(/least distance/);
    expect(leastDecayOf(0, 'no such line')).toBeNull();
    // The look's own lamp takes it, once.
    const outside = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    expect(outside.split('const lampDecay = leastDecayOf(lantern.leastM);')).toHaveLength(2);
    expect(outside.split('if (lampDecay !== null) this.lamp.decay = lampDecay;')).toHaveLength(2);
    // The surfaces lay nothing of their own into the light's fall: one text and one program, whatever the least distance.
    const drawn = (leastM: number) => {
      const material = surfaceMaterial(names[0], { ...look, lantern: { ...look.lantern, leastM } }, facts, 'attribute');
      const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
      material.onBeforeCompile(shader as never, null as never);
      return { shader, key: material.customProgramCacheKey() };
    };
    const none = drawn(0);
    expect(none.shader.fragmentShader.split('#include <lights_pars_begin>')).toHaveLength(2);
    for (const leastM of [look.lantern.leastM, 0.7, 2]) {
      const { shader, key } = drawn(leastM);
      expect(shader.fragmentShader).toBe(none.shader.fragmentShader);
      expect(Object.keys(shader.uniforms)).toEqual(Object.keys(none.shader.uniforms));
      expect(key).toBe(none.key);
    }
  });
});

describe('the soft light from all round, by place', () => {
  // The lead's note n2440 of Dec 4, 2026: the table softLightByPlace, a place's name to the share, 0 to 1, of the
  // soft light from all round that reaches a thing there; its first row the vine curtain's place.
  const layout = read(config.world.layout.path) as { areas: { solids?: { name: string; centre: number[]; size: number[]; moves?: boolean }[]; cameras?: { hidden?: string[] }[] }[] };
  const file = read(config.look.file).surround.softLightByPlace as Record<string, { share01: number; share01Note: string } | string>;
  const rows = Object.keys(file).filter((k) => k !== 'note');
  const places = softPlacesOf(layout, look.surround.softLightByPlace);
  const compile = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };

  it('is a table of the look file: every row a solid of the layout with its box, a share from 0 to 1 and its note, the first row the curtain that hangs across the boardwalk', () => {
    expect(rows.length).toBeGreaterThan(0);
    expect(Object.keys(look.surround.softLightByPlace)).toEqual(rows);
    const solids = layout.areas.flatMap((a) => a.solids ?? []);
    for (const [i, name] of rows.entries()) {
      const row = file[name] as { share01: number; share01Note: string };
      const solid = solids.find((s) => s.name === name)!;
      expect(solid, name).toBeDefined();
      expect(row.share01).toBeGreaterThanOrEqual(0);
      expect(row.share01).toBeLessThanOrEqual(1);
      expect(row.share01Note).toContain('The build\'s starting number');
      expect(places[i]).toEqual({ name, at: solid.centre, half: solid.size.map((n) => n / 2), reachM: Math.max(...solid.size) / 2, share01: row.share01 });
    }
    // The first row: the one solid that the walker cuts, which the layout's cameras leave out of the grey view of its area.
    const hidden = layout.areas.flatMap((a) => (a.cameras ?? []).flatMap((c) => c.hidden ?? []));
    expect(hidden).toContain(rows[0]);
    expect(solids.find((s) => s.name === rows[0])!.moves).toBe(true);
    // A name the layout lacks, and a share that is none, fail loudly.
    expect(() => softPlacesOf(layout, { 'a place the layout lacks': 0.5 })).toThrow(/names "a place the layout lacks"/);
    expect(() => softPlacesOf(layout, { [rows[0]]: 1.5 })).toThrow(/a share is 0 to 1/);
    expect(() => softPlacesOf(layout, { [rows[0]]: -0.1 })).toThrow(/a share is 0 to 1/);
    expect(softPlacesOf(layout, {})).toEqual([]);
  });

  it('gives a thing in the place its share, eases back to the whole light over the box\'s own largest half size, and leaves every other place whole', () => {
    const place = places[0];
    const out = (m: number): [number, number, number] => [place.at[0], place.at[1], place.at[2] + place.half[2] + m];
    expect(softLightAt(places, place.at)).toBeCloseTo(places.reduce((s, p) => s * (p.name === place.name ? p.share01 : 1), 1), 9);
    expect(softLightAt([place], out(0))).toBeCloseTo(place.share01, 9);
    expect(softLightAt([place], out(place.reachM / 2))).toBeCloseTo((1 + place.share01) / 2, 9);
    expect(softLightAt([place], out(place.reachM))).toBe(1);
    expect(softLightAt([place], out(place.reachM * 5))).toBe(1);
    let before = place.share01;
    for (let m = 0.05; m <= place.reachM; m += 0.05) {
      const now = softLightAt([place], out(m));
      expect(now).toBeGreaterThanOrEqual(before);
      before = now;
    }
    // Two places that meet take both shares; no place, the whole light.
    expect(softLightAt([place, place], place.at)).toBeCloseTo(place.share01 * place.share01, 9);
    expect(softLightAt([], place.at)).toBe(1);
  });

  it('lays the share onto the light the surroundings and the dome give a surface, and onto no other light; a look with no place draws as before, letter for letter', () => {
    const plain = surfaceMaterial(names[0], look, facts, 'attribute');
    const placed = surfaceMaterial(names[0], look, { ...facts, soft: places }, 'attribute');
    const [a, b] = [compile(plain), compile(placed)];
    expect(a.fragmentShader).not.toContain('LOOK_SOFT_PLACES');
    expect(Object.keys(a.uniforms).filter((k) => k.startsWith('uSfSoft'))).toEqual([]);
    expect(plain.customProgramCacheKey()).not.toBe(placed.customProgramCacheKey());
    expect(surfaceMaterial(names[0], look, { ...facts, soft: [] }, 'attribute').customProgramCacheKey()).toBe(plain.customProgramCacheKey());
    // The lines stand once, before three.js hands the light from all round to the surface.
    const f = b.fragmentShader;
    expect(f).toContain(`#define LOOK_SOFT_PLACES ${places.length}\n`);
    expect(f.match(/sfSoft \*= mix\(uSfSoftShare\[i\]\.x, 1\.0, smoothstep\(0\.0, uSfSoftShare\[i\]\.y, sfOff\)\);/g)).toHaveLength(1);
    expect(f.match(/float sfOff = length\(max\(abs\(vLookWorld - uSfSoftAt\[i\]\) - uSfSoftHalf\[i\], 0\.0\)\);/g)).toHaveLength(1);
    for (const line of ['irradiance *= sfSoft;', 'iblIrradiance *= sfSoft;', 'radiance *= sfSoft;']) expect(f.split(`    ${line}`).length, line).toBe(2);
    expect(f.lastIndexOf('radiance *= sfSoft;')).toBeLessThan(f.indexOf('#include <lights_fragment_end>'));
    expect(f.indexOf('#include <lights_fragment_maps>')).toBeLessThan(f.indexOf('float sfSoft = 1.0;'));
    expect(f).not.toMatch(/(directLight|reflectedLight)[^;\n]*sfSoft/);
    // With the lines out, the text is the plain one's.
    const cut = f.slice(0, f.indexOf('\n#ifdef LOOK_SOFT_PLACES')) + f.slice(f.indexOf('#include <lights_fragment_end>'));
    expect(cut.replace(/#define LOOK_SOFT_PLACES \d+\nuniform vec3 uSfSoftAt\[LOOK_SOFT_PLACES\];\nuniform vec3 uSfSoftHalf\[LOOK_SOFT_PLACES\];\nuniform vec2 uSfSoftShare\[LOOK_SOFT_PLACES\];\n/, '')).toBe(a.fragmentShader);
    // The numbers the lines read are the places' own.
    const share = b.uniforms.uSfSoftShare.value as THREE.Vector2[];
    const at = b.uniforms.uSfSoftAt.value as THREE.Vector3[];
    const half = b.uniforms.uSfSoftHalf.value as THREE.Vector3[];
    expect(share.map((v) => [v.x, v.y])).toEqual(places.map((p) => [p.share01, p.reachM]));
    expect(at.map((v) => v.toArray())).toEqual(places.map((p) => p.at));
    expect(half.map((v) => v.toArray())).toEqual(places.map((p) => p.half));
  });
});

describe('the carried light through the thin parts of the walker\'s skin', () => {
  // The lead's note n2490 of Dec 4, 2026, point 1: the lantern's light passes through the thin parts of the skin; until
  // hands_builder's thinness value at each point is on a branch the term stands on a number by surface, and no other
  // surface takes the term.
  const file = read(config.look.file).surfaces.lanternThroughByName as Record<string, { share01: number; share01Note: string } | string>;
  const rows = Object.keys(file).filter((k) => k !== 'note');
  const compile = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };

  it('is a table of the look file with one row, the walker\'s skin: a share over 0 and at most 1 with its note, and no other surface takes the term', () => {
    expect(rows).toEqual(['walker-skin']);
    expect(Object.keys(look.surfaces.lanternThroughByName)).toEqual(rows);
    const row = file['walker-skin'] as { share01: number; share01Note: string };
    expect(row.share01).toBeGreaterThan(0);
    expect(row.share01).toBeLessThanOrEqual(1);
    expect(row.share01Note).toContain('The build\'s starting number');
    expect(lampThroughOf(look, 'walker-skin')).toBe(row.share01);
    for (const name of names) if (name !== 'walker-skin') expect(lampThroughOf(look, name), name).toBe(0);
    expect(lampThroughOf(look, null)).toBe(0);
  });

  it('hands the share to the skin\'s shader and none to another surface\'s, and lets through each point light\'s light on the far face, read by the drawer\'s own lines', () => {
    const skin = compile(surfaceMaterial('walker-skin', look, facts, 'attribute'));
    expect(skin.uniforms.uSfLampThrough.value).toBe(look.surfaces.lanternThroughByName['walker-skin']);
    expect(skin.fragmentShader.split(lampThroughLines)).toHaveLength(2);
    expect(skin.fragmentShader).toContain('uniform float uSfLampThrough;');
    for (const name of names) if (name !== 'walker-skin') expect(compile(surfaceMaterial(name, look, facts, 'attribute')).uniforms.uSfLampThrough.value, name).toBe(0);
    // Only where a point light stands and the surface has a share; every point light is asked, by the drawer's own count.
    expect(lampThroughLines).toContain('#if NUM_POINT_LIGHTS > 0');
    expect(lampThroughLines).toContain('uSfLampThrough > 0.0');
    expect(lampThroughLines).toContain('for (int sfJ = 0; sfJ < NUM_POINT_LIGHTS; sfJ++)');
    expect(lampThroughLines).toContain('getPointLightInfo(pointLights[sfJ], geometryPosition, sfLamp);');
    expect(lampThroughLines).toContain('if (sfLamp.visible)');
    // The far face, the light's own direction and colour, the surface's share and its own colour.
    expect(lampThroughLines.split('uSfLampThrough * max(dot(-geometryNormal, sfLamp.direction), 0.0) * sfLamp.color * BRDF_Lambert(material.diffuseColor)')).toHaveLength(2);
    expect(THREE.ShaderChunk.lights_pars_begin).toContain('void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light )');
  });

  it('fails loudly on a row for a surface the look file does not have, and on a share that is not from 0 to 1', () => {
    const unknown = read(config.look.file);
    unknown.surfaces.lanternThroughByName['a surface that is not there'] = { ...unknown.surfaces.lanternThroughByName['walker-skin'] };
    expect(() => readLook(unknown, config.look.lightGroups, areaIds)).toThrow(/lanternThroughByName.*a surface that is not there.*no surface of that name/);
    const over = read(config.look.file);
    over.surfaces.lanternThroughByName['walker-skin'].share01 = 1.5;
    expect(() => readLook(over, config.look.lightGroups, areaIds)).toThrow(/share01/);
  });
});

describe('the spider\'s coat of hair', () => {
  // The lead's note n2570 of Dec 4, 2026, point 1: the table surfaces.coatByName, one row spider-hair-and-fangs with
  // two numbers, sheen and soft01, each with its note; the reading of the file's `_COAT`, then the drawing.
  const file = read(config.look.file).surfaces.coatByName as Record<string, { sheen: number; sheenNote: string; soft01: number; soft01Note: string } | string>;
  const rows = Object.keys(file).filter((k) => k !== 'note');
  const compile = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };

  it('is a table of the look file with one row, the spider\'s surface: a sheen of 0 or more and a softness from 0 to 1, each with its note, and no other surface has a coat', () => {
    expect(rows).toEqual(['spider-hair-and-fangs']);
    expect(Object.keys(look.surfaces.coatByName)).toEqual(rows);
    const row = file['spider-hair-and-fangs'] as { sheen: number; sheenNote: string; soft01: number; soft01Note: string };
    expect(row.sheen).toBeGreaterThan(0);
    expect(row.soft01).toBeGreaterThan(0);
    expect(row.soft01).toBeLessThanOrEqual(1);
    expect(row.sheenNote).toContain('The build\'s starting number');
    expect(row.soft01Note).toContain('The build\'s starting number');
    expect(coatOf(look, 'spider-hair-and-fangs')).toEqual({ sheen: row.sheen, soft01: row.soft01 });
    for (const name of names) if (name !== 'spider-hair-and-fangs') expect(coatOf(look, name), name).toBeNull();
    expect(coatOf(look, null)).toBeNull();
  });

  it('hands both numbers to the spider\'s shader and noughts to another surface\'s, softens the skin before the lights and multiplies the light that fell after them', () => {
    const spider = compile(surfaceMaterial('spider-hair-and-fangs', look, facts, 'attribute'));
    const got = spider.uniforms.uSfCoat.value as THREE.Vector2;
    expect([got.x, got.y]).toEqual([look.surfaces.coatByName['spider-hair-and-fangs'].sheen, look.surfaces.coatByName['spider-hair-and-fangs'].soft01]);
    for (const name of names) if (name !== 'spider-hair-and-fangs') {
      const other = compile(surfaceMaterial(name, look, facts, 'attribute')).uniforms.uSfCoat.value as THREE.Vector2;
      expect([other.x, other.y], name).toEqual([0, 0]);
    }
    const text = spider.fragmentShader;
    expect(text).toContain('uniform vec2 uSfCoat;');
    expect(text.split(coatLines.soft)).toHaveLength(2);
    expect(text.split(coatLines.sheen)).toHaveLength(2);
    // The soft part stands after the surface's own body and before the lights; the sheen after every light has been laid, and before the rim.
    const at = (s: string) => text.indexOf(s);
    expect(at(coatLines.soft)).toBeGreaterThan(at('roughnessFactor = sfRough;'));
    expect(at(coatLines.soft)).toBeLessThan(at('#include <lights_fragment_begin>'));
    expect(at(coatLines.sheen)).toBeGreaterThan(at('#include <lights_fragment_end>'));
    expect(at(coatLines.sheen)).toBeLessThan(at('uSfRim.x > 0.0'));
    // No coat where the surface is not drawn or has no row; whole where the file says nothing; the file's own value held from 0 to 1.
    expect(coatLines.soft).toContain('float sfCoat = 0.0;');
    expect(coatLines.soft).toContain('if (uSfOn > 0.5 && uLookPlain < 0.5 && (uSfCoat.x > 0.0 || uSfCoat.y > 0.0)) {\n  sfCoat = 1.0;\n  #ifdef LOOK_COAT\n    sfCoat = clamp(vLookCoat, 0.0, 1.0);\n  #endif');
    expect(coatLines.soft).toContain('roughnessFactor = mix(roughnessFactor, 1.0, sfCoat * uSfCoat.y);');
    expect(coatLines.soft).toContain('normal = normalize(mix(normal, nonPerturbedNormal, sfCoat * uSfCoat.y));');
    expect(THREE.ShaderChunk.normal_fragment_begin).toContain('vec3 nonPerturbedNormal = normal;');
    // The sheen multiplies light that is there, direct and soft alike, and adds none of its own.
    expect(coatLines.sheen).toContain('float sfSheen = 1.0 + sfCoat * uSfCoat.x * pow(1.0 - clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0), uSfRim.y);');
    expect(coatLines.sheen).toContain('reflectedLight.directDiffuse *= sfSheen;');
    expect(coatLines.sheen).toContain('reflectedLight.indirectDiffuse *= sfSheen;');
    expect(coatLines.sheen).not.toMatch(/\+=/);
    expect(COAT_ATTRIBUTE).toBe('_COAT'.toLowerCase());
  });

  it('raises the light by the coat, the sheen and how far the skin turns from the eye, by this file\'s own arithmetic', () => {
    const { sheen } = look.surfaces.coatByName['spider-hair-and-fangs'];
    const power = look.surfaces.rimPower;
    expect(coatSheen(1, 1, sheen, power)).toBe(1);
    expect(coatSheen(0, 1, sheen, power)).toBeCloseTo(1 + sheen, 12);
    expect(coatSheen(0, 0, sheen, power)).toBe(1);
    expect(coatSheen(0, 0.5, sheen, power)).toBeCloseTo(1 + 0.5 * sheen, 12);
    expect(coatSheen(0.5, 1, sheen, power)).toBeCloseTo(1 + sheen * 0.5 ** power, 12);
    expect(coatSheen(0.5, 0.8, 2, 3)).toBeCloseTo(1 + 0.8 * 2 * 0.125, 12);
    // Held where a number leaves its span: a coat over 1 or under 0, a face turned from the eye.
    expect(coatSheen(0, 3, sheen, power)).toBeCloseTo(1 + sheen, 12);
    expect(coatSheen(0, -1, sheen, power)).toBe(1);
    expect(coatSheen(-0.4, 1, sheen, power)).toBeCloseTo(1 + sheen, 12);
    expect(coatSheen(0.2, 1, sheen, power)).toBeGreaterThan(coatSheen(0.6, 1, sheen, power));
  });

  it('fails loudly on a row for a surface the look file does not have, on a sheen under 0 and on a softness that is not from 0 to 1', () => {
    const unknown = read(config.look.file);
    unknown.surfaces.coatByName['a surface that is not there'] = { ...unknown.surfaces.coatByName['spider-hair-and-fangs'] };
    expect(() => readLook(unknown, config.look.lightGroups, areaIds)).toThrow(/coatByName.*a surface that is not there.*no surface of that name/);
    const under = read(config.look.file);
    under.surfaces.coatByName['spider-hair-and-fangs'].sheen = -0.1;
    expect(() => readLook(under, config.look.lightGroups, areaIds)).toThrow(/sheen/);
    const over = read(config.look.file);
    over.surfaces.coatByName['spider-hair-and-fangs'].soft01 = 1.2;
    expect(() => readLook(over, config.look.lightGroups, areaIds)).toThrow(/soft01/);
  });
});

describe('the courses of a wall of blocks', () => {
  // The lead's notes n3043 (the log run beside S06: "Without it no stone there reads") and n3045, point 2: a table of
  // the look file by the quality team's own recommendation, surfaces.coursesByName. The plank's seam is laid across the
  // surface's normal and swirled into a moire on the carved walls (rough stills of 1:41 PM and 10:40 PM MT, Dec 5,
  // 2026); these joints are laid by the place in the world alone.
  type CourseRow = { courseM: number; courseMNote: string; blockM: number; blockMNote: string; jointM: number; jointMNote: string; jointMoss: number; jointMossNote: string; wearM: number; wearMNote: string; wearDeepM: number; wearDeepMNote: string; wearDark01: number; wearDark01Note: string; stain01: number; stain01Note: string; stainM: [number, number]; stainMNote: string };
  const file = read(config.look.file).surfaces.coursesByName as Record<string, CourseRow | string>;
  const rows = Object.keys(file).filter((k) => k !== 'note');
  const compile = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };

  it('is a table of the look file, the log run\'s wall stone among its rows: blocks longer than high, a narrow joint with moss in it, each number with its note; a surface with a row has no plank\'s seam', () => {
    expect(typeof file.note).toBe('string');
    expect(rows).toContain('log-run-wall-stone');
    expect(Object.keys(look.surfaces.coursesByName)).toEqual(rows);
    for (const name of rows) {
      const row = file[name] as CourseRow;
      expect(names, name).toContain(name);
      expect(look.surfaces.byName[name].seamM, name).toBe(0);
      // A course a man's knee to his hip high (S06, by eye), a block longer than high and under three times as long.
      expect(row.courseM, name).toBeGreaterThanOrEqual(0.45);
      expect(row.courseM, name).toBeLessThanOrEqual(1);
      expect(row.blockM, name).toBeGreaterThan(row.courseM);
      expect(row.blockM, name).toBeLessThan(3 * row.courseM);
      // A joint is a line: its dark reaches at most a twelfth of the course from its middle, and at least 1 cm.
      expect(row.jointM, name).toBeGreaterThanOrEqual(0.01);
      expect(row.jointM * 12, name).toBeLessThanOrEqual(row.courseM);
      // Moss in the joint: on an upright face with no mask the joint's middle reaches the moss's edge at the mean of the
      // field's noise (0.5), and the block's face beside it does not.
      const own = look.surfaces.byName[name].moss01;
      expect(0.5 + own - 1 + row.jointMoss, name).toBeGreaterThanOrEqual(look.surfaces.mossEdge);
      expect(0.5 + own - 1, name).toBeLessThan(look.surfaces.mossEdge);
      for (const key of ['courseM', 'blockM', 'jointM', 'jointMoss', 'wearM', 'wearDeepM', 'wearDark01', 'stain01', 'stainM'] as const) expect(row[`${key}Note`], `${name} ${key}`).toContain('The build\'s starting number');
      expect(coursesOf(look, name)).toEqual({ courseM: row.courseM, blockM: row.blockM, jointM: row.jointM, jointMoss: row.jointMoss, wearM: row.wearM, wearDeepM: row.wearDeepM, wearDark01: row.wearDark01, stain01: row.stain01, stainM: row.stainM });
    }
    for (const name of names) if (!rows.includes(name)) expect(coursesOf(look, name), name).toBeNull();
    expect(coursesOf(look, null)).toBeNull();
  });

  it('lays a joint by the place alone: a bed at each even height, an upright joint along the wall slid course by course; the normal only says which joints a face shows, so a joint over carved stone may fade and never moves', () => {
    const row = look.surfaces.coursesByName['log-run-wall-stone'];
    const { courseM, blockM, jointM } = row;
    const toX: [number, number, number] = [1, 0, 0];
    const toZ: [number, number, number] = [0, 0, 1];
    const mid = 0.5 * blockM;
    // A bed: whole in its middle, gone at the joint's reach, none in the middle of a block's face.
    expect(courseJointAt([1.55, 3 * courseM, mid], toX, row, 0)).toBe(1);
    expect(courseJointAt([1.55, 3 * courseM + jointM, mid], toX, row, 0)).toBe(0);
    expect(courseJointAt([1.55, 3 * courseM + 0.5 * jointM, mid], toX, row, 0)).toBeCloseTo(0.5, 12);
    expect(courseJointAt([1.55, 3.5 * courseM, mid], toX, row, 0)).toBe(0);
    // The same bed on a face turned to z, and wherever the place lies along the wall or through it.
    expect(courseJointAt([mid, 3 * courseM, -8], toZ, row, 0)).toBe(1);
    for (const x of [1.5, 1.55, 1.61]) for (const z of [-7.3, -5.1, 0.4]) expect(courseJointAt([x, -2 * courseM, z], toX, row, 0.37)).toBe(1);
    // An upright joint: on a face turned to x it lies at even places of z, on one turned to z at even places of x.
    expect(courseJointAt([1.55, 3.5 * courseM, 4 * blockM], toX, row, 0)).toBe(1);
    expect(courseJointAt([4 * blockM, 3.5 * courseM, mid], toZ, row, 0)).toBe(1);
    // A face turned to x shows none of the joints across x (the wall's own thickness would cut them as rings round the carving).
    expect(courseJointAt([4 * blockM, 3.5 * courseM, mid], toX, row, 0)).toBe(0);
    expect(courseJointAt([mid, 3.5 * courseM, 4 * blockM], toZ, row, 0)).toBe(0);
    // Each course is slid by its own share of a block: the upright joint moves with it, the bed does not.
    expect(courseJointAt([1.55, 3.5 * courseM, 4 * blockM], toX, row, 0.5)).toBe(0);
    expect(courseJointAt([1.55, 3.5 * courseM, 3.5 * blockM], toX, row, 0.5)).toBe(1);
    expect(courseJointAt([1.55, 3 * courseM, mid], toX, row, 0.5)).toBe(1);
    // Carved stone: the normal turns from pixel to pixel. Turned a little (a ring's flank), every joint stands whole
    // where it stood; turned far, a joint may fade, but it is never laid anywhere else: where the plain face has no
    // joint, no turn of the normal makes one, except the joints across the wall's own thickness on a flank turned to them.
    const turn = (n: [number, number, number]): [number, number, number] => { const l = Math.hypot(...n); return [n[0] / l, n[1] / l, n[2] / l]; };
    for (const flank of [turn([1, 0.3, 0.2]), turn([1, -0.35, -0.3]), turn([1, 0.1, 0.45])]) {
      expect(courseJointAt([1.55, 3 * courseM, mid], flank, row, 0)).toBe(1);
      expect(courseJointAt([1.55, 3.5 * courseM, 4 * blockM], flank, row, 0)).toBe(1);
      expect(courseJointAt([1.55, 3.5 * courseM, mid], flank, row, 0)).toBe(0);
    }
    for (const steep of [turn([1, 1.2, 0]), turn([1, -2, 0.3])]) {
      expect(courseJointAt([1.55, 3 * courseM, mid], steep, row, 0)).toBeLessThan(1);
      expect(courseJointAt([1.55, 3.5 * courseM, mid], steep, row, 0)).toBe(0);
    }
    // A face that looks up or down (a floor, a roof, the top of a kerb) shows no joint at all.
    for (const up of [[0, 1, 0], [0, -1, 0], turn([0.3, 1, 0.2])] as [number, number, number][]) for (const y of [3, 3.5]) expect(courseJointAt([1.55, y * courseM, 4 * blockM], up, row, 0)).toBe(0);
  });

  it('hands the row to its surface\'s shader and no course to another\'s, and the shader lays the joints by the world\'s place before the grain\'s seed, never by the grain\'s direction or across the normal', () => {
    for (const name of names) {
      const got = compile(surfaceMaterial(name, look, facts, 'attribute')).uniforms.uSfCourse.value as THREE.Vector4;
      const row = coursesOf(look, name);
      if (row) expect([got.x, got.y, got.z, got.w], name).toEqual([row.courseM, row.blockM, row.jointM, row.jointMoss]);
      else expect([got.x, got.w], name).toEqual([0, 0]);
    }
    const source = readFileSync(resolve(root, 'src/world/surfaces.ts'), 'utf8');
    const once = (line: string) => expect(source.split(line), line).toHaveLength(2);
    once('  vec3 sfC = sfP;\n  sfP += uSfSeed;\n');
    once('    float sfCy = sfC.y / uSfCourse.x;\n');
    once('    vec2 sfCu = sfC.zx / uSfCourse.y + sfHash(vec3(sfRow, 5.0, 2.0));\n');
    once('    vec2 sfTurned = smoothstep(0.55, 0.8, abs(sfN.xz));\n');
    once('    float sfUpright = 1.0 - smoothstep(0.5, 0.8, abs(sfN.y));\n');
    once('    sfJoint = max(1.0 - smoothstep(0.0, uSfCourse.z, sfBed), max(sfUpJoint.x, sfUpJoint.y)) * sfUpright * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfCourse.z));\n');
    once('  sfField += uSfCourse.w * sfJoint;\n');
    const from = source.indexOf('  if (uSfCourse.x > 0.0) {\n');
    const block = source.slice(from, source.indexOf('\n  }\n', from));
    expect(from).toBeGreaterThan(0);
    expect(block).not.toMatch(/cross\(|sfG\b|sfS\b|sfP\b|vLookGrain/);
  });

  it('fails loudly on a row for a surface the look file does not have, on a surface that has a plank\'s seam, on a course or a block of no size, on a joint as wide as the block and on a joint that takes moss away', () => {
    const broken = (change: (rows: Record<string, CourseRow>, all: { surfaces: { byName: Record<string, { seamM: number }> } }) => void) => {
      const o = read(config.look.file);
      change(o.surfaces.coursesByName, o);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    const first = 'log-run-wall-stone';
    expect(broken((r) => { r['a surface that is not there'] = { ...r[first] }; })).toThrow(/coursesByName.*a surface that is not there.*no surface of that name/);
    expect(broken((r, o) => { o.surfaces.byName[first].seamM = 0.5; })).toThrow(/coursesByName.*planks or courses, never both/);
    expect(broken((r) => { r[first].courseM = 0; })).toThrow(/courseM/);
    expect(broken((r) => { r[first].blockM = -1; })).toThrow(/blockM/);
    expect(broken((r) => { r[first].jointM = 0; })).toThrow(/jointM/);
    expect(broken((r) => { r[first].jointM = r[first].courseM / 3; })).toThrow(/jointM/);
    expect(broken((r) => { r[first].jointMoss = -0.1; })).toThrow(/jointMoss/);
    expect(broken(() => {})).not.toThrow();
  });

  it('wears each block round and darker toward the joints it shows and stains its face with what runs down the wall, by the row\'s own numbers: S06, S08 and S12 have rough, dark, stained blocks where a film still of 11:11 PM MT, Dec 5 showed smooth pale faces between the joints', () => {
    for (const name of rows) {
      const row = file[name] as CourseRow;
      // The worn edge starts at the joint and leaves the block a face: at most a quarter of the course from each bed.
      expect(row.wearM, name).toBeGreaterThanOrEqual(row.jointM);
      expect(row.wearM * 4, name).toBeLessThanOrEqual(row.courseM);
      // It falls away, and no steeper than one in two; it is darker, and never black.
      expect(row.wearDeepM, name).toBeGreaterThan(0);
      expect(row.wearDeepM * 2, name).toBeLessThanOrEqual(row.wearM);
      expect(row.wearDark01, name).toBeGreaterThan(0);
      expect(row.wearDark01, name).toBeLessThanOrEqual(0.7);
      // Stains: they darken a face by a third at least and never to black; far longer down the wall than across, and narrower than half a block.
      expect(row.stain01, name).toBeGreaterThanOrEqual(0.3);
      expect(row.stain01, name).toBeLessThanOrEqual(0.8);
      expect(row.stainM[1], name).toBeGreaterThanOrEqual(4 * row.stainM[0]);
      expect(row.stainM[0] * 2, name).toBeLessThanOrEqual(row.blockM);
    }
    const row = look.surfaces.coursesByName['log-run-wall-stone'];
    const { courseM, blockM, wearM } = row;
    const toX: [number, number, number] = [1, 0, 0];
    const toZ: [number, number, number] = [0, 0, 1];
    const mid = 0.5 * blockM;
    // Whole at a bed's middle, half way at half the wear, gone at the wear's reach and on the face.
    expect(courseWearAt([1.55, 3 * courseM, mid], toX, row, 0)).toBe(1);
    expect(courseWearAt([1.55, 3 * courseM + 0.5 * wearM, mid], toX, row, 0)).toBeCloseTo(0.5, 12);
    expect(courseWearAt([1.55, 3 * courseM + wearM, mid], toX, row, 0)).toBe(0);
    expect(courseWearAt([1.55, 3.5 * courseM, mid], toX, row, 0)).toBe(0);
    // Wider than the joint's own dark: where the joint has gone, the wear still stands.
    expect(courseJointAt([1.55, 3 * courseM + row.jointM, mid], toX, row, 0)).toBe(0);
    expect(courseWearAt([1.55, 3 * courseM + row.jointM, mid], toX, row, 0)).toBeGreaterThan(0.5);
    // At the upright joints a face shows, slid with the course, and at none it does not show.
    expect(courseWearAt([1.55, 3.5 * courseM, 4 * blockM], toX, row, 0)).toBe(1);
    expect(courseWearAt([4 * blockM, 3.5 * courseM, mid], toZ, row, 0)).toBe(1);
    expect(courseWearAt([4 * blockM, 3.5 * courseM, mid], toX, row, 0)).toBe(0);
    expect(courseWearAt([1.55, 3.5 * courseM, 4 * blockM], toX, row, 0.5)).toBe(0);
    expect(courseWearAt([1.55, 3.5 * courseM, 3.5 * blockM], toX, row, 0.5)).toBe(1);
    // A face that looks up or down has no worn edge.
    for (const up of [[0, 1, 0], [0, -1, 0]] as [number, number, number][]) expect(courseWearAt([1.55, 3 * courseM, mid], up, row, 0)).toBe(0);
    // The shader: the row's numbers, and nothing on a surface with no row.
    for (const name of names) {
      const u = compile(surfaceMaterial(name, look, facts, 'attribute')).uniforms;
      const wear = u.uSfWear.value as THREE.Vector4;
      const stain = u.uSfStain.value as THREE.Vector2;
      const own = coursesOf(look, name);
      if (own) expect([wear.x, wear.y, wear.z, wear.w, stain.x, stain.y], name).toEqual([own.wearM, own.wearDeepM, own.wearDark01, own.stain01, ...own.stainM]);
      else expect([wear.y, wear.z, wear.w], name).toEqual([0, 0, 0]);
    }
    const source = readFileSync(resolve(root, 'src/world/surfaces.ts'), 'utf8');
    const once = (line: string) => expect(source.split(line), line).toHaveLength(2);
    once('  float sfWorn = 0.0;\n  float sfStained = 0.0;\n  if (uSfCourse.x > 0.0) {\n');
    once('    float sfToJoint = min(sfBed, min(mix(uSfCourse.y, sfUp.x, sfTurned.x), mix(uSfCourse.y, sfUp.y, sfTurned.y)));\n');
    once('    sfWorn = (1.0 - smoothstep(0.0, uSfWear.x, sfToJoint)) * sfUpright * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfWear.x));\n');
    // Restated Dec 7, 2026 (the deputy's note n3050): the stain has its own lines after the courses', so that a shape of
    // laid stones, which gets no drawn course, keeps its stains; it is laid on upright faces by the same line as before.
    once('  if (uSfWear.w > 0.0) {\n    sfStained = uSfWear.w * smoothstep(0.42, 0.58, sfFbm(vec3(sfC.x / uSfStain.x, sfC.y / uSfStain.y, sfC.z / uSfStain.x) + 11.0)) * (1.0 - smoothstep(0.5, 0.8, abs(sfN.y))) * (1.0 - smoothstep(0.5, 2.0, sfWide / uSfStain.x));\n  }\n');
    once('  sfAlbedo *= (1.0 - uSfWear.z * sfWorn) * (1.0 - sfStained);\n');
    once('  sfHm -= uSfWear.y * sfWorn * sfWorn;\n');
    // Under the lichen and the moss, which lie over a stain; and the edge's fall is laid before the normal is bent.
    expect(source.indexOf('  sfAlbedo *= (1.0 - uSfWear.z * sfWorn) * (1.0 - sfStained);\n')).toBeLessThan(source.indexOf('  float sfLichen = '));
    expect(source.indexOf('  sfAlbedo *= (1.0 - uSfWear.z * sfWorn) * (1.0 - sfStained);\n')).toBeGreaterThan(source.indexOf('  sfAlbedo = mix(sfAlbedo, uSfDark * 0.5, sfSeam);\n'));
    expect(source.indexOf('  sfHm -= uSfWear.y * sfWorn * sfWorn;\n')).toBeLessThan(source.indexOf('  normal = sfBump('));
    // The look file's reader refuses a wear narrower than the joint or wider than half the course, an edge that rises or is deeper than wide, a share out of 0 to 1 and a stain of no size.
    const broken = (change: (r: CourseRow) => void) => {
      const o = read(config.look.file);
      change(o.surfaces.coursesByName['log-run-wall-stone']);
      return () => readLook(o, config.look.lightGroups, areaIds);
    };
    expect(broken((r) => { r.wearM = r.jointM / 2; })).toThrow(/wearM/);
    expect(broken((r) => { r.wearM = r.courseM; })).toThrow(/wearM/);
    expect(broken((r) => { r.wearDeepM = -0.01; })).toThrow(/wearDeepM/);
    expect(broken((r) => { r.wearDeepM = 2 * r.wearM; })).toThrow(/wearDeepM/);
    expect(broken((r) => { r.wearDark01 = 1.2; })).toThrow(/wearDark01/);
    expect(broken((r) => { r.stain01 = -0.1; })).toThrow(/stain01/);
    expect(broken((r) => { r.stainM = [0, 1]; })).toThrow(/stainM/);
    expect(broken(() => {})).not.toThrow();
  });
});

describe('the daylight a room throws back, by the room', () => {
  // The lead's note n3010 of Dec 5, 2026, point 4: a key for one room's soft light (the log run's walls), a key of
  // its own whose default leaves every other place unmoved.
  type Area = { id: string | number; unit?: string; fog_end_m?: number; bounds: { min: number[]; max: number[] } };
  const layout = read(config.world.layout.path) as { areas: Area[] };
  const file = read(config.look.file).inside.bounceTimesByArea as Record<string, { times: number; timesNote: string; easeM: number; easeMNote: string } | string>;
  const rows = Object.keys(file).filter((k) => k !== 'note');
  const rooms = roomSoftOf(layout, look.inside.bounceTimesByArea);
  const logRun = layout.areas.find((a) => a.unit === 'logrun')!;
  const mid = (a: Area): [number, number, number] => [(a.bounds.min[0] + a.bounds.max[0]) / 2, (a.bounds.min[1] + a.bounds.max[1]) / 2, (a.bounds.min[2] + a.bounds.max[2]) / 2];
  const compile = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };

  it('is a table of the look file: every row a room of the inside with the box of its bounds, a number with its note and a short length with its note; the log run has a row, and its walls are lifted', () => {
    expect(typeof file.note).toBe('string');
    expect(Object.keys(look.inside.bounceTimesByArea)).toEqual(rows);
    for (const [i, id] of rows.entries()) {
      const row = file[id] as { times: number; timesNote: string; easeM: number; easeMNote: string };
      const area = layout.areas.find((a) => String(a.id) === id)!;
      expect(area, id).toBeDefined();
      expect(area.fog_end_m, id).toBeUndefined();
      expect(row.times).toBeGreaterThanOrEqual(0);
      expect(row.timesNote).toContain('The build\'s starting number');
      expect(row.timesNote).toMatch(/LOG \d+:\d\d [AP]M MT/);
      expect(row.easeMNote).toContain('The build\'s starting number');
      // The ease is a sill's length: over 0, and shorter than the room's narrowest side, so that the next room is not lit by it.
      expect(row.easeM).toBeGreaterThan(0);
      expect(row.easeM).toBeLessThan(Math.min(...area.bounds.max.map((n, k) => n - area.bounds.min[k])) / 4);
      expect(rooms[i]).toEqual({ id, at: mid(area), half: area.bounds.max.map((n, k) => (n - area.bounds.min[k]) / 2), times: row.times, easeM: row.easeM });
    }
    // The log run: beside S06 its walls read 20.7 and 25.9 of 255 against 55.2 and 46.7 with the common share
    // (MEASURED Dec 5, 2026): its row lifts them, and by no more than the darker wall lacks (55.2 / 20.7, rounded up).
    const own = look.inside.bounceTimesByArea[String(logRun.id)];
    expect(own).toBeDefined();
    expect(own.times).toBeGreaterThan(1.5);
    expect(own.times).toBeLessThanOrEqual(3);
    // An id the layout lacks, an area of the outside, a number under 0 and a length that is none fail loudly.
    const outside = layout.areas.find((a) => typeof a.fog_end_m === 'number')!;
    expect(() => roomSoftOf(layout, { 'an area the layout lacks': { times: 2, easeM: 0.3 } })).toThrow(/names the area "an area the layout lacks"/);
    expect(() => roomSoftOf(layout, { [String(outside.id)]: { times: 2, easeM: 0.3 } })).toThrow(/is of the outside/);
    expect(() => roomSoftOf(layout, { [String(logRun.id)]: { times: -0.1, easeM: 0.3 } })).toThrow(/0 times its daylight or more/);
    expect(() => roomSoftOf(layout, { [String(logRun.id)]: { times: 2, easeM: 0 } })).toThrow(/a length above 0/);
    const raw = read(config.look.file);
    const changed = (row: { times: number; easeM: number }, id = String(logRun.id)) => ({ ...raw, inside: { ...raw.inside, bounceTimesByArea: { note: 'a copy of the test', [id]: { ...row, timesNote: 'a copy of the test', easeMNote: 'a copy of the test' } } } });
    expect(() => readLook(changed({ times: 2, easeM: 0.3 }, 'an area the layout lacks'), config.look.lightGroups, areaIds)).toThrow(/inside\.bounceTimesByArea.*names the area/);
    expect(() => readLook(changed({ times: -1, easeM: 0.3 }), config.look.lightGroups, areaIds)).toThrow(/a number under 0/);
    expect(() => readLook(changed({ times: 2, easeM: 0 }), config.look.lightGroups, areaIds)).toThrow(/an `easeM` of 0 or less/);
    expect(readLook(changed({ times: 2, easeM: 0.3 }), config.look.lightGroups, areaIds).inside.bounceTimesByArea).toEqual({ [String(logRun.id)]: { times: 2, easeM: 0.3 } });
    // No row: no place.
    expect(roomSoftOf(layout, {})).toEqual([]);
    expect(readLook({ ...raw, inside: { ...raw.inside, bounceTimesByArea: { note: 'a copy of the test' } } }, config.look.lightGroups, areaIds).inside.bounceTimesByArea).toEqual({});
  });

  it('gives what stands in the room its number, eases back to 1 over the row\'s length beyond the bounds, and leaves every other room at 1', () => {
    const room = rooms.find((r) => r.id === String(logRun.id))!;
    const out = (m: number): [number, number, number] => [room.at[0], room.at[1], room.at[2] + room.half[2] + m];
    expect(roomSoftAt([room], room.at)).toBe(room.times);
    expect(roomSoftAt([room], [room.at[0] - room.half[0], room.at[1] + room.half[1], room.at[2] - room.half[2]])).toBe(room.times);
    expect(roomSoftAt([room], out(0))).toBe(room.times);
    expect(roomSoftAt([room], out(room.easeM / 2))).toBeCloseTo((1 + room.times) / 2, 9);
    expect(roomSoftAt([room], out(room.easeM))).toBe(1);
    expect(roomSoftAt([room], out(room.easeM * 7))).toBe(1);
    let before = room.times;
    for (let m = 0.01; m <= room.easeM; m += 0.01) {
      const now = roomSoftAt([room], out(m));
      expect(Math.sign(now - before)).not.toBe(Math.sign(room.times - 1));
      before = now;
    }
    // Every other area of the world: its middle, and each corner of its bounds drawn in by twice the longest ease,
    // stand at 1 where they lie outside every row's own box and ease.
    const reach = Math.max(...rooms.map((r) => r.easeM));
    let others = 0;
    for (const area of layout.areas) {
      if (rows.includes(String(area.id))) continue;
      const m = mid(area);
      const points: [number, number, number][] = [m];
      for (const sx of [0, 1]) for (const sy of [0, 1]) for (const sz of [0, 1]) {
        const corner = [sx, sy, sz].map((side, k) => (side ? area.bounds.max[k] : area.bounds.min[k]));
        points.push(corner.map((n, k) => n + Math.sign(m[k] - n) * 2 * reach) as [number, number, number]);
      }
      for (const p of points) {
        const inARow = rooms.some((r) => [0, 1, 2].every((k) => Math.abs(p[k] - r.at[k]) <= r.half[k] + r.easeM));
        if (inARow) continue;
        expect(roomSoftAt(rooms, p), `area ${area.id}`).toBe(1);
        others += 1;
      }
    }
    expect(others).toBeGreaterThan(layout.areas.length);
    // The middle of every other area stands outside every row's box: no row reaches into the heart of another room.
    for (const area of layout.areas) if (!rows.includes(String(area.id))) expect(roomSoftAt(rooms, mid(area)), `area ${area.id}`).toBe(1);
    expect(roomSoftAt([], room.at)).toBe(1);
    expect(roomSoftAt([room, room], room.at)).toBeCloseTo(room.times * room.times, 9);
  });

  it('lays the number onto the soft light a surface takes, and onto no light that falls straight on it and nothing the surroundings mirror; a look with no row draws as before, letter for letter', () => {
    const plain = surfaceMaterial(names[0], look, facts, 'attribute');
    const placed = surfaceMaterial(names[0], look, { ...facts, rooms }, 'attribute');
    const [a, b] = [compile(plain), compile(placed)];
    expect(a.fragmentShader).not.toContain('LOOK_ROOMS');
    expect(a.fragmentShader).not.toContain('sfRoom');
    expect(Object.keys(a.uniforms).filter((k) => k.startsWith('uSfRoom'))).toEqual([]);
    expect(plain.customProgramCacheKey()).not.toContain('rooms');
    expect(placed.customProgramCacheKey()).toBe(`${plain.customProgramCacheKey()}-rooms${rooms.length}`);
    expect(plain.customProgramCacheKey()).not.toBe(placed.customProgramCacheKey());
    expect(surfaceMaterial(names[0], look, { ...facts, rooms: [] }, 'attribute').customProgramCacheKey()).toBe(plain.customProgramCacheKey());
    expect(compile(surfaceMaterial(names[0], look, { ...facts, rooms: [] }, 'attribute')).fragmentShader).toBe(a.fragmentShader);
    const f = b.fragmentShader;
    expect(f).toContain(`#define LOOK_ROOMS ${rooms.length}\n`);
    expect(f.split(roomLines).length).toBe(2);
    expect(roomLines.match(/sfRoom \*= mix\(uSfRoomTimes\[i\]\.x, 1\.0, smoothstep\(0\.0, uSfRoomTimes\[i\]\.y, sfOff\)\);/g)).toHaveLength(1);
    expect(roomLines.match(/float sfOff = length\(max\(abs\(vLookWorld - uSfRoomAt\[i\]\) - uSfRoomHalf\[i\], 0\.0\)\);/g)).toHaveLength(1);
    expect(roomLines.split('    irradiance *= sfRoom;').length).toBe(2);
    // Nothing else is multiplied by it: not what the surroundings mirror, not the light from all round of a sheet, no light that falls straight.
    expect(roomLines.match(/\*= sfRoom/g)).toHaveLength(1);
    expect(f).not.toMatch(/(directLight|reflectedLight|iblIrradiance|[^r]radiance)[^;\n]*sfRoom/);
    expect(f.indexOf('#include <lights_fragment_maps>')).toBeLessThan(f.indexOf('float sfRoom = 1.0;'));
    expect(f.indexOf('irradiance *= sfRoom;')).toBeLessThan(f.indexOf('#include <lights_fragment_end>'));
    // With the lines out, the text is the plain one's.
    expect(f.replace(roomLines, '').replace(/#define LOOK_ROOMS \d+\nuniform vec3 uSfRoomAt\[LOOK_ROOMS\];\nuniform vec3 uSfRoomHalf\[LOOK_ROOMS\];\nuniform vec2 uSfRoomTimes\[LOOK_ROOMS\];\n/, '')).toBe(a.fragmentShader);
    // The numbers the lines read are the rows' own.
    expect((b.uniforms.uSfRoomTimes.value as THREE.Vector2[]).map((v) => [v.x, v.y])).toEqual(rooms.map((r) => [r.times, r.easeM]));
    expect((b.uniforms.uSfRoomAt.value as THREE.Vector3[]).map((v) => v.toArray())).toEqual(rooms.map((r) => r.at));
    expect((b.uniforms.uSfRoomHalf.value as THREE.Vector3[]).map((v) => v.toArray())).toEqual(rooms.map((r) => r.half));
  });
});

describe('what a wet surface mirrors of the sun', () => {
  // The lead's note n3010 of Dec 5, 2026, point 4: a key for a wet surface's mirrored sun, a key of its own whose
  // default leaves every other place unmoved.
  const raw = read(config.look.file);
  const withShare = (share: unknown) => readLook({ ...raw, surfaces: { ...raw.surfaces, wetSunMirror01: share } }, config.look.lightGroups, areaIds);
  const compile = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };
  const chunk = THREE.ShaderChunk.lights_fragment_begin;

  it('is a share of the look file, 0 to 1, with its note', () => {
    expect(look.surfaces.wetSunMirror01).toBe(raw.surfaces.wetSunMirror01);
    expect(look.surfaces.wetSunMirror01).toBeGreaterThanOrEqual(0);
    expect(look.surfaces.wetSunMirror01).toBeLessThanOrEqual(1);
    expect(raw.surfaces.wetSunMirror01Note).toContain('The build\'s starting number');
    expect(() => withShare(1.2)).toThrow(/`wetSunMirror01` of the look file is 1\.2: a share is 0 to 1/);
    expect(() => withShare(-0.1)).toThrow(/a share is 0 to 1/);
    expect(withShare(0.3).surfaces.wetSunMirror01).toBe(0.3);
  });

  it('at 1 lays no line: the chunk that adds the lights up is three.js\'s own, untouched, and the program is the one of a look without the key', () => {
    const whole = surfaceMaterial(names[0], withShare(1), facts, 'attribute');
    const f = compile(whole).fragmentShader;
    expect(f).toContain('#include <lights_fragment_begin>');
    expect(f).not.toContain('sfMirroredBeforeSun');
    expect(f).not.toContain('uSfWetSun,');
    expect(whole.customProgramCacheKey()).not.toContain('wetsun');
    // The wet gloss is the one number it was: declared once at 0, set once where the surface is drawn, and the roughness takes it.
    expect(f.split('float sfWetGloss = 0.0;').length).toBe(2);
    expect(f.split('sfWetGloss = sfWet * (1.0 - sfMoss) * uSfWetOwn;').length).toBe(2);
    expect(f.split('sfRough = mix(sfRough, uSfWet.z, sfWet * (1.0 - sfMoss) * uSfWetOwn);\n  sfWetGloss = sfWet * (1.0 - sfMoss) * uSfWetOwn;').length).toBe(2);
    expect(f.indexOf('float sfWetGloss = 0.0;')).toBeLessThan(f.indexOf('if (uSfOn > 0.5'));
  });

  it('under 1 takes the sun\'s own mirrored part at the share where the surface is wet and glossy, and moves no other light', () => {
    const less = surfaceMaterial(names[0], withShare(0.3), facts, 'attribute');
    const whole = surfaceMaterial(names[0], withShare(1), facts, 'attribute');
    const [a, b] = [compile(whole), compile(less)];
    expect(less.customProgramCacheKey()).toBe(`${whole.customProgramCacheKey()}-wetsun`);
    expect((b.uniforms.uSfWetSun as { value: number }).value).toBe(0.3);
    const f = b.fragmentShader;
    expect(f).not.toContain('#include <lights_fragment_begin>');
    // The laid chunk is three.js's own with two lines more: one before the lights of one direction, one after them.
    const laid = sunMirrorChunk();
    expect(f.split(laid).length).toBe(2);
    expect(f.replace(laid, '#include <lights_fragment_begin>')).toBe(a.fragmentShader);
    const before = 'vec3 sfMirroredBeforeSun = reflectedLight.directSpecular;\n';
    const after = 'reflectedLight.directSpecular = sfMirroredBeforeSun + (reflectedLight.directSpecular - sfMirroredBeforeSun) * mix(1.0, uSfWetSun, sfWetGloss);\n';
    expect(laid.replace(before, '').replace(after, '')).toBe(chunk);
    expect(laid.indexOf(before) + before.length).toBe(laid.indexOf(SUN_MIRROR_FROM));
    expect(laid.indexOf(after) + after.length).toBe(laid.indexOf(SUN_MIRROR_TO));
    // Between the two lines stand the lights of one direction and no others; the lights of a point and of a cone come before.
    const between = laid.slice(laid.indexOf(SUN_MIRROR_FROM), laid.indexOf(after));
    expect(between).toContain('getDirectionalLightInfo');
    expect(between.match(/RE_Direct\(/g)).toHaveLength(1);
    expect(between).not.toMatch(/getPointLightInfo|getSpotLightInfo|RE_IndirectDiffuse|RE_Direct_RectArea/);
    const ahead = laid.slice(0, laid.indexOf(before));
    expect(ahead).toContain('getPointLightInfo');
    expect(ahead).toContain('getSpotLightInfo');
    // A chunk without the two lines, or with them the other way round, is a loud failure.
    expect(() => sunMirrorChunk('no such lines')).toThrow(/cannot be laid/);
    expect(() => sunMirrorChunk(`${SUN_MIRROR_TO}\n${SUN_MIRROR_FROM}`)).toThrow(/cannot be laid/);
    expect(() => sunMirrorChunk(`${SUN_MIRROR_FROM}\n${SUN_MIRROR_FROM}\n${SUN_MIRROR_TO}`)).toThrow(/cannot be laid/);
  });

  it('is whole on a dry surface and the share on one wet and glossy all through, and 1 leaves every surface whole', () => {
    expect(wetSunMirror(0, 0.3)).toBe(1);
    expect(wetSunMirror(1, 0.3)).toBeCloseTo(0.3, 12);
    expect(wetSunMirror(0.5, 0.3)).toBeCloseTo(0.65, 12);
    expect(wetSunMirror(1, 0)).toBe(0);
    for (const wet of [0, 0.25, 0.5, 1]) expect(wetSunMirror(wet, 1)).toBe(1);
    // The shader's line is the same mix: 1 + (share - 1) x wet.
    for (const [wet, share] of [[0.2, 0.7], [0.9, 0.1]]) expect(wetSunMirror(wet, share)).toBeCloseTo(1 * (1 - wet) + share * wet, 12);
  });
});

describe('the sun\'s light come round to a thing from the side, by the place', () => {
  // The lead's note n3010 of Dec 5, 2026, point 5: a warm side light at the crossing's fallen head, "a row or a
  // light by place, the rest of the crossing unmoved".
  type Solid = { name: string; centre: number[]; size: number[]; turn_y_deg?: number };
  type Area = { id: string | number; unit?: string; solids?: Solid[]; bounds: { min: number[]; max: number[] } };
  type Row = { surface: string; surfaceNote: string; toLight: [number, number, number]; toLightNote: string; colour: [number, number, number]; colourNote: string; strength: number; strengthNote: string; shade01: number; shade01Note: string; easeM: number; easeMNote: string };
  const layout = read(config.world.layout.path) as { areas: Area[]; sun: Record<string, { direction_to_sun: number[] }> };
  const raw = read(config.look.file);
  const file = raw.surround.sideLightByPlace as Record<string, Row | string>;
  const rows = Object.keys(file).filter((k) => k !== 'note');
  const places = sidePlacesOf(layout, look.surround.sideLightByPlace);
  const crossing = layout.areas.find((a) => a.unit === 'crossing')!;
  const boxed = (a: Area) => (a.solids ?? []).filter((s) => Array.isArray(s.centre) && Array.isArray(s.size));
  const compile = (m: THREE.MeshStandardMaterial) => {
    const shader = { uniforms: {} as Record<string, { value: unknown }>, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader as never, null as never);
    return shader;
  };
  const withTable = (table: Record<string, unknown>) => readLook({ ...raw, surround: { ...raw.surround, sideLightByPlace: { note: 'a copy of the test', ...table } } }, config.look.lightGroups, areaIds);
  const good = { surface: names[0], surfaceNote: 'a copy of the test', toLight: [1, 1, 0], toLightNote: 'a copy of the test', colour: [1, 0.6, 0.3], colourNote: 'a copy of the test', strength: 3, strengthNote: 'a copy of the test', shade01: 0.5, shade01Note: 'a copy of the test', easeM: 0.4, easeMNote: 'a copy of the test' };

  it('is a table of the look file: every row a solid of the layout with its box, a way to the light, a colour, a strength, a share of shade and a short ease, each with its note; the crossing\'s fallen head has a row', () => {
    expect(typeof file.note).toBe('string');
    expect(Object.keys(look.surround.sideLightByPlace)).toEqual(rows);
    const boxes = softPlacesOf(layout, Object.fromEntries(rows.map((name) => [name, 1])));
    for (const [i, name] of rows.entries()) {
      const row = file[name] as Row;
      const place = places[i];
      for (const note of [row.surfaceNote, row.toLightNote, row.colourNote, row.strengthNote, row.shade01Note, row.easeMNote]) {
        expect(note, name).toContain('The build\'s starting number');
        expect(note, name).toMatch(/LOG \d+:\d\d [AP]M MT/);
      }
      expect(names, name).toContain(row.surface);
      expect(place.surface).toBe(row.surface);
      expect(look.surround.sideLightByPlace[name]).toEqual({ surface: row.surface, toLight: row.toLight, colour: row.colour, strength: row.strength, shade01: row.shade01, easeM: row.easeM });
      expect(place.name).toBe(name);
      expect(place.at).toEqual(boxes[i].at);
      expect(place.half).toEqual(boxes[i].half);
      expect(place.reachM).toBe(row.easeM);
      expect(place.shade01).toBe(row.shade01);
      expect(Math.hypot(...place.toLight)).toBeCloseTo(1, 12);
      const length = Math.hypot(...row.toLight);
      place.toLight.forEach((n, k) => expect(n).toBeCloseTo(row.toLight[k] / length, 12));
      place.light.forEach((n, k) => expect(n).toBeCloseTo(row.colour[k] * row.strength, 12));
      // Short: the light and the shade end before the box's own largest half size beyond it.
      expect(row.easeM).toBeGreaterThan(0);
      expect(row.easeM).toBeLessThan(Math.max(...place.half));
      expect(row.shade01).toBeGreaterThanOrEqual(0);
      expect(row.shade01).toBeLessThanOrEqual(1);
    }
    // The crossing's fallen head: one row of the crossing's own things; its light is warm (red over green over blue), comes
    // from above, and is not the layout's sun over again: it stands well to the side of it.
    const inCrossing = rows.filter((name) => boxed(crossing).some((s) => s.name === name));
    expect(inCrossing).toHaveLength(1);
    const head = places.find((p) => p.name === inCrossing[0])!;
    const row = look.surround.sideLightByPlace[head.name];
    expect(row.colour[0]).toBeGreaterThan(row.colour[1]);
    expect(row.colour[1]).toBeGreaterThan(row.colour[2]);
    expect(row.strength).toBeGreaterThan(0);
    expect(row.strength).toBeLessThanOrEqual(look.lightGroups[config.look.lightGroups[0]].strength);
    expect(row.shade01).toBeLessThan(1);
    expect(head.toLight[1]).toBeGreaterThan(0);
    const toSun = Object.values(layout.sun)[0].direction_to_sun;
    const sunLength = Math.hypot(...toSun);
    expect(head.toLight.reduce((sum, n, k) => sum + (n * toSun[k]) / sunLength, 0)).toBeLessThan(Math.cos((45 * Math.PI) / 180));
    // No row of the soft light's own table holds the same place: the shade there is this row's.
    for (const name of rows) expect(Object.keys(look.surround.softLightByPlace)).not.toContain(name);
    // What is wrong fails loudly: a name the layout lacks, a way of no length, a strength or a colour under 0, a share outside 0 to 1, no ease.
    const at = head.name;
    const plain = { surface: names[0], toLight: [1, 1, 0] as [number, number, number], colour: [1, 0.6, 0.3] as [number, number, number], strength: 3, shade01: 0.5, easeM: 0.4 };
    expect(() => sidePlacesOf(layout, { 'a thing the layout lacks': plain })).toThrow(/`surround\.sideLightByPlace` of the look file names "a thing the layout lacks"/);
    expect(() => sidePlacesOf(layout, { [at]: { ...plain, toLight: [0, 0, 0] } })).toThrow(/a way has a length/);
    expect(() => sidePlacesOf(layout, { [at]: { ...plain, strength: -1 } })).toThrow(/a strength of 0 or more/);
    expect(() => sidePlacesOf(layout, { [at]: { ...plain, colour: [1, -0.1, 0] } })).toThrow(/no part of a colour is under 0/);
    expect(() => sidePlacesOf(layout, { [at]: { ...plain, shade01: 1.1 } })).toThrow(/a share is 0 to 1/);
    expect(() => sidePlacesOf(layout, { [at]: { ...plain, shade01: -0.1 } })).toThrow(/a share is 0 to 1/);
    expect(() => sidePlacesOf(layout, { [at]: { ...plain, easeM: 0 } })).toThrow(/a length above 0/);
    expect(sidePlacesOf(layout, { [at]: plain })[0].light).toEqual([3, 1.7999999999999998, 0.8999999999999999]);
    // The look file is read whole: a row without one of its numbers is refused, a full one is taken as it stands.
    expect(withTable({ [at]: good }).surround.sideLightByPlace).toEqual({ [at]: plain });
    expect(() => withTable({ [at]: { ...good, surface: 'a surface the look file lacks' } })).toThrow(/lays the light at .* on "a surface the look file lacks", and the look file has no surface of that name/);
    for (const key of ['surface', 'toLight', 'colour', 'strength', 'shade01', 'easeM']) expect(() => withTable({ [at]: { ...good, [key]: undefined } }), key).toThrow();
    // No row: no place.
    expect(sidePlacesOf(layout, {})).toEqual([]);
    expect(withTable({}).surround.sideLightByPlace).toEqual({});
  });

  it('is whole in the box, eases out to none over the row\'s length beyond it, and reaches nothing else of the crossing and no other place of the world', () => {
    expect(places.length).toBeGreaterThan(0);
    for (const place of places) {
      const out = (m: number): [number, number, number] => [place.at[0] + place.half[0] + m, place.at[1], place.at[2]];
      expect(sideShareAt(place, place.at)).toBe(1);
      expect(sideShareAt(place, [place.at[0] - place.half[0], place.at[1] + place.half[1], place.at[2] - place.half[2]])).toBe(1);
      expect(sideShareAt(place, out(0))).toBe(1);
      expect(sideShareAt(place, out(place.reachM / 2))).toBeCloseTo(0.5, 9);
      expect(sideShareAt(place, out(place.reachM))).toBe(0);
      expect(sideShareAt(place, out(place.reachM * 9))).toBe(0);
      let before = 1;
      for (let m = 0.01; m <= place.reachM; m += 0.01) {
        const now = sideShareAt(place, out(m));
        expect(now).toBeLessThanOrEqual(before);
        before = now;
      }
      // Off a corner the way is the straight one to the box, not the longest of three.
      const d = place.reachM / 2;
      expect(sideShareAt(place, [place.at[0] + place.half[0] + d, place.at[1] + place.half[1] + d, place.at[2] + place.half[2] + d])).toBeLessThan(sideShareAt(place, out(d)));
    }
    // The middle of every area of the world, and of every other thing of the layout whose own middle lies beyond the
    // row's box and ease, takes none of it.
    let others = 0;
    for (const area of layout.areas) {
      const mid = area.bounds.min.map((n, k) => (n + area.bounds.max[k]) / 2) as [number, number, number];
      for (const place of places) {
        if ([0, 1, 2].every((k) => Math.abs(mid[k] - place.at[k]) <= place.half[k] + place.reachM)) continue;
        expect(sideShareAt(place, mid), `area ${area.id}`).toBe(0);
      }
      for (const solid of boxed(area)) {
        if (rows.includes(solid.name)) continue;
        const c = solid.centre as [number, number, number];
        for (const place of places) {
          if ([0, 1, 2].every((k) => Math.abs(c[k] - place.at[k]) <= place.half[k] + place.reachM)) continue;
          expect(sideShareAt(place, c), solid.name).toBe(0);
          others += 1;
        }
      }
    }
    expect(others).toBeGreaterThan(boxed(crossing).length - 1);
    // In the crossing itself no other thing's middle lies in a row's box or its ease.
    for (const solid of boxed(crossing)) {
      if (rows.includes(solid.name)) continue;
      for (const place of places) expect(sideShareAt(place, solid.centre as [number, number, number]), solid.name).toBe(0);
    }
  });

  it('lays one more light of the sun\'s kind and the row\'s shade on a surface in the place; a look with no row draws as before, letter for letter', () => {
    // The surface the first row names, and the rows that name it.
    const worn = places[0].surface;
    const mine = places.filter((p) => p.surface === worn);
    const plain = surfaceMaterial(worn, look, facts, 'attribute');
    const sideOn = { value: 1 };
    const placed = surfaceMaterial(worn, look, { ...facts, side: places, sideOn }, 'attribute');
    const [a, b] = [compile(plain), compile(placed)];
    // Every other surface is handed the same places and takes none: its text and its program are the plain ones.
    let others = 0;
    for (const name of names) {
      if (places.some((p) => p.surface === name)) continue;
      const other = surfaceMaterial(name, look, { ...facts, side: places, sideOn }, 'attribute');
      const bare = surfaceMaterial(name, look, facts, 'attribute');
      expect(other.customProgramCacheKey(), name).toBe(bare.customProgramCacheKey());
      const shader = compile(other);
      expect(shader.fragmentShader, name).toBe(compile(bare).fragmentShader);
      expect(Object.keys(shader.uniforms).filter((k) => k.startsWith('uSfSide')), name).toEqual([]);
      others += 1;
    }
    expect(others).toBe(names.length - new Set(places.map((p) => p.surface)).size);
    expect(others).toBeGreaterThan(0);
    expect(a.fragmentShader).not.toContain('LOOK_SIDE_PLACES');
    expect(a.fragmentShader).not.toContain('sfSide');
    expect(Object.keys(a.uniforms).filter((k) => k.startsWith('uSfSide'))).toEqual([]);
    expect(plain.customProgramCacheKey()).not.toContain('side');
    expect(placed.customProgramCacheKey()).toBe(`${plain.customProgramCacheKey()}-side${mine.length}`);
    const none = surfaceMaterial(worn, look, { ...facts, side: [], sideOn }, 'attribute');
    expect(none.customProgramCacheKey()).toBe(plain.customProgramCacheKey());
    expect(compile(none).fragmentShader).toBe(a.fragmentShader);
    expect(Object.keys(compile(none).uniforms).filter((k) => k.startsWith('uSfSide'))).toEqual([]);
    const f = b.fragmentShader;
    expect(f).toContain(`#define LOOK_SIDE_PLACES ${mine.length}\n`);
    expect(f.split(sideLines).length).toBe(2);
    // With the lines out, the text is the plain one's.
    const pars = /#define LOOK_SIDE_PLACES \d+\nuniform vec3 uSfSideAt\[LOOK_SIDE_PLACES\];\nuniform vec4 uSfSideHalf\[LOOK_SIDE_PLACES\];\nuniform vec3 uSfSideTo\[LOOK_SIDE_PLACES\];\nuniform vec3 uSfSideLight\[LOOK_SIDE_PLACES\];\nuniform float uSfSideShade\[LOOK_SIDE_PLACES\];\nuniform float uSfSideOn;\n/;
    expect(f.replace(sideLines, '').replace(pars, '')).toBe(a.fragmentShader);
    // The place: the way to the box, eased over the row's length.
    expect(sideLines.split('float sfOff = length(max(abs(vLookWorld - uSfSideAt[i]) - uSfSideHalf[i].xyz, 0.0));').length).toBe(2);
    expect(sideLines.split('float sfHere = 1.0 - smoothstep(0.0, uSfSideHalf[i].w, sfOff);').length).toBe(2);
    // The light: handed to the surface once, as three.js hands it a light that falls straight, from the row's way turned
    // into the eye's frame, in the row's light times the place's share times the sun's group; no light where that is 0.
    expect(sideLines.match(/RE_Direct\(/g)).toHaveLength(1);
    expect(sideLines).toContain('RE_Direct( sfSide, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );');
    expect(sideLines).toContain('sfSide.direction = normalize((viewMatrix * vec4(uSfSideTo[i], 0.0)).xyz);');
    expect(sideLines).toContain('sfSide.color = uSfSideLight[i] * sfIn;');
    expect(sideLines).toContain('float sfIn = sfHere * uSfSideOn;');
    expect(sideLines.indexOf('if (sfIn > 0.0) {')).toBeLessThan(sideLines.indexOf('RE_Direct('));
    expect(sideLines.indexOf('if (sfIn > 0.0) {')).toBeGreaterThan(sideLines.indexOf('float sfIn = sfHere * uSfSideOn;'));
    // The shade: the soft light from all round, mirrored and not, to the row's share in the place and whole beyond it;
    // it does not wait for the sun's group.
    expect(sideLines.split('float sfShade = mix(1.0, uSfSideShade[i], sfHere);').length).toBe(2);
    expect(sideLines.match(/\*= sfShade;/g)).toHaveLength(3);
    for (const line of ['irradiance *= sfShade;', 'iblIrradiance *= sfShade;', 'radiance *= sfShade;']) expect(sideLines).toContain(`      ${line}`);
    expect(sideLines.indexOf('radiance *= sfShade;')).toBeLessThan(sideLines.indexOf('float sfIn'));
    expect(sideLines).not.toMatch(/sfShade[^;\n]*uSfSideOn/);
    // It stands where the lights that fall straight are added up and before three.js hands the soft light on.
    expect(f.indexOf('#include <lights_fragment_maps>')).toBeLessThan(f.indexOf('IncidentLight sfSide;'));
    expect(f.indexOf('IncidentLight sfSide;')).toBeLessThan(f.indexOf('#include <lights_fragment_end>'));
    // The numbers the lines read are the rows' own, and the sun's group reaches it through the one number handed in.
    expect((b.uniforms.uSfSideAt.value as THREE.Vector3[]).map((v) => v.toArray())).toEqual(mine.map((p) => p.at));
    expect((b.uniforms.uSfSideHalf.value as THREE.Vector4[]).map((v) => v.toArray())).toEqual(mine.map((p) => [...p.half, p.reachM]));
    expect((b.uniforms.uSfSideTo.value as THREE.Vector3[]).map((v) => v.toArray())).toEqual(mine.map((p) => p.toLight));
    expect((b.uniforms.uSfSideLight.value as THREE.Vector3[]).map((v) => v.toArray())).toEqual(mine.map((p) => p.light));
    expect(b.uniforms.uSfSideShade.value).toEqual(mine.map((p) => p.shade01));
    expect(b.uniforms.uSfSideOn).toBe(sideOn);
    expect((compile(surfaceMaterial(worn, look, { ...facts, side: places }, 'attribute')).uniforms.uSfSideOn as { value: number }).value).toBe(1);
  });

  it('is of the sun\'s group: the outside puts it out where another group is drawn alone, and hands every surface the places and that one number', () => {
    const groups = (OutsideLook.prototype as unknown as { setGroups: (alone: string | null) => void }).setGroups;
    const me = { facts: { look, groups: { sun: config.look.lightGroups[0], sky: config.look.lightGroups[1], lantern: config.look.lightGroups[3] } }, sideOn: { value: 7 } };
    const stop = new Error('far enough: the number is set before the first thing of the page is touched');
    const run = (alone: string | null) => {
      const self = new Proxy(me, { get: (t, k) => (k in t ? (t as Record<string | symbol, unknown>)[k] : k === 'sun' || k === 'skyLight' ? {} : (() => { throw stop; })()) });
      try { groups.call(self, alone); } catch (e) { if (e !== stop) throw e; }
      return me.sideOn.value;
    };
    expect(run(null)).toBe(1);
    expect(run(config.look.lightGroups[0])).toBe(1);
    expect(run(config.look.lightGroups[1])).toBe(0);
    expect(run(config.look.lightGroups[3])).toBe(0);
    // Each of the two places where the outside makes a surface hands it the places and the one number.
    const text = readFileSync(resolve(root, 'src/world/outside.ts'), 'utf8');
    const makes = text.match(/surfaceMaterial\([^\n]*/g) ?? [];
    expect(makes.length).toBeGreaterThan(0);
    for (const line of makes) expect(line).toContain('side: this.facts.side, sideOn: this.sideOn');
  });

  it('reaches the faces of the causeway\'s two far standing heads from before them and above, pale as the haze and under the crossing\'s gold, so that they read where the sun behind them leaves them in their own shade (the lead\'s note n3045: the worst fault beside S04; the hero builder\'s measure of 6:23 PM MT, Dec 5)', () => {
    const causeway = layout.areas.find((a) => a.unit === 'causeway')!;
    const inCauseway = rows.filter((name) => boxed(causeway).some((s) => s.name === name));
    // Both far heads and nothing else of the causeway: the near heads stand as S04 has them.
    expect(inCauseway).toHaveLength(2);
    const solids = inCauseway.map((name) => boxed(causeway).find((s) => s.name === name)!);
    const nearest = Math.max(...boxed(causeway).filter((s) => /head/i.test(s.name) && s.size[1] > 2).map((s) => s.centre[2]));
    for (const s of solids) expect(s.centre[2], s.name).toBeLessThan(nearest - 5);
    expect(solids[0].centre[0] * solids[1].centre[0]).toBeLessThan(0);
    const sun = layout.sun.on_arrival.direction_to_sun;
    const gold = places.find((pl) => boxed(crossing).some((s) => s.name === pl.name))!;
    for (const s of solids) {
      const row = look.surround.sideLightByPlace[s.name];
      const place = places.find((pl) => pl.name === s.name)!;
      expect(row.surface, s.name).toBe((file[inCauseway[0]] as Row).surface);
      // From before the face (toward the walker, against the sun's side of the sky) and from above; a little from
      // the causeway's middle, so each head is lit on its inner cheek.
      expect(place.toLight[2], s.name).toBeGreaterThan(0.5);
      expect(place.toLight[1], s.name).toBeGreaterThan(0.2);
      expect(place.toLight[0] * s.centre[0], s.name).toBeLessThan(0);
      expect(place.toLight[0] * sun[0] + place.toLight[1] * sun[1] + place.toLight[2] * sun[2], s.name).toBeLessThan(0);
      // The haze's pale light: nearly grey, a little warm, never the gold of the crossing's row; soft enough that
      // nothing burns: under half the gold's strength; the soft light from all round stays whole.
      expect(row.colour[0], s.name).toBeGreaterThanOrEqual(row.colour[1]);
      expect(row.colour[1], s.name).toBeGreaterThanOrEqual(row.colour[2]);
      expect(row.colour[2] / row.colour[0], s.name).toBeGreaterThan(0.7);
      expect(row.strength, s.name).toBeGreaterThan(1.5);
      expect(Math.max(...place.light), s.name).toBeLessThan(Math.max(...gold.light) / 2);
      expect(row.shade01, s.name).toBe(1);
      expect(row.easeM, s.name).toBeLessThanOrEqual(0.5);
    }
    // The two rows are one light mirrored over the causeway's middle.
    const [a, b] = solids.map((s) => look.surround.sideLightByPlace[s.name]);
    expect(a.toLight[0]).toBeCloseTo(-b.toLight[0], 12);
    expect([a.toLight[1], a.toLight[2], a.strength, ...a.colour]).toEqual([b.toLight[1], b.toLight[2], b.strength, ...b.colour]);
  });

  it('rakes the log run\'s two walls with the daylight of the hole in its roof, and gives their stone a row of its own that the maker\'s moss leads: darker than the hall\'s stone, mossed where the walls\' own mask says so, with little wet gloss and no made seam (n3043: the log run beside S06; the near builder\'s measure of 10:01 PM MT, Dec 5: the walls read pale grey and dry)', () => {
    const run = layout.areas.find((a) => a.unit === 'logrun')! as Area & { fires: { name: string; p: number[] }[]; openings: { centre: number[]; leads_to: string }[] };
    const stone = 'log-run-wall-stone';
    const worn = rows.filter((name) => (file[name] as Row).surface === stone);
    // The two walls of the run and nothing else wear the row's light; each name's first solid of the layout is the run's own.
    expect(worn).toHaveLength(2);
    const solids = worn.map((name) => boxed(run).find((s) => s.name === name)!);
    for (const s of solids) {
      expect(s, 'a wall of the log run').toBeDefined();
      expect(places.find((pl) => pl.name === s.name)!.at).toEqual(s.centre);
    }
    expect(solids[0].centre[0] * solids[1].centre[0]).toBeLessThan(0);
    const hole = run.fires.find((f) => /hole in the roof/i.test(f.name))!;
    const door = run.openings.find((o) => Number(o.leads_to) < Number(run.id))!;
    for (const s of solids) {
      const row = look.surround.sideLightByPlace[s.name];
      const place = places.find((pl) => pl.name === s.name)!;
      // From the hole: along the run from the door the walker comes by, from above, and a little out of the wall;
      // more along the wall than out of it, so that the light rakes the face and the carving reads.
      expect(place.toLight[2] * (hole.p[2] - door.centre[2]), s.name).toBeGreaterThan(0);
      expect(place.toLight[1], s.name).toBeGreaterThan(0.2);
      expect(place.toLight[0] * s.centre[0], s.name).toBeLessThan(0);
      expect(Math.abs(place.toLight[0]), s.name).toBeLessThan(Math.abs(place.toLight[2]));
      // The shaft's warm daylight, and soft: at 2.5 with the stone's whole wet gloss the walls read as beaten tin (10:44 PM MT, Dec 5).
      expect(row.colour[0], s.name).toBeGreaterThanOrEqual(row.colour[1]);
      expect(row.colour[1], s.name).toBeGreaterThan(row.colour[2]);
      expect(row.strength, s.name).toBeGreaterThanOrEqual(0.5);
      expect(row.strength, s.name).toBeLessThan(2);
      expect(row.shade01, s.name).toBe(1);
      expect(row.easeM, s.name).toBeLessThanOrEqual(0.5);
    }
    const [a, b] = solids.map((s) => look.surround.sideLightByPlace[s.name]);
    expect(a.toLight[0]).toBeCloseTo(-b.toLight[0], 12);
    expect([a.toLight[1], a.toLight[2], a.strength, ...a.colour]).toEqual([b.toLight[1], b.toLight[2], b.strength, ...b.colour]);
    // The stone: a row of its own beside the hall's, darker in every part.
    const wall = look.surfaces.byName[stone];
    const hall = look.surfaces.byName['wet-wall-block-stone'];
    expect(wall).not.toBe(hall);
    for (let i = 0; i < 3; i += 1) expect(wall.colour[i]).toBeLessThan(hall.colour[i]);
    // The maker's mask leads the moss on an upright face (the field of the shader's moss line at the mean of its
    // noise, 0.5, with nothing from the face's tilt or the water): full where the mask is whole, none where it is empty.
    const sf = look.surfaces;
    expect(wall.mossMaskTimes).toBeGreaterThan(1);
    expect(wall.moss01).toBeGreaterThan(hall.moss01);
    expect(0.5 + sf.mossMask01 * wall.mossMaskTimes + wall.moss01 - 1).toBeGreaterThanOrEqual(sf.mossEdge + sf.mossSoft);
    expect(0.5 + wall.moss01 - 1).toBeLessThan(sf.mossEdge);
    // Wet by the maker's mask, but no mirror: under half the wet's gloss; a fine grain with a small relief.
    expect(wall.wetGloss01).toBeLessThan(0.5);
    for (const g of wall.grainM) expect(g).toBeLessThanOrEqual(0.2);
    expect(wall.reliefM).toBeGreaterThan(0);
    expect(wall.reliefM).toBeLessThanOrEqual(0.02);
    // No made seam: the walls are carved, the normal turns over the carving, and the seam's line swirled into a moire (10:40 PM MT, Dec 5).
    expect(wall.seamM).toBe(0);
    expect(wall.glow).toBe(0);
    expect(wall.metal01).toBe(0);
  });

  it('falls on the gate\'s front from the right and before it: the door, the lintel, the wall above it and the right side take it, the left side has no row and stays in shade, as S05 has it (the lead\'s note n3030 of Dec 5, point 4a)', () => {
    const areaOf = (name: string) => layout.areas.find((a) => (a.solids ?? []).some((solid) => solid.name === name))!;
    const door = rows.find((name) => (file[name] as Row).surface === 'round-door-stone')!;
    expect(door).toBeDefined();
    const gate = areaOf(door);
    const front = rows.filter((name) => areaOf(name) === gate);
    const stone = front.filter((name) => (file[name] as Row).surface === 'gate-front-stone');
    // The door has one row; the stone of the front has the lintel, the wall over it and a right side, and no left one.
    expect(front.filter((name) => (file[name] as Row).surface === 'round-door-stone')).toEqual([door]);
    expect(stone.length).toBeGreaterThan(0);
    // The roots that the giant tree on the roof sends down over the front wear the gate's own bark
    // (`surfaces.wearByUnit`), and the same warm light comes round them: the lead's note n3047 of Dec 6, 2026, line 4
    // ("Gate: no warm light from the right ...; the roots read pale"). Until then this case held the front's rows to
    // the door and the stone alone. The bark's rows stand at the tree, never at a left solid.
    const bark = front.filter((name) => (file[name] as Row).surface === 'gate-root-bark');
    expect(bark.length).toBeGreaterThan(0);
    expect(Object.values(look.surfaces.wearByUnit[gate.unit!])).toContain('gate-root-bark');
    for (const name of bark) expect(name).toMatch(/tree/i);
    expect(front.length).toBe(stone.length + bark.length + 1);
    // Two of them name the lintel: the lintel itself and the wall above it.
    expect(stone.filter((name) => /lintel/i.test(name)).length).toBe(2);
    expect(stone.some((name) => /, right$/.test(name))).toBe(true);
    expect(front.some((name) => /, left$/.test(name))).toBe(false);
    for (const name of front) {
      const row = file[name] as Row;
      const place = places[rows.indexOf(name)];
      // From the right (+x), from above, and from before the front (+z, toward the walker's way in): the layout's
      // sun stands behind the temple (its z is under 0), so this light is the one that reaches the front.
      expect(row.toLight[0], name).toBeGreaterThan(0);
      expect(row.toLight[1], name).toBeGreaterThan(0);
      expect(row.toLight[2], name).toBeGreaterThan(0);
      expect(layout.sun.on_arrival.direction_to_sun[2]).toBeLessThan(0);
      // A front face of the box (its normal +z) takes the light; a face that looks away from it takes none.
      expect(place.toLight[2], name).toBeGreaterThan(0.3);
      // Warm, as the low sun: red over green over blue. No shade is laid with it: the front is dark enough.
      expect(row.colour[0], name).toBeGreaterThan(row.colour[1]);
      expect(row.colour[1], name).toBeGreaterThan(row.colour[2]);
      expect(row.shade01, name).toBe(1);
      // Weaker than the fallen head's light: the front is a wall in soft warm light, not a face in a shaft.
      expect(row.strength, name).toBeGreaterThan(0);
      expect(row.strength, name).toBeLessThan((file[rows[0]] as Row).strength);
    }
    // The courses of the front take a light less red than the door's: S05's right tier is a warm grey (78, 62, 42 of
    // 255), the door a gold (109, 81, 50): the stone rows' blue share stands over the door row's.
    const doorRow = file[door] as Row;
    for (const name of stone) expect((file[name] as Row).colour[2] / (file[name] as Row).colour[0], name).toBeGreaterThan(doorRow.colour[2] / doorRow.colour[0] + 0.1);
    // The left side of the front lies in shade: at the middle of each left solid of the gate no place of the front
    // has any share, and none of the front's places reaches the crossing's fallen head or the other way round.
    const left = (gate.solids ?? []).filter((solid) => /, left$/.test(solid.name) && solid.name !== door);
    expect(left.length).toBeGreaterThan(0);
    const boxes = softPlacesOf(layout, Object.fromEntries(left.map((solid) => [solid.name, 1])));
    for (const box of boxes) for (const name of front.filter((name) => !bark.includes(name))) expect(sideShareAt(places[rows.indexOf(name)], box.at), `${name} at ${box.name}`).toBe(0);
    // The bark's light falls on the bark alone, wherever its ease reaches: the left stone under the roots stays in
    // shade. It is no stronger than the strongest light on the stone beside it: S05's lit roots are a warm tan
    // (65, 53, 26 of 255 on the thick root), not a pale one.
    const strongest = Math.max(...stone.map((name) => (file[name] as Row).strength));
    for (const name of bark) {
      expect(places[rows.indexOf(name)].surface, name).toBe('gate-root-bark');
      expect((file[name] as Row).strength, name).toBeLessThanOrEqual(strongest);
    }
    const head = places[0];
    for (const name of front) {
      expect(sideShareAt(head, places[rows.indexOf(name)].at), name).toBe(0);
      expect(sideShareAt(places[rows.indexOf(name)], head.at), name).toBe(0);
    }
  });

  it('falls on the near wall of the way into the heart, which stands dark where S12 has its near pier: one row, pale and soft, on the wall\'s own stone (the lead\'s note n3030 of Dec 5, point 4c)', () => {
    const areaOf = (name: string) => layout.areas.find((a) => (a.solids ?? []).some((solid) => solid.name === name))!;
    // The room: the one area of the inside that the look file opens to the sky.
    const open = Object.keys(look.inside.openSkyByArea);
    expect(open.length).toBe(1);
    const heart = layout.areas.find((a) => String(a.id) === open[0])!;
    // (The altar wears the same stone and has a row of its own since the lead's note n3047 of Dec 6, line 1: the wall's row is the one on a wall.)
    const mine = rows.filter((name) => areaOf(name) === heart && (file[name] as Row).surface === 'wet-wall-block-stone' && /wall/i.test(name));
    expect(mine.length).toBe(1);
    const row = file[mine[0]] as Row;
    const place = places[rows.indexOf(mine[0])];
    // The wall's own stone, and a wall on the left of the way in (its middle left of the room's middle line).
    expect(row.surface).toBe('wet-wall-block-stone');
    const solid = (heart.solids ?? []).find((s) => s.name === mine[0])!;
    expect(/wall/i.test(solid.name)).toBe(true);
    expect(solid.centre[0]).toBeLessThan(0);
    // From the room's middle (+x from a left wall), from above, and from before the faces the eyes see (+z).
    expect(row.toLight[0]).toBeGreaterThan(0);
    expect(row.toLight[1]).toBeGreaterThan(0);
    expect(row.toLight[2]).toBeGreaterThan(0);
    expect(place.toLight[0]).toBeGreaterThan(0.3);
    // Pale daylight: warm by a little (red over green over blue), and far less warm than the light on the gate.
    expect(row.colour[0]).toBeGreaterThanOrEqual(row.colour[1]);
    expect(row.colour[1]).toBeGreaterThan(row.colour[2]);
    const gateRow = file[rows.find((name) => (file[name] as Row).surface === 'round-door-stone')!] as Row;
    expect(row.colour[2] / row.colour[0]).toBeGreaterThan(gateRow.colour[2] / gateRow.colour[0] + 0.2);
    // Soft: no shade with it, and no stronger than the gate's stone takes.
    expect(row.shade01).toBe(1);
    expect(row.strength).toBeGreaterThan(0);
    expect(row.strength).toBeLessThanOrEqual(4);
    // It stays on the wall: nothing of it at the tree's trunk, the altar or either pier of the room.
    const others = (heart.solids ?? []).filter((s) => /trunk|altar|pier/i.test(s.name));
    expect(others.length).toBeGreaterThan(3);
    for (const other of softPlacesOf(layout, Object.fromEntries(others.map((s) => [s.name, 1])))) expect(sideShareAt(place, other.at), other.name).toBe(0);
  });

  it('falls on the tree of the heart, trunk and root flare, which stood as a dark shape before the lit haze once the crown\'s light came down in thin rays: two rows on the tree\'s own bark, warm, from the upper right and from before it, and nothing of them on the walls (beside S12, whose tree reads among the rays)', () => {
    const open = Object.keys(look.inside.openSkyByArea);
    expect(open.length).toBe(1);
    const heart = layout.areas.find((a) => String(a.id) === open[0])!;
    const trees = (heart.solids ?? []).filter((s) => (s as unknown as { kind?: string }).kind === 'tree');
    expect(trees.length).toBe(2);
    const mine = rows.filter((name) => (file[name] as Row).surface === 'bark-of-the-heart-tree');
    expect(mine.slice().sort()).toEqual(trees.map((s) => s.name).sort());
    const wall = file[rows.find((name) => (heart.solids ?? []).some((s) => s.name === name) && (file[name] as Row).surface === 'wet-wall-block-stone' && /wall/i.test(name))!] as Row;
    // The strongest light on the gate's front, the most any side light of the inside takes.
    const areaOf = (name: string) => layout.areas.find((a) => (a.solids ?? []).some((solid) => solid.name === name))!;
    const gate = areaOf(rows.find((name) => (file[name] as Row).surface === 'round-door-stone')!);
    const gateMost = Math.max(...rows.filter((name) => areaOf(name) === gate).map((name) => (file[name] as Row).strength));
    const first = file[mine[0]] as Row;
    for (const name of mine) {
      const row = file[name] as Row;
      const place = places[rows.indexOf(name)];
      // One light for the whole tree: both rows hold the same numbers.
      expect([row.toLight, row.colour, row.strength, row.shade01, row.easeM]).toEqual([first.toLight, first.colour, first.strength, first.shade01, first.easeM]);
      // From the right (+x), from above, and from before the faces the eyes see (+z): the side S12's sun comes from.
      expect(row.toLight[0]).toBeGreaterThan(0.3);
      expect(row.toLight[1]).toBeGreaterThan(0.3);
      expect(row.toLight[2]).toBeGreaterThan(0.3);
      expect(place.toLight[1]).toBeGreaterThan(0.4);
      // The gold of the late sun: red over green over blue, warmer than the pale daylight on the near wall.
      expect(row.colour[0]).toBeGreaterThan(row.colour[1]);
      expect(row.colour[1]).toBeGreaterThan(row.colour[2]);
      expect(row.colour[2] / row.colour[0]).toBeLessThan(wall.colour[2] / wall.colour[0]);
      // Soft, with no shade of its own. Stronger than the near wall's light, which stands in shade (the lead's note n3047 of Dec 6, line 1: 'warm on trunk and altar, with the walls in cool shade'; this case read 'no stronger than the near wall's'), and no stronger than the strongest light on the gate's front.
      expect(row.shade01).toBe(1);
      expect(row.strength).toBeGreaterThan(wall.strength);
      expect(row.strength).toBeLessThanOrEqual(gateMost);
      expect(row.easeM).toBeLessThanOrEqual(0.5);
      // Whole at the solid's own middle; nothing of it at the room's walls, floor corners or the way in.
      const solid = trees.find((s) => s.name === name)!;
      expect(sideShareAt(place, solid.centre as [number, number, number])).toBe(1);
      const b = heart.bounds as { min: number[]; max: number[] };
      for (const at of [[b.min[0], 0, b.min[2]], [b.max[0], 0, b.min[2]], [b.min[0], 0, b.max[2]], [b.max[0], 0, b.max[2]], [b.max[0], 2, (b.min[2] + b.max[2]) / 2], [b.min[0], 2, (b.min[2] + b.max[2]) / 2]]) expect(sideShareAt(place, at as [number, number, number]), `${name} at ${at.join(', ')}`).toBe(0);
    }
  });

  it('falls on the altar under the tree of the heart, which stood grey where S12 has it warm in the sun: one row on the altar\'s own stone, in the tree\'s light (the lead\'s note n3047 of Dec 6, line 1: warm on trunk and altar, with the walls in cool shade)', () => {
    const open = Object.keys(look.inside.openSkyByArea);
    expect(open.length).toBe(1);
    const heart = layout.areas.find((a) => String(a.id) === open[0])!;
    const inHeart = rows.filter((name) => (heart.solids ?? []).some((s) => s.name === name));
    const mine = inHeart.filter((name) => /altar/i.test(name));
    expect(mine.length).toBe(1);
    const row = file[mine[0]] as Row;
    const place = places[rows.indexOf(mine[0])];
    const solid = (heart.solids ?? []).find((s) => s.name === mine[0])!;
    // The tree's light: the same way, the same gold, no shade with it.
    const tree = file[rows.find((name) => (file[name] as Row).surface === 'bark-of-the-heart-tree')!] as Row;
    expect([row.toLight, row.colour, row.shade01]).toEqual([tree.toLight, tree.colour, tree.shade01]);
    expect(row.surface).not.toBe(tree.surface);
    // Stronger than the near wall's, which stands in shade; no stronger than the tree's.
    const wall = file[inHeart.find((name) => /wall/i.test(name))!] as Row;
    expect(row.strength).toBeGreaterThan(wall.strength);
    expect(row.strength).toBeLessThanOrEqual(tree.strength);
    expect(row.easeM).toBeLessThanOrEqual(0.5);
    // Whole at the altar's own middle; nothing of it at either pier, at the walls or at the room's corners.
    expect(sideShareAt(place, solid.centre as [number, number, number])).toBe(1);
    const others = (heart.solids ?? []).filter((s) => /pier|wall/i.test(s.name));
    expect(others.length).toBeGreaterThan(2);
    for (const other of softPlacesOf(layout, Object.fromEntries(others.map((s) => [s.name, 1])))) expect(sideShareAt(place, other.at), other.name).toBe(0);
    const b = heart.bounds as { min: number[]; max: number[] };
    for (const at of [[b.min[0], 0, b.min[2]], [b.max[0], 0, b.max[2]]]) expect(sideShareAt(place, at as [number, number, number])).toBe(0);
  });
});
