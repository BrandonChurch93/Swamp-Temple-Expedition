// The places of the life of the swamp (src/sound/life-places.json, the list; src/sound/life-places.ts, what the voice
// is handed of it). The lead's ruling SB-40 of Dec 14, 2026, point 7:
//   (a) "The list of fifteen places and twelve cues is TAKEN as written: none struck, none moved, L08 left out".
//   (b) "a place may sound only while the walker stands in its own area or in an area the layout joins to it."
//   (d) "a cue the sound list calls rare (L04, L05 and L17 on your list) sounds about a fifth as often at its place
//       as a cue not called rare would."
//   (e) "for each area, how many places may sound while the walker stands there, and how often on the average a
//       sound of life begins there. If any area reads oftener than one beginning in 4 seconds, tell me before you
//       build further."
//   (f) "A test of its own holds every point of the list to the layout's own numbers for the thing it names, so
//       that a change of the layout turns the test red."
// The hand-over: the voice of a walk is handed the list's places where it is given no list (src/sound/of-walk.ts,
// `voiceWorldOf`), so the page and the film's mix, which give none, sound them by the rule of (b).
// The lead's ruling SB-43 of Dec 15, 2026, point 4, L1: "while the walk's unit is the escape, no sound of life
// begins; one that began before plays on to its end." The voice of a walk is handed that unit with any list.
// What is held here is by count and by the layout's numbers. How any of it sounds is UNKNOWN until Brandon has
// listened, and nothing here says it.
import { readFileSync, readdirSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { Stream } from '../../src/core/random.ts';
import { NO_SOUND, lifePlays, type LifePlace } from '../../src/sound/life.ts';
import { LIFE_LIST, joinedBy, lifeOf, lotsOf, type LifeList } from '../../src/sound/life-places.ts';
import { worldOf } from '../../src/perform/perform-node.ts';
import { NO_LIFE_BEGINS_IN, lifeOfWalk, noLifeInOf, voiceWorldOf } from '../../src/sound/of-walk.ts';

const ROOT = resolve(import.meta.dirname, '..', '..');
const read = (file: string) => JSON.parse(readFileSync(resolve(ROOT, file), 'utf8'));

interface Solid { name: string; centre: number[]; moves: boolean }
interface Area { id: string; unit: string; bounds: { min: number[]; max: number[] }; solids: Solid[]; doors?: { from_unit: string; to_unit: string }[] }
interface Layout { areas: Area[] }
const layout: Layout = read('world/layout.json');
const config = read('config/showcase.json');
/** Of the sound list only the rows of the cues are read, and of a row its id, its section and its description. */
const soundList = (read('sound/cues.json').cues as { id: string; section: string; description: string }[]).map(({ id, section, description }) => ({ id, section, description }));
/** The words that explain the list, in a file beside it that nothing loads. */
const NOTES = 'src/sound/life-places.notes.json';
/** A file of code, by its name, and a line of comment, by how it begins. */
const CODE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs|html|py)$/;
const COMMENT = /^\s*(\/\/|\/\*|\*|#)/;
/** The walk of src, pipeline and tools: every file of code there, by its whole path. */
const codeFiles = (): string[] => {
  const files: string[] = [];
  const walk = (dir: string): void => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === 'node_modules') continue;
      const path = resolve(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (CODE.test(entry.name)) files.push(path);
    }
  };
  for (const dir of ['src', 'pipeline', 'tools']) walk(resolve(ROOT, dir));
  return files;
};
/**
 * A line of comment in a file that is not Python's: two strokes, a stroke and a star, or a star that is followed by
 * a blank, a stroke or nothing. A line that begins with `#` or with a star and a name is code there.
 */
const COMMENT_JS = /^\s*(\/\/|\/\*|\*(\s|\/|$))/;
/** The lines of code of a file, not of comment, each without the blanks around it. */
const codeLines = (path: string): string[] => readFileSync(path, 'utf8').split('\n')
  .filter((line) => !(path.endsWith('.py') ? COMMENT : COMMENT_JS).test(line)).map((line) => line.trim());
const copy = <T>(value: T): T => JSON.parse(JSON.stringify(value));

/** The twelve cues of the list, as the lead took them. */
const TWELVE = ['L01', 'L02', 'L04', 'L05', 'L06', 'L07', 'L10', 'L13', 'L14', 'L15', 'L16', 'L17'];

/**
 * Every row of the list against a layout: what the list says that the layout does not. The thing a row names stands
 * once under the area it is named under and does not move; the point is its centre, number for number; where the
 * row names a water too, the point's height is that water's and the other two numbers are the thing's.
 */
