// Tests of `npm run cut` and `npm run audiomap`: the cut list in bars and frames, its sums, the order
// of the moments, and each fault the check must catch. Every number comes from the config; a test
// changes a copy of the kept list and never the list itself.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { MOST_SHARED, checkCut, cuesText, everyWindow, framesProblems, gridMap, isWhole, keptListText, partsOf, previewName, sharedPart, windowAt, moveEnds } from '../../tools/lib/cut-core.mjs';
import { CUES_PATH, LIST_PATH, cutContext, readCut } from '../../tools/lib/cut-run.mjs';

const config = readConfig();
const ctx = cutContext(config);
const kept = () => JSON.parse(readFileSync(rootPath(LIST_PATH), 'utf8'));
const check = (list, over = {}) => checkCut(list, { ...ctx, ...over });
const faults = (change, over) => { const list = kept(); change(list); return check(list, over).problems; };
const shotOf = (list, id) => list.shots.find((s) => s.id === id);
const good = check(kept()).checked;
const map = gridMap(config);

describe('the music map with no music file', () => {
  it('is the marked grid of music.grid, each bar line on its frame', () => {
    const { bpm, beatsPerBar } = config.music.grid;
    expect(map.source).toBe('the marked grid');
    expect(map.barSeconds).toBe(60 / bpm * beatsPerBar);
    expect(map.framesPerBar).toBe(map.barSeconds * config.film.fps);
    map.bars.forEach((b, i) => { expect(b.bar).toBe(i); expect(b.seconds).toBe(i * map.barSeconds); expect(b.frame).toBe(Math.round(i * map.framesPerBar)); });
    expect(map.bars[map.bars.length - 1].seconds).toBeGreaterThanOrEqual(config.film.bodySeconds);
  });
});

