// Why a frame of a session drew the sun's shadow map: the one reporting word (src/core/session-spare.ts, MapWhy;
// the lead's rulings SS-31 of Dec 15, 2026, row 4, and SS-33, row 10). In numbers, with no page and no drawing:
// the emulator's case (./session-why-emulator.test.mjs) holds the three wirings of the page.
// The word only reports: the ask of a frame holds no such word, and is what it was (./session-spare.test.ts).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAP_WHYS, mapWhy, SessionSpare, type SpareValues } from '../../src/core/session-spare.ts';

const ROOT = resolve(__dirname, '..', '..');
const KEPT: SpareValues = { farLimitM: 40, shadowEveryFrames: 0, mirror: false, lighterModels: false };

describe('the word that names why a frame drew the shadow map', () => {
  it('is one of seven, in the order in which the first that holds is said', () => {
    expect([...MAP_WHYS]).toEqual(['first', 'runAnew', 'setBack', 'key', 'area', 'count', 'changed']);
  });

  it('is null before a frame is asked and in a frame at rest; the first frame of a session says first, whatever was told before it', () => {
    const spare = new SessionSpare(KEPT);
    expect(spare.why).toBeNull();
    spare.again('setBack');
    spare.begin();
    expect(spare.why).toBeNull();
    expect(spare.frame('a').shadowDue).toBe(true);
    expect(spare.why).toBe('first');
    expect(spare.frame('a').shadowDue).toBe(false);
    expect(spare.why).toBeNull();
  });

  it('names each wiring of a kept map: the run made anew, a set-back, the shadow key set, another area', () => {
    const spare = new SessionSpare(KEPT);
    spare.begin();
    spare.frame('a');
    // The run made anew: the page's word with no cause named is that one.
    spare.again();
    expect(spare.frame('a').anew).toBe(true);
    expect(spare.why).toBe('runAnew');
    spare.again('runAnew');
    spare.frame('a');
    expect(spare.why).toBe('runAnew');
    // A set-back.
    spare.again('setBack');
    expect(spare.frame('a').anew).toBe(true);
    expect(spare.why).toBe('setBack');
    // At rest after each: no word.
    spare.frame('a');
    expect(spare.why).toBeNull();
    // Another area, and none: the eyes stand elsewhere than in the frame before.
    expect(spare.frame('b').anew).toBe(true);
    expect(spare.why).toBe('area');
    expect(spare.frame(null).anew).toBe(true);
    expect(spare.why).toBe('area');
    spare.frame(null);
    expect(spare.why).toBeNull();
    // The shadow key set on the open page: to every frame and back to the kept map.
    spare.set({ shadowEveryFrames: 1 });
    spare.frame(null);
    expect(spare.why).toBe('count');
    spare.set({ shadowEveryFrames: 0 });
    expect(spare.frame(null).anew).toBe(true);
    expect(spare.why).toBe('key');
    // A value set that leaves the shadow key as it was asks nothing.
    spare.set({ farLimitM: 20 });
    spare.frame(null);
    expect(spare.why).toBeNull();
  });

  it('says the first in the order where more than one holds in a frame, and forgets what was told once a frame is asked', () => {
    const spare = new SessionSpare(KEPT);
    spare.begin();
    spare.frame('a');
    // A set-back and the run made anew, in either order, and another area with them: the run made anew.
    spare.again('setBack');
    spare.again('runAnew');
    spare.frame('b');
    expect(spare.why).toBe('runAnew');
    spare.again('runAnew');
    spare.again('setBack');
    spare.frame('c');
    expect(spare.why).toBe('runAnew');
    // A set-back and another area: the set-back.
    spare.again('setBack');
    spare.frame('d');
    expect(spare.why).toBe('setBack');
    // What was told is forgotten with the frame: the next change of area is only that.
    spare.frame('e');
    expect(spare.why).toBe('area');
    // A session entered anew forgets it as well.
    spare.again('setBack');
    spare.begin();
    spare.frame('e');
    expect(spare.why).toBe('first');
    spare.frame('e');
    expect(spare.why).toBeNull();
  });

  it('with a shadow key of 1 or more says count in the frames that draw the map and nothing between them, whatever is told', () => {
    const spare = new SessionSpare({ ...KEPT, shadowEveryFrames: 3 });
    spare.begin();
    const said: (string | null)[] = [];
    for (let frame = 0; frame < 7; frame += 1) {
      if (frame === 1) spare.again('setBack');
      const ask = spare.frame(frame < 4 ? 'a' : 'b');
      said.push(spare.why);
      expect(spare.why === null, `frame ${frame}`).toBe(!ask.shadowDue);
    }
    expect(said).toEqual(['count', null, null, 'count', null, null, 'count']);
  });

  it('is said of a frame by what the frame drew: null where it drew no map, the ask\'s cause where it named one, and changed where the look drew a map the ask did not name', () => {
    expect(mapWhy(false, null)).toBeNull();
    // A room draws no map, whatever the ask of its frame names.
    for (const why of MAP_WHYS) expect(mapWhy(false, why), why).toBeNull();
    for (const why of MAP_WHYS) expect(mapWhy(true, why), why).toBe(why);
    expect(mapWhy(true, null)).toBe('changed');
  });

  it('is wired on the page: the run made anew and a set-back tell the cause, and the report says the word beside whether the frame drew the map', () => {
    const page = readFileSync(resolve(ROOT, 'src', 'capture', 'interface.ts'), 'utf8');
    const times = (row: string): number => page.split(row).length - 1;
    // The run made anew (startRun): the word with no cause named. A set-back made in a tick: its own.
    expect(times('spare.again();')).toBe(1);
    expect(times('spare.again(\'setBack\');')).toBe(1);
    expect(page).toMatch(/kind === 'setBack'\)\) spare\.again\('setBack'\);/);
    expect(times('spare.again(')).toBe(2);
    expect(times('sessionShown.mapAsked = spare.why;')).toBe(1);
    expect(times('why: mapWhy(sessionShown.spared?.shadowDrawn === true, sessionShown.mapAsked)')).toBe(1);
  });
});