function againstLayout(list: LifeList, of: Layout): string[] {
  const faults: string[] = [];
  const thingOf = (place: string, named: { area: string; name: string }): Solid | null => {
    const found = of.areas.filter((a) => a.unit === named.area).flatMap((a) => a.solids.filter((s) => s.name === named.name));
    if (found.length !== 1) { faults.push(`${place}: the layout names ${JSON.stringify(named.name)} ${found.length} times under the area ${named.area}`); return null; }
    if (found[0].moves !== false) { faults.push(`${place}: the layout does not say that ${JSON.stringify(named.name)} stands still`); return null; }
    return found[0];
  };
  for (const place of list.places) {
    const thing = thingOf(place.name, place.thing);
    const water = place.water === undefined ? undefined : thingOf(place.name, place.water);
    if (thing === null || water === null) continue;
    const want = water === undefined ? [thing.centre[0], thing.centre[1], thing.centre[2]] : [thing.centre[0], water.centre[1], thing.centre[2]];
    if (place.p.length !== 3 || place.p.some((v, i) => v !== want[i])) faults.push(`${place.name}: the list has the point (${place.p.join(', ')}), the layout gives (${want.join(', ')})`);
  }
  return faults;
}

const inBox = (p: readonly number[], box: Area['bounds']): boolean => p.every((v, i) => v >= box.min[i] && v <= box.max[i]);
const areaOf = (unit: string): Area => {
  const found = layout.areas.filter((a) => a.unit === unit);
  expect(found, unit).toHaveLength(1);
  return found[0];
};