describe('the kept cut list', () => {
  it('stands, with no fault', () => {
    expect(check(kept()).problems).toEqual([]);
  });

  it('is kept as the shots stand: the list by frame and the copy in words are not stale', () => {
    const got = readCut(config);
    expect(got.problems).toEqual([]);
    expect(got.stale).toEqual([]);
    expect(readFileSync(rootPath(CUES_PATH), 'utf8')).toBe(cuesText(got.checked, config));
    expect(readFileSync(rootPath(LIST_PATH), 'utf8')).toBe(keptListText(got.list, got.checked));
  });

  it('the copy in words changes when a shot changes, so a stale copy is caught', () => {
    const list = kept();
    list.shots[0].does = `${list.shots[0].does} And waits.`;
    const changed = check(list).checked;
    expect(cuesText(changed, config)).not.toBe(readFileSync(rootPath(CUES_PATH), 'utf8'));
    const longer = kept(); longer.shots[longer.shots.length - 2].bars += 0; shotOf(longer, longer.shots[1].id).does = 'Looks.';
    expect(keptListText(longer, check(longer).checked)).not.toBe(readFileSync(rootPath(LIST_PATH), 'utf8'));
  });

  it('bars and frames: every shot starts on its bar line and runs whole bars', () => {
    let bar = 0;
    for (const s of good.shots) {
      expect(Number.isInteger(s.bars)).toBe(true);
      expect(s.bar).toBe(bar);
      expect(s.first).toBe(Math.round(bar * map.framesPerBar));
      expect(s.frames).toBe(Math.round(s.bars * map.framesPerBar));
      expect(s.last).toBe(s.first + s.frames - 1);
      expect(s.seconds).toBe(s.bars * map.barSeconds);
      expect(s.seconds).toBeGreaterThanOrEqual(config.film.minShotSeconds);
      bar += s.bars;
    }
    expect(good.shots[0].first).toBe(0);
  });

  it('the sums: shots add up to their parts, the parts to the body, the body within film.bodySeconds, the film within film.maxSeconds', () => {
    const sum = (rows, key) => rows.reduce((n, r) => n + r[key], 0);
    expect(sum(good.shots, 'frames')).toBe(good.body.frames);
    expect(sum(good.shots, 'bars')).toBe(good.body.bars);
    expect(sum(good.parts, 'bars')).toBe(good.body.bars);
    expect(sum(good.parts, 'seconds')).toBe(good.body.seconds);
    expect(good.body.frames).toBe(Math.round(good.body.seconds * config.film.fps));
    expect(good.body.seconds).toBeLessThanOrEqual(config.film.bodySeconds);
    expect(good.film.longestSeconds).toBeLessThanOrEqual(config.film.maxSeconds);
    for (const p of good.parts) {
      expect(sum(good.shots.filter((s) => s.moment === p.id), 'bars')).toBe(p.bars);
      expect(Math.abs(p.seconds - p.timingSeconds)).toBeLessThanOrEqual(map.barSeconds / 2);
    }
    expect(framesProblems(good.shots, good.body.frames)).toEqual([]);
  });

  it('the order: the parts of film.timing, each there, the nine moments first and the ending last', () => {
    const order = config.film.timing.map((t) => t.id);
    const seen = good.shots.map((s) => s.moment).filter((m, i, all) => i === 0 || all[i - 1] !== m);
    expect(seen).toEqual(order);
    expect(partsOf(config, ctx.brief).filter((p) => p.isMoment)).toHaveLength(config.film.moments.length);
  });

  it('every hit lands once, on a bar line, in a named shot', () => {
    for (const p of good.parts.filter((r) => r.hasHit)) {
      const shot = good.shots.find((s) => s.id === p.hitShot);
      expect(shot.moment).toBe(p.id);
      expect(p.hitBar).toBeGreaterThanOrEqual(shot.bar);
      expect(p.hitBar).toBeLessThan(shot.bar + shot.bars);
      expect(p.hitFrame).toBe(Math.round(p.hitBar * map.framesPerBar));
    }
    expect(good.parts.filter((r) => !r.hasHit).map((r) => r.id)).toEqual([config.film.timing[config.film.timing.length - 1].id]);
  });

  it('every shot names one picture of keys that the kit gives for its moment, and no window is smaller than the preview', () => {
    const { width, height } = config.formats.preview;
    for (const s of good.shots) {
      expect(config.keys[s.picture]).toBeTruthy();
      expect(s.pictureFile).toBe(config.keys[s.picture].file);
      const ends = moveEnds(s.move, s.pictureSize, config.formats.preview);
      for (const i of [0, s.frames - 1]) {
        const w = windowAt(ends, s.pictureSize, config.formats.preview, i, s.frames);
        expect(w.w).toBeGreaterThanOrEqual(width - 1e-6);
        expect(w.h).toBeGreaterThanOrEqual(height - 1e-6);
        expect(w.x).toBeGreaterThanOrEqual(-1e-6);
        expect(w.x + w.w).toBeLessThanOrEqual(s.pictureSize.width + 1e-6);
        expect(w.y + w.h).toBeLessThanOrEqual(s.pictureSize.height + 1e-6);
      }
    }
  });

  it('the first pick-up message is shown once, in the first moment, with the words of messages.items', () => {
    const withWords = good.shots.filter((s) => s.message);
    expect(withWords).toHaveLength(1);
    expect(withWords[0].moment).toBe(config.film.timing[0].id);
    expect(withWords[0].message.words).toBe(config.messages.items[0].take);
    expect(withWords[0].message.look).toBe(config.messages.look);
  });

  it('the prompt opening is an entry outside the body, with its longest length and no frames', () => {
    expect(good.promptOpening.frames).toBeNull();
    expect(good.promptOpening.longestSeconds).toBe(config.film.maxSeconds - config.film.bodySeconds);
    expect(config.film.cuts).toContain(good.promptOpening.cut);
    expect(good.shots.some((s) => s.id === good.promptOpening.id)).toBe(false);
  });
});