describe('the list of the places of life', () => {
  it('holds fifteen places, numbered 1 to 15 in their order, no name twice; twelve cues, each a row of group L of the sound list; L08 is left out, and none stands in the log run or the side room', () => {
    expect(LIFE_LIST.places).toHaveLength(15);
    expect(LIFE_LIST.places.map((p) => p.n)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1));
    expect(new Set(LIFE_LIST.places.map((p) => p.name)).size).toBe(15);
    const used = [...new Set(LIFE_LIST.places.flatMap((p) => p.cues))].sort();
    expect(used).toEqual(TWELVE);
    expect(used).not.toContain('L08');
    for (const id of used) expect(soundList.filter((c) => c.id === id).map((c) => c.section), id).toEqual(['L']);
    for (const place of LIFE_LIST.places) {
      expect(place.cues.length, place.name).toBeGreaterThan(0);
      expect(new Set(place.cues).size, place.name).toBe(place.cues.length);
    }
    // The list as it was taken, place by place: the area it is counted to and its cues.
    expect(LIFE_LIST.places.map((p) => `${p.n} ${p.area} ${p.cues.join(' ')}`)).toEqual([
      '1 landing L02 L16', '2 landing L06 L17', '3 landing L01 L04', '4 landing L13', '5 boardwalk L02 L16', '6 crossing L06 L17', '7 crossing L01 L07', '8 causeway L05',
      '9 causeway L01 L07', '10 causeway L07', '11 gate L05 L17', '12 roots L15', '13 flooded L10', '14 heart L10 L15', '15 heart L14',
    ]);
    expect(LIFE_LIST.places.filter((p) => ['logrun', 'sideroom', 'escape'].includes(p.area))).toEqual([]);
    // The list's own words say whose the numbers are and that no ear judged them.
    for (const words of ['SB-40 of Dec 14, 2026', 'starting number', 'not judged by ear', 'UNKNOWN until Brandon has listened']) expect(read(NOTES).list).toContain(words);
  });

  it('every point is the layout\'s own for the thing the row names, number for number: its centre, and at the two places with a water the thing\'s place across and along at that water\'s height', () => {
    expect(againstLayout(LIFE_LIST, layout)).toEqual([]);
    // Two rows name a water beside their thing; every other row is the centre of its thing alone.
    expect(LIFE_LIST.places.filter((p) => p.water !== undefined).map((p) => p.n)).toEqual([3, 7]);
    // Said once more without the helper, for every row.
    for (const place of LIFE_LIST.places) {
      const thing = areaOf(place.thing.area).solids.filter((s) => s.name === place.thing.name);
      expect(thing, place.name).toHaveLength(1);
      expect(thing[0].moves, place.name).toBe(false);
      const height = place.water === undefined ? thing[0].centre[1] : areaOf(place.water.area).solids.find((s) => s.name === place.water!.name)!.centre[1];
      expect(place.p, place.name).toEqual([thing[0].centre[0], height, thing[0].centre[2]]);
    }
  });

  it('a change of the layout turns it red: each thing moved by a hundredth of a metre, any of its three numbers, names the place that rests on it and no other; so does a water raised, a thing renamed, a thing that moves, and a point of the list changed', () => {
    for (const place of LIFE_LIST.places) {
      for (const axis of [0, 1, 2]) {
        // At a place with a water the thing's own height is not read: the water's is.
        if (axis === 1 && place.water !== undefined) continue;
        const moved = copy(layout);
        moved.areas.find((a) => a.unit === place.thing.area)!.solids.find((s) => s.name === place.thing.name)!.centre[axis] += 0.01;
        const faults = againstLayout(LIFE_LIST, moved);
        expect(faults, `${place.name} axis ${axis}`).toHaveLength(1);
        expect(faults[0].startsWith(`${place.name}: the list has the point (${place.p.join(', ')}), the layout gives (`), faults[0]).toBe(true);
      }
      if (place.water !== undefined) {
        const raised = copy(layout);
        raised.areas.find((a) => a.unit === place.water!.area)!.solids.find((s) => s.name === place.water!.name)!.centre[1] += 0.01;
        expect(againstLayout(LIFE_LIST, raised).map((f) => f.split(':')[0] + ':' + f.split(':')[1]), place.name).toEqual([place.name]);
      }
      const renamed = copy(layout);
      renamed.areas.find((a) => a.unit === place.thing.area)!.solids.find((s) => s.name === place.thing.name)!.name += ' (old)';
      expect(againstLayout(LIFE_LIST, renamed), place.name).toEqual([`${place.name}: the layout names ${JSON.stringify(place.thing.name)} 0 times under the area ${place.thing.area}`]);
      const moving = copy(layout);
      moving.areas.find((a) => a.unit === place.thing.area)!.solids.find((s) => s.name === place.thing.name)!.moves = true;
      expect(againstLayout(LIFE_LIST, moving), place.name).toEqual([`${place.name}: the layout does not say that ${JSON.stringify(place.thing.name)} stands still`]);
      const other = copy(LIFE_LIST) as { places: { p: number[] }[] } & LifeList;
      other.places[place.n - 1].p[2] += 0.01;
      expect(againstLayout(other, layout), place.name).toHaveLength(1);
    }
  });

  it('each place is counted to an area whose box holds its point: the area the layout names its thing under, but for place 8, whose trunk the layout names under the crossing and whose point lies in the causeway\'s box and not in the crossing\'s', () => {
    for (const place of LIFE_LIST.places) {
      expect(inBox(place.p, areaOf(place.area).bounds), place.name).toBe(true);
      if (place.n !== 8) {
        expect(place.area, place.name).toBe(place.thing.area);
      }
      if (place.water !== undefined) expect(place.water.area, place.name).toBe(place.thing.area);
    }
    const eighth = LIFE_LIST.places[7];
    expect([eighth.n, eighth.thing.area, eighth.area]).toEqual([8, 'crossing', 'causeway']);
    expect(inBox(eighth.p, areaOf('crossing').bounds)).toBe(false);
    expect(inBox(eighth.p, areaOf('causeway').bounds)).toBe(true);
    // Of the areas other than the escape, whose box holds the whole site, the causeway's is the one box that holds it.
    expect(layout.areas.filter((a) => a.unit !== 'escape' && inBox(eighth.p, a.bounds)).map((a) => a.unit)).toEqual(['causeway']);
    for (const words of ['names this trunk under the crossing', "lies in the causeway's box", 'after the crossing']) expect(read(NOTES).place8).toContain(words);
    expect(soundList.find((c) => c.id === 'L05')?.description).toMatch(/after the crossing/);
  });
});

describe('the list on the page', () => {
  // The page loads the list's file whole (src/sound/of-walk.ts, by ./life-places.ts), so every word in it rides into
  // the built site. tests/core/site.test.mjs, a slow file, holds that no built file names a person or carries a note;
  // this holds it here, quickly, for the list's own file.
  it('the list\'s file holds names and numbers alone: its keys are `rare` and `places`, no text of it is 60 characters long or longer, and none names a person or a ruling; the words that explain it stand beside it in a file that nothing loads', () => {
    const file = read('src/sound/life-places.json');
    expect(Object.keys(file).sort()).toEqual(['places', 'rare']);
    expect(Object.keys(file.rare).sort()).toEqual(['cues', 'oneIn']);
    for (const place of file.places) for (const key of Object.keys(place)) expect(['n', 'name', 'area', 'thing', 'water', 'p', 'cues'], `${place.name}: ${key}`).toContain(key);
    const texts: string[] = [];
    const walk = (v: unknown): void => { if (typeof v === 'string') texts.push(v); else if (v !== null && typeof v === 'object') Object.values(v).forEach(walk); };
    walk(file);
    expect(texts.length).toBeGreaterThan(60);
    for (const text of texts) {
      expect(text.length, text).toBeLessThan(60);
      expect(text).not.toMatch(/Brandon|the lead|ruling|SB-\d/i);
    }
    // The words beside it: for the list, for rare, and for the one place counted to another area than its thing's.
    const notes = read(NOTES);
    expect(Object.keys(notes).sort()).toEqual(['list', 'place8', 'rare']);
    // No file under src or pipeline loads the notes.
    for (const loader of ['src/sound/life-places.ts', 'src/sound/of-walk.ts', 'src/sound/life.ts', 'src/sound/voice.ts', 'src/sound/page-voice.ts', 'pipeline/sound/mix.mjs']) {
      expect(readFileSync(resolve(ROOT, loader), 'utf8'), loader).not.toMatch(/(import|require)[^\n]*life-places\.notes/);
    }
  });

  // The same by a walk (the reader's small row of PART 148; the lead's word SB-45, point 2): not six files by name,
  // but every file of code under src, pipeline and tools.
  it('by a walk of src, pipeline and tools: no file of code there names the notes but in a line of comment, so nothing loads them; the walk is shown to see a load, since it finds the list\'s own in the one file that loads it', () => {
    const files = codeFiles();
    expect(files.length).toBeGreaterThan(400);
    /** The lines of code, not of comment, that name `word`, each with its file. */
    const naming = (word: string): string[] => files.flatMap((path) => readFileSync(path, 'utf8').split('\n')
      .filter((line) => line.includes(word) && !COMMENT.test(line)).map((line) => `${relative(ROOT, path)}: ${line.trim()}`));
    expect(naming('life-places.notes')).toEqual([]);
    expect(naming('life-places.json')).toEqual(["src/sound/life-places.ts: import list from './life-places.json';"]);
  });
});

describe('rare', () => {
  it('the rare cues are those of the list whose row of the sound list says rare: L04, L05 and L17; one in five of their lots sounds', () => {
    const called = soundList.filter((c) => TWELVE.includes(c.id) && /\brare\b/i.test(c.description)).map((c) => c.id).sort();
    expect(called).toEqual(['L04', 'L05', 'L17']);
    expect([...LIFE_LIST.rare.cues].sort()).toEqual(called);
    expect(LIFE_LIST.rare.oneIn).toBe(5);
    for (const words of ['SB-40 of Dec 14, 2026, point 7 (d)', 'a weight of the cue', 'starting number', 'not judged by ear']) expect(read(NOTES).rare).toContain(words);
  });

  it('by lots: a cue that is not rare has the share of its place\'s times it would have with no rare cue beside it, one in as many as the place has cues; a rare cue has a fifth of that share, also alone in its place and where both cues are rare; the rest of the lots are silent', () => {
    const places = lifeOf(layout.areas);
    const { cues: rare, oneIn } = LIFE_LIST.rare;
    const withRare: number[] = [];
    LIFE_LIST.places.forEach((listed, i) => {
      const lots = places[i].cues;
      const count = (cue: string) => lots.filter((lot) => lot === cue).length;
      for (const cue of listed.cues) {
        // Its share of the lots, as a whole-number sum: lots of the cue times the cues of the place (times five where rare) is all the lots.
        expect(count(cue) * listed.cues.length * (rare.includes(cue) ? oneIn : 1), `${listed.name} ${cue}`).toBe(lots.length);
      }
      const silent = count(NO_SOUND);
      expect(silent + listed.cues.reduce((sum, cue) => sum + count(cue), 0), listed.name).toBe(lots.length);
      if (listed.cues.some((cue) => rare.includes(cue))) withRare.push(listed.n);
      else { expect(lots, listed.name).toEqual(listed.cues); expect(silent, listed.name).toBe(0); }
    });
    expect(withRare).toEqual([2, 3, 6, 8, 11]);
    // The lots of the five, written out: beside a cue that is not rare, alone, and two rare ones together.
    expect(lotsOf(['L06', 'L17'], LIFE_LIST.rare)).toEqual(['L06', 'L06', 'L06', 'L06', 'L06', 'L17', NO_SOUND, NO_SOUND, NO_SOUND, NO_SOUND]);
    expect(lotsOf(['L05'], LIFE_LIST.rare)).toEqual(['L05', NO_SOUND, NO_SOUND, NO_SOUND, NO_SOUND]);
    expect(lotsOf(['L05', 'L17'], LIFE_LIST.rare).filter((lot) => lot !== NO_SOUND)).toEqual(['L05', 'L17']);
    expect(lotsOf(['L05', 'L17'], LIFE_LIST.rare)).toHaveLength(10);
    // With one in one a rare cue is as any other; a number that is no whole number of 1 or more is refused.
    expect(lotsOf(['L06', 'L17'], { cues: rare, oneIn: 1 })).toEqual(['L06', 'L17']);
    for (const bad of [0, 1.5, -5, Number.NaN]) expect(() => lotsOf(['L06', 'L17'], { cues: rare, oneIn: bad }), String(bad)).toThrow('the lots of life: `oneIn` is a whole number, 1 or more');
  });

  it('by the draw of the seed, over a long stretch: at the place of L06 and L17 the rare one sounds about a fifth as often as the other, and the other at about half the place\'s times, as with no rare cue', () => {
    const place = lifeOf(layout.areas)[1];
    expect(place.name).toBe(LIFE_LIST.places[1].name);
    const gap = config.mix.lifeGapSeconds;
    const plays = lifePlays(new Stream(config.seed, 'sound/life-places-test'), [place], gap, 0, 20000 * (gap.min + gap.max) / 2);
    const count = (cue: string) => plays.filter((p) => p.cue === cue).length;
    expect(plays.length).toBeGreaterThan(19000);
    expect(count('L06') / plays.length).toBeGreaterThan(0.48);
    expect(count('L06') / plays.length).toBeLessThan(0.52);
    expect(count('L06') / count('L17')).toBeGreaterThan(4.5);
    expect(count('L06') / count('L17')).toBeLessThan(5.5);
    expect(count('L06') + count('L17') + count(NO_SOUND)).toBe(plays.length);
  });
});