describe('the faults the check catches', () => {
  it('a gap', () => {
    const rows = good.shots.map((s) => ({ ...s }));
    rows[3].first += 2;
    expect(framesProblems(rows, good.body.frames).join(' ')).toMatch(/a gap of 2 frames before shot/);
  });

  it('an overlap', () => {
    const rows = good.shots.map((s) => ({ ...s }));
    rows[3].first -= 1;
    expect(framesProblems(rows, good.body.frames).join(' ')).toMatch(/overlaps the shot before it by 1 frames/);
  });

  it('a body that does not end where its last shot ends', () => {
    expect(framesProblems(good.shots, good.body.frames + 1).join(' ')).toMatch(/the last shot ends on frame/);
  });

  it('a shot under the shortest length', () => {
    const tight = structuredClone(config);
    tight.film.minShotSeconds = map.barSeconds * 1.5;
    const got = check(kept(), { config: tight }).problems.join(' ');
    expect(got).toMatch(/under film\.minShotSeconds/);
    const quick = structuredClone(config);
    quick.music.grid.bpm = config.music.grid.bpm * 4;
    expect(check(kept(), { config: quick, map: gridMap(quick) }).problems.join(' ')).toMatch(/under film\.minShotSeconds/);
  });

  it('a length that is not a whole number of bars', () => {
    expect(faults((l) => { l.shots[2].bars = 2.5; }).join(' ')).toMatch(/not a whole number of bars/);
    expect(faults((l) => { l.shots[2].bars = 0; }).join(' ')).toMatch(/not a whole number of bars/);
  });

  it('the moments out of order, and a moment with no shot', () => {
    expect(faults((l) => { const [a] = l.shots.splice(0, 1); l.shots.splice(5, 0, a); }).join(' ')).toMatch(/the moments are not in order/);
    const second = config.film.timing[1].id;
    expect(faults((l) => { l.shots = l.shots.filter((s) => s.moment !== second); }).join(' ')).toMatch(new RegExp(`no shot is of ${second}`));
  });

  it('a picture id that keys does not have, and a picture of another moment', () => {
    expect(faults((l) => { l.shots[4].picture = 'no-such-picture'; }).join(' ')).toMatch(/"no-such-picture" is no picture of keys/);
    expect(faults((l) => { delete l.shots[4].picture; }).join(' ')).toMatch(/names no picture/);
    expect(faults((l) => { l.shots[0].picture = l.shots[l.shots.length - 1].picture; }).join(' ')).toMatch(/is not one the kit gives for/);
  });

  it('a move that would show a picture larger than it is', () => {
    const size = good.shots[1].pictureSize;
    const small = (config.formats.preview.width - 2) / size.width;
    const got = faults((l) => { l.shots[1].move = { kind: 'drift', from: { x: 0.4, y: 0.5, w: small }, to: { x: 0.5, y: 0.5, w: small } }; }).join(' ');
    expect(got).toMatch(/smaller than the preview/);
    expect(got).toMatch(/would be shown larger than it is/);
  });

  it('a move whose ends fit and whose frames are checked one by one: no window on any frame is under the preview', () => {
    const preview = config.formats.preview;
    for (const s of good.shots) {
      const every = everyWindow(s, s.pictureSize, preview);
      expect(every.problems).toEqual([]);
      expect(every.smallest.width).toBeGreaterThanOrEqual(preview.width - 1e-6);
      expect(every.smallest.height).toBeGreaterThanOrEqual(preview.height - 1e-6);
    }
    expect(good.windows.smallest.width).toBe(Math.min(...good.shots.map((s) => everyWindow(s, s.pictureSize, preview).smallest.width)));
    const size = good.shots[1].pictureSize;
    const tight = (preview.width - 40) / size.width;
    const wide = (preview.width + 400) / size.width;
    const bad = { frames: 60, move: { kind: 'push in', from: { x: 0.5, y: 0.5, w: wide }, to: { x: 0.5, y: 0.5, w: tight } } };
    expect(everyWindow(bad, size, preview).problems.join(' ')).toMatch(/on \d+ of its 60 frames the window is smaller than the preview/);
  });

  it('two shots in a row from one picture whose windows share more than the most allowed at the cut', () => {
    expect(sharedPart({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 0, w: 10, h: 10 })).toBeCloseTo(0.5, 9);
    expect(sharedPart({ x: 0, y: 0, w: 10, h: 10 }, { x: 2, y: 2, w: 4, h: 4 })).toBe(1);
    expect(sharedPart({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(0);
    expect(isWhole({ x: 0, y: 0, w: 100, h: 50 }, { width: 100, height: 50 })).toBe(true);
    expect(isWhole({ x: 0, y: 0, w: 90, h: 45 }, { width: 100, height: 50 })).toBe(false);
    for (const c of good.windows.cutsInsideOnePicture) expect(c.oneIsThePictureWhole || c.shared <= MOST_SHARED).toBe(true);
    const pairs = good.shots.filter((s, i) => i > 0 && good.shots[i - 1].picture === s.picture).length;
    expect(good.windows.cutsInsideOnePicture).toHaveLength(pairs);
    const pair = good.windows.cutsInsideOnePicture.find((c) => !c.oneIsThePictureWhole);
    const got = faults((l) => { const a = shotOf(l, pair.from); const b = shotOf(l, pair.to); b.move = { kind: 'drift', from: { ...a.move.to }, to: { ...a.move.to, x: a.move.to.x - 0.02 } }; }).join(' ');
    expect(got).toMatch(/so the cut would not read as a cut/);
  });

  it('a window that reaches outside the picture, and a move that is not what its name says', () => {
    expect(faults((l) => { l.shots[1].move = { kind: 'drift', from: { x: 0.1, y: 0.5, w: 0.6 }, to: { x: 0.5, y: 0.5, w: 0.6 } }; }).join(' ')).toMatch(/reaches outside the picture/);
    expect(faults((l) => { l.shots[1].move = { kind: 'push in', from: { x: 0.5, y: 0.5, w: 0.6 }, to: { x: 0.5, y: 0.5, w: 0.8 } }; }).join(' ')).toMatch(/a push in ends on a smaller window/);
    expect(faults((l) => { l.shots[1].move = { kind: 'spin' }; }).join(' ')).toMatch(/its move is none of/);
  });

  it('anything but a hard cut', () => {
    expect(faults((l) => { l.shots[3].transition = 'dissolve'; }).join(' ')).toMatch(/has a key "transition" that a shot does not take/);
  });

  it('a body over film.bodySeconds', () => {
    expect(faults((l) => { l.shots[l.shots.length - 1].bars += 1; }).join(' ')).toMatch(/over film\.bodySeconds/);
  });

  it('a hit that is missing, named twice, or off the shot', () => {
    const withHit = kept().shots.filter((s) => s.hit);
    expect(faults((l) => { delete shotOf(l, withHit[0].id).hit; }).join(' ')).toMatch(/names 0 shots for its hit/);
    expect(faults((l) => { l.shots[0].hit = { bar: 0 }; }).join(' ')).toMatch(/names 2 shots for its hit/);
    expect(faults((l) => { const s = shotOf(l, withHit[0].id); s.hit = { bar: s.bars }; }).join(' ')).toMatch(/does not land on a bar line inside the shot/);
    expect(faults((l) => { l.shots[l.shots.length - 1].hit = { bar: 0 }; }).join(' ')).toMatch(/has no hit in film\.timing/);
  });

  it('the order of settled point SP1: the place before, the action, the state', () => {
    const list = kept();
    const action = list.shots.find((s) => s.sp1 === 'action');
    const before = list.shots.find((s) => s.sp1 === 'before' && s.moment === action.moment);
    expect(faults((l) => { delete shotOf(l, before.id).sp1; }).join(' ')).toMatch(/no shot of .* shows the place before it/);
  });

  it('the pick-up message twice, missing, or outside the first moment', () => {
    const list = kept();
    const from = list.shots.find((s) => s.message);
    expect(faults((l) => { delete shotOf(l, from.id).message; }).join(' ')).toMatch(/0 shots carry a pick-up message/);
    expect(faults((l) => { l.shots[0].message = { ...from.message, x: 0.5, y: 0.5 }; }).join(' ')).toMatch(/2 shots carry a pick-up message/);
    expect(faults((l) => { const m = shotOf(l, from.id).message; delete shotOf(l, from.id).message; l.shots[5].message = { ...m, x: 0.5, y: 0.5 }; }).join(' ')).toMatch(/it is shown in/);
    expect(faults((l) => { shotOf(l, from.id).message.thing = config.messages.items[1].thing; }).join(' ')).toMatch(/the first of messages\.items is/);
  });

  it('a prompt opening with frames, or none', () => {
    expect(faults((l) => { l.promptOpening.frames = 90; }).join(' ')).toMatch(/the prompt opening carries frames/);
    expect(faults((l) => { delete l.promptOpening; }).join(' ')).toMatch(/no entry for the prompt opening/);
  });

  it('a first shot that holds still', () => {
    expect(faults((l) => { l.shots[0].move = { kind: 'whole' }; }).join(' ')).toMatch(/something moves inside the first film\.hookSeconds/);
  });
});

describe('the name of the rough cut', () => {
  it('is export.files.previewRoughCut with the number put in', () => {
    const pattern = config.export.files.previewRoughCut;
    expect(previewName(pattern, '02')).toBe(pattern.replace('<NN>', '02'));
    expect(() => previewName(pattern, '2')).toThrow(/two digits/);
    expect(() => previewName(pattern, undefined)).toThrow(/two digits/);
  });
});