/** The joins of the layout as they stand: each area with the areas a door of the layout joins to it. */
const JOINS: Record<string, string[]> = {
  landing: ['boardwalk'], boardwalk: ['crossing', 'landing'], crossing: ['boardwalk', 'causeway'], causeway: ['crossing', 'gate'], gate: ['causeway', 'logrun'],
  logrun: ['gate', 'roots'], roots: ['flooded', 'logrun'], flooded: ['heart', 'roots', 'sideroom'], sideroom: ['flooded'], heart: ['flooded'], escape: [],
};

describe('where a place is heard from', () => {
  it('the areas the layout joins are read from its rows of doors, both ways; a door of an area to itself joins nothing, and the escape, whose one row leads to itself, is joined to none', () => {
    const joined = joinedBy(layout.areas);
    expect([...joined.keys()]).toEqual(layout.areas.map((a) => a.unit));
    expect(Object.fromEntries([...joined].map(([unit, beside]) => [unit, [...beside].sort()]))).toEqual(JOINS);
    // Every join is a door of the layout, and every door between two areas is a join.
    const doors = layout.areas.flatMap((a) => (a.doors ?? []).filter((d) => d.from_unit !== d.to_unit).map((d) => [d.from_unit, d.to_unit].sort().join(' and ')));
    const joins = [...joined].flatMap(([unit, beside]) => beside.map((other) => [unit, other].sort().join(' and ')));
    expect([...new Set(joins)].sort()).toEqual([...new Set(doors)].sort());
    expect(new Set(doors).size).toBe(9);
    // Refused: a door that leads to an area the layout does not have, and one that does not say where it leads.
    expect(() => joinedBy([{ unit: 'a', doors: [{ from_unit: 'a', to_unit: 'b' }] }])).toThrow('a door of the layout names the area "b", which the layout does not have');
    expect(() => joinedBy([{ unit: 'a', doors: [{ from_unit: 'a' }] }])).toThrow('a door of the area a does not say from which area to which it leads');
  });

  it('each place is handed to the voice with its name, its point, its lots and the areas it is heard from: its own first, then those the layout joins to it; place 8 is heard from the causeway, the crossing and the gate', () => {
    const places = lifeOf(layout.areas);
    expect(places).toHaveLength(15);
    LIFE_LIST.places.forEach((listed, i) => {
      expect(places[i].name).toBe(listed.name);
      expect(places[i].p).toEqual(listed.p);
      expect(places[i].heardFrom![0], listed.name).toBe(listed.area);
      expect([...places[i].heardFrom!.slice(1)].sort(), listed.name).toEqual(JOINS[listed.area]);
    });
    expect([...places[7].heardFrom!].sort()).toEqual(['causeway', 'crossing', 'gate']);
    // The sum of the times takes them as they are handed.
    const gap = config.mix.lifeGapSeconds;
    expect(lifePlays(new Stream(config.seed, 'sound/life-places-test'), places, gap, 0, gap.max * 4).length).toBeGreaterThanOrEqual(15 * 3);
    // A change of the layout's doors changes where a place is heard from: with the door of the landing to the boardwalk gone, place 5 is not heard from the landing.
    const shut = copy(layout);
    shut.areas.find((a) => a.unit === 'landing')!.doors = [];
    expect(lifeOf(layout.areas)[4].heardFrom).toContain('landing');
    expect(lifeOf(shut.areas)[4].heardFrom).toEqual(['boardwalk', 'crossing']);
    // Refused: a place counted to an area the layout does not have, and a point that is not three numbers.
    const lost = copy(LIFE_LIST) as LifeList & { places: { area: string; p: number[] }[] };
    lost.places[0].area = 'nowhere';
    expect(() => lifeOf(layout.areas, lost)).toThrow('is counted to the area "nowhere", which the layout does not have');
    const flat = copy(LIFE_LIST) as LifeList & { places: { p: number[] }[] };
    flat.places[0].p = [1, 2];
    expect(() => lifeOf(layout.areas, flat)).toThrow('has no point of three numbers');
  });
});

describe('the hand-over to the walk', () => {
  it('the voice of a walk is handed the places of the list, each heard from as the walk\'s own layout joins them, where it is given no list; a list given is taken as given, an empty one too; the page and the film\'s mix give none of their own', () => {
    const world = worldOf(ROOT);
    const places = lifeOf(layout.areas);
    expect(lifeOfWalk(world)).toEqual(places);
    expect(voiceWorldOf(world).life).toEqual(places);
    expect(voiceWorldOf(world).life).toHaveLength(15);
    expect(voiceWorldOf(world, []).life).toEqual([]);
    expect(voiceWorldOf(world, places.slice(0, 1)).life).toEqual(places.slice(0, 1));
    for (const file of ['src/sound/page-voice.ts', 'pipeline/sound/mix.mjs']) {
      const text = readFileSync(resolve(ROOT, file), 'utf8');
      expect(text.match(/voiceWorldOf\(/g), file).toHaveLength(1);
      expect(text, file).toContain('voiceWorldOf(world)');
    }
  });

  it('by rows of text: the page and the film\'s mix each make their voice once, from the very value voiceWorldOf gave them, and every other row there that names the value reads a number of it; by the walk of src, pipeline and tools no other file of code there makes a voice', () => {
    // The lead's order SB-47 of Dec 15, 2026, point 2 (the reader's row): the key by which the voice is told where no
    // sound of life begins may be left out (src/sound/voice.ts, `noLifeIn`), so a voice made from any other value
    // than the one `voiceWorldOf` gives would let the rule fall silent. Held here by rows of text.
    // (a) Each of the two makes its voice once, from the very value `voiceWorldOf` gave it: the value is kept under a
    // name that cannot be set again, the voice is made in one row and of that name, and every other row that names
    // it reads a number of it and does nothing else with it.
    const MAKES = /\bnew\s+(?:[\w$]+\s*\.\s*)*LiveVoice\b/;
    const READS = /(?<!\bdelete\s+)\bvoiceWorld\.numbers(?:\.[A-Za-z_$][\w$]*)+(?![\w$.])(?!\s*(?:[-+*/%|&^]?=(?!=)|\+\+|--))/g;
    const TWO = [
      { file: 'src/sound/page-voice.ts', gives: 'const voiceWorld = voiceWorldOf(world);', makes: 'voice = new LiveVoice(voiceWorld, new Stream(seed, VOICE_STREAM), device);' },
      { file: 'pipeline/sound/mix.mjs', gives: 'const voiceWorld = code.voiceWorldOf(world);', makes: 'const voice = new code.LiveVoice(voiceWorld, new code.Stream(seed, code.VOICE_STREAM), laid);' },
    ];
    for (const { file, gives, makes } of TWO) {
      const lines = codeLines(resolve(ROOT, file));
      expect(lines.filter((line) => /\bvoiceWorldOf\s*\(/.test(line)), file).toEqual([gives]);
      expect(lines.filter((line) => MAKES.test(line)), file).toEqual([makes]);
      const code = lines.join('\n');
      expect(code.match(READS)?.length ?? 0, file).toBeGreaterThan(0);
      const rest = code.replace(gives, '').replace(makes, '').replace(READS, '');
      expect(rest.match(/[^\n]*\bvoiceWorld\b[^\n]*/g) ?? [], file).toEqual([]);
    }
    // The mix reaches the two by the names of its own table of the world's code, and that table gives it the same two.
    expect(codeLines(resolve(ROOT, 'pipeline/sound/mix.mjs')).filter((line) => line.includes('LiveVoice:') || line.includes('voiceWorldOf:')).map((line) => line.match(/LiveVoice: [\w.]+, voiceWorldOf: [\w.]+,/)?.[0])).toEqual(['LiveVoice: live.LiveVoice, voiceWorldOf: ofWalk.voiceWorldOf,']);
    // (b) By the walk of src, pipeline and tools no other file of code makes a voice. A row that makes one stands in
    // those two files alone; the voice's own class is named by them and by the file that holds it; that file is
    // loaded by them and, for a type alone, by the device; the sum under the voice is named by the file that holds
    // it and by the class, whose one call hands it the world the voice was made with; and `voiceWorldOf` is called by
    // the two alone.
    const files = codeFiles();
    expect(files.length).toBeGreaterThan(400);
    const naming = (word: RegExp): string[] => files.flatMap((path) => codeLines(path).filter((line) => word.test(line)).map((line) => `${relative(ROOT, path)}: ${line}`)).sort();
    const filesNaming = (word: RegExp): string[] => [...new Set(naming(word).map((row) => row.slice(0, row.indexOf(': '))))];
    expect(naming(MAKES)).toEqual(TWO.map(({ file, makes }) => `${file}: ${makes}`).sort());
    expect(filesNaming(/\bLiveVoice\b/)).toEqual(['pipeline/sound/mix.mjs', 'src/sound/live.ts', 'src/sound/page-voice.ts']);
    expect(naming(/\blive\.ts\b/).map((row) => row.replace(/\[[^\]]*\]\.map\(load\),$/, '[...].map(load),'))).toEqual([
      'pipeline/sound/mix.mjs: [...].map(load),',
      "src/sound/device.ts: import type { SoundOutput } from './live.ts';",
      "src/sound/page-voice.ts: import { LiveVoice } from './live.ts';",
    ]);
    expect(filesNaming(/\bvoiceAfter\b/)).toEqual(['src/sound/live.ts', 'src/sound/voice.ts']);
    expect(naming(/\bvoiceAfter\s*\(/).filter((row) => !row.includes('export function voiceAfter('))).toEqual(['src/sound/live.ts: const voiced = voiceAfter(this.world, this.kept, tick, this.stream);']);
    expect(naming(/\bthis\.world\b/).filter((row) => row.startsWith('src/sound/live.ts: '))).toEqual(['src/sound/live.ts: const voiced = voiceAfter(this.world, this.kept, tick, this.stream);']);
    expect(naming(/\bvoiceWorldOf\s*\(/).filter((row) => !row.includes('export function voiceWorldOf('))).toEqual(TWO.map(({ file, gives }) => `${file}: ${gives}`).sort());
  });

  // The lead's ruling SB-43 of Dec 15, 2026, point 4, L1: "while the walk's unit is the escape, no sound of life
  // begins; one that began before plays on to its end."
  it('the voice of a walk is handed the unit in which no sound of life begins, whatever list it is given: the escape, a unit of the walk\'s own layout; every state of it has a room, and places of the list are heard from those rooms, so that without the rule they would sound on the way out; a unit the layout does not have is refused', () => {
    const world = worldOf(ROOT);
    expect(NO_LIFE_BEGINS_IN).toEqual(['escape']);
    expect(voiceWorldOf(world).noLifeIn).toEqual(['escape']);
    expect(voiceWorldOf(world, []).noLifeIn).toEqual(['escape']);
    expect(noLifeInOf(layout.areas)).toEqual(['escape']);
    const states = world.table.areas.flatMap((a) => a.states).filter((s) => s.unit === 'escape');
    expect(states.length).toBeGreaterThan(0);
    const heard = new Set(lifeOf(layout.areas).flatMap((place) => place.heardFrom ?? []));
    for (const state of states) expect(state.room, state.id).toBeDefined();
    expect(states.filter((state) => heard.has(state.room!)).length).toBeGreaterThan(0);
    expect(() => noLifeInOf(layout.areas.filter((a) => a.unit !== 'escape'))).toThrow('no sound of life begins in the unit "escape", which the layout does not have');
  });
});

/**
 * The measure by count (the lead's ruling SB-40, point 7 (e)). For the area the walker stands in: the places that
 * may sound, and the seconds between two beginnings of a sound of life on the average. A place comes to a time once
 * in the mean of the gap, and of its times the share that is no silent lot sounds.
 */
function measure(places: readonly LifePlace[], gap: { min: number; max: number }, units: readonly string[]): Record<string, [number, number | null]> {
  const mean = (gap.min + gap.max) / 2;
  const rows: Record<string, [number, number | null]> = {};
  for (const unit of units) {
    const may = places.filter((p) => p.heardFrom === undefined || p.heardFrom.includes(unit));
    const perSecond = may.reduce((sum, p) => sum + p.cues.filter((lot) => lot !== NO_SOUND).length / p.cues.length / mean, 0);
    rows[unit] = [may.length, perSecond === 0 ? null : Math.round(100 / perSecond) / 100];
  }
  return rows;
}

describe('the measure by count', () => {
  const units = layout.areas.map((a) => a.unit);
  const places = lifeOf(layout.areas);

  it('with the config\'s gap of 20 to 60 seconds: for each area the places that may sound while the walker stands there and the seconds between two beginnings on the average; no area reads oftener than one beginning in 4 seconds', () => {
    expect(config.mix.lifeGapSeconds).toEqual({ min: 20, max: 60 });
    const rows = measure(places, config.mix.lifeGapSeconds, units);
    expect(rows).toEqual({
      landing: [5, 9.52], boardwalk: [7, 6.9], crossing: [6, 8.33], causeway: [6, 10], gate: [4, 16.67], logrun: [2, 33.33],
      roots: [2, 20], flooded: [4, 10], sideroom: [1, 40], heart: [3, 13.33], escape: [0, null],
    });
    // The lead's bound: "If any area reads oftener than one beginning in 4 seconds, tell me before you build further."
    for (const [unit, [, seconds]] of Object.entries(rows)) if (seconds !== null) expect(seconds, unit).toBeGreaterThan(4);
    // No state of the walk stands in the escape with no room of its own (tests/sound/voice.test.ts holds that the room is taken), and no place is heard from it.
  });

  it('the before, beside it: with the planner\'s 4 to 20 the same places read three and a third times as often, the boardwalk oftener than one in 4 seconds; and all fifteen heard from everywhere with no silent lot, as the sums stood, one beginning in 0.8 seconds', () => {
    const before = measure(places, { min: 4, max: 20 }, units);
    expect(before).toEqual({
      landing: [5, 2.86], boardwalk: [7, 2.07], crossing: [6, 2.5], causeway: [6, 3], gate: [4, 5], logrun: [2, 10],
      roots: [2, 6], flooded: [4, 3], sideroom: [1, 12], heart: [3, 4], escape: [0, null],
    });
    const asItStood = LIFE_LIST.places.map((p): LifePlace => ({ name: p.name, p: [p.p[0], p.p[1], p.p[2]], cues: p.cues }));
    expect(measure(asItStood, { min: 4, max: 20 }, ['anywhere'])).toEqual({ anywhere: [15, 0.8] });
    expect(measure(asItStood, { min: 20, max: 60 }, ['anywhere'])).toEqual({ anywhere: [15, 2.67] });
  });

  it('by the draw of the seed, over a long stretch, the count agrees with the sum in every area: the sounds that begin while the walker stands there, within a twentieth of the number the sum gives', () => {
    const gap = config.mix.lifeGapSeconds;
    const stretch = 400000;
    const plays = lifePlays(new Stream(config.seed, 'sound/life-places-test'), places, gap, 0, stretch);
    const heardFrom = new Map(places.map((p) => [p.name, p.heardFrom!]));
    const rows = measure(places, gap, units);
    for (const unit of units) {
      const begun = plays.filter((p) => p.cue !== NO_SOUND && heardFrom.get(p.place)!.includes(unit)).length;
      const [, seconds] = rows[unit];
      if (seconds === null) { expect(begun, unit).toBe(0); continue; }
      expect(begun * seconds / stretch, unit).toBeGreaterThan(0.95);
      expect(begun * seconds / stretch, unit).toBeLessThan(1.05);
    }
  });
});
