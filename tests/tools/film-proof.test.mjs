// Tests of the film's second proof (tools/lib/film-core.mjs partDifference, partVerdict, secondProof; film-run.mjs): the
// signed mean of each channel over equal parts of the frame, beside the first proof, which stays as it is (the lead's
// ruling of Dec 9, 2026, 6:10 PM MT, on finding 3). The frames are made by code, 96 by 54, a few a chunk: no test here
// opens a page, draws the world, reads a take or makes a film, and nothing is drawn on a frame: the parts are counted.
// Each test with ffmpeg works in a folder of its own under out/work/tests/, made by the run and removed by it.
import { afterAll, describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import { encodePng } from '../../tools/lib/png.mjs';
import { chunkPlan, encodeArgs, filmSettings, frameDifference, joinFaults, partDifference, partVerdict, proofCovers, proofFrames, reuse, secondProof, shotsOf } from '../../tools/lib/film-core.mjs';
import { joinedCovers } from '../../tools/lib/film-core.mjs';
import { PROOF_AT_ONCE_BYTES, encodeChunk, finishChunk, framesThere, joinFilm, proofRuns, proveChunk, proveJoined, runFilm } from '../../tools/lib/film-run.mjs';

const config = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const { threads, aqMode, preset } = config.film.roughCut.encoder;
const filter = 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p';
const { encoder, codec, pixelFormat, colour, plain, start } = config.tools.animatic.file;
const FIRST = { maxMeanDifference: 0.5, everyFrames: 1 };
const SECOND = { parts: { across: 2, down: 2 }, maxPartDifference: 3 };
const given = (over = {}) => ({
  folder: 'out/work/tests/film-proof-none', fps: 30, width: 96, height: 54, tier: 'rough', quality: 12, processes: 2, freeDiskGb: config.work.freeDiskGb,
  encoder: { threads, aqMode, preset, filter }, file: { encoder, codec, pixelFormat, colour, plain, start },
  proof: { ...FIRST, ...SECOND }, ...over,
});
const COMMIT = '1'.repeat(40);
// Two shots of the same length: what one holds in its left half the other holds one band further on.
const cutList = { byFrame: { shots: [{ id: 's01', bar: 1, first: 0, last: 3, frames: 4 }, { id: 's02', bar: 3, first: 4, last: 7, frames: 4 }] } };
const takes = { s01: { sha256: 'a'.repeat(64) }, s02: { sha256: 'b'.repeat(64) } };
const planOf = (settings) => chunkPlan({ shots: shotsOf(cutList), takes, settings, commit: COMMIT });

// Frames whose colours balance each other, by their making: six upright bands, each colour beside its complement about
// one grey (120). What a wrong matrix adds to one band it takes from the next, so the mean over the whole frame stays
// near 0 (MEASURED: brought to BT.601 and tagged BT.709, 0.00 to 0.17 of 255 over the whole frame; 6.3 over a quarter).
const BALANCED = [[200, 40, 40], [40, 200, 200], [40, 200, 40], [200, 40, 200], [40, 40, 200], [200, 200, 40]];
const frameBytes = (shot, frame) => encodePng(96, 54, (x, y) => [...BALANCED[(Math.floor(x / 16) + shot) % 6].map((v) => v + frame + Math.floor(y / 6)), 255]);
const draw = (chunk) => {
  mkdirSync(rootPath(chunk.framesFolder), { recursive: true });
  for (let i = 0; i < chunk.frames; i += 1) writeFileSync(rootPath(chunk.framesFolder, `frame-${String(i).padStart(6, '0')}.png`), frameBytes(chunk.index, i));
};
const as601 = (given_) => encodeArgs(given_).map((word) => word.replace('out_color_matrix=bt709', 'out_color_matrix=bt601'));
const run = (settings, over = {}) => runFilm({ settings, cutList, takes, commit: COMMIT, draw, freeGb: () => 50, when: () => 'Dec 9, 2026, 6:40 PM MT', ...over });

// A frame of 4 by 2 as R, G, B bytes, each pixel made by `at(x, y)`.
const tiny = (at) => { const out = []; for (let y = 0; y < 2; y += 1) for (let x = 0; x < 4; x += 1) out.push(...at(x, y)); return Uint8Array.from(out); };
const SIZE = { width: 4, height: 2, across: 2, down: 1 };

describe('the reading of the second proof', () => {
  it('is the signed mean of each channel over each equal part, and names the part that lies furthest', () => {
    const drawn = tiny(() => [100, 100, 100]);
    const read = tiny((x) => (x < 2 ? [100, 100, 100] : [96, 100, 103]));
    expect(partDifference(read, drawn, SIZE)).toEqual({ parts: 2, worst: { across: 2, down: 1, channel: 'R', value: -4 } });
    expect(partDifference(drawn, read, SIZE).worst).toEqual({ across: 2, down: 1, channel: 'R', value: 4 });
    const lower = { width: 4, height: 2, across: 1, down: 2 };
    expect(partDifference(tiny((x, y) => (y === 1 ? [100, 107, 100] : [100, 100, 100])), drawn, lower).worst).toEqual({ across: 1, down: 2, channel: 'G', value: 7 });
    expect(partDifference(tiny((x, y) => (x === 3 && y === 1 ? [100, 100, 108] : [100, 100, 100])), drawn, { width: 4, height: 2, across: 4, down: 2 })).toEqual({ parts: 8, worst: { across: 4, down: 2, channel: 'B', value: 8 } });
  });

  it('reads what the mean over the whole frame hides: parts that lean against each other', () => {
    const drawn = tiny(() => [100, 100, 100]);
    const read = tiny((x) => (x < 2 ? [106, 100, 100] : [94, 100, 100]));
    expect(frameDifference(read, drawn).mean).toEqual([0, 0, 0]);
    expect(partDifference(read, drawn, SIZE).worst).toEqual({ across: 1, down: 1, channel: 'R', value: 6 });
    expect(partDifference(read, drawn, { ...SIZE, across: 1 }).worst.value).toBe(0);
  });

  it('takes equal parts alone, and two frames of the size it is told', () => {
    const frame = tiny(() => [1, 2, 3]);
    expect(() => partDifference(frame, frame, { ...SIZE, across: 3 })).toThrow(/equal parts: 3 across does not divide the width 4/);
    expect(() => partDifference(frame, frame, { width: 4, height: 2, across: 2, down: 4 })).toThrow(/equal parts: .* or 4 down the height 2/);
    expect(() => partDifference(frame, frame, { ...SIZE, down: 0 })).toThrow(/whole counts of parts/);
    expect(() => partDifference(frame, frame.subarray(3), SIZE)).toThrow(/two frames of 4x2, as R, G, B bytes, are compared: these hold 24 and 21 bytes/);
    expect(() => partDifference(frame, frame, { ...SIZE, width: 2 })).toThrow(/two frames of 2x2/);
    expect(() => partDifference(null, frame, SIZE)).toThrow(/these hold 0 and 24 bytes/);
  });
});

describe('the verdict of the second proof', () => {
  const frames = [{ frame: 0, worst: { across: 1, down: 1, channel: 'G', value: -1.2 } }, { frame: 30, worst: { across: 2, down: 1, channel: 'R', value: 3 } }, { frame: 59, worst: { across: 1, down: 2, channel: 'B', value: -2.99 } }];

  it('passes where no part of any proven frame lies beyond the limit, by its amount', () => {
    expect(partVerdict({ frames, limit: 3, across: 2, down: 2 })).toEqual({ pass: true, limit: 3, across: 2, down: 2, worst: { frame: 30, across: 2, down: 1, channel: 'R', value: 3 }, why: 'no channel of any of the 2 by 2 equal parts of the 3 proven frame(s) lies beyond 3 of 255' });
  });

  it('fails beyond it and names the frame, the part, the channel and what it was held against', () => {
    const low = partVerdict({ frames: [...frames, { frame: 60, worst: { across: 2, down: 2, channel: 'B', value: -3.5 } }], limit: 3, across: 2, down: 2 });
    expect([low.pass, low.worst.frame, low.why]).toEqual([false, 60, 'frame 60, part 2 across and 2 down of 2 by 2: B lies -3.50 of 255 from the drawn frame over that part, beyond 3']);
    expect(partVerdict({ frames, limit: 2.5, across: 2, down: 2, from: 'the chunk\'s own frame' }).why).toBe('frame 30, part 2 across and 1 down of 2 by 2: R lies +3.00 of 255 from the chunk\'s own frame over that part, beyond 2.5');
  });

  it('is no proof where no frame was proven, where a reading is no number, or where no limit is named', () => {
    expect(partVerdict({ frames: [], limit: 3, across: 2, down: 2 })).toMatchObject({ pass: false, worst: null, why: 'no frame was proven by its parts' });
    expect(partVerdict({ frames: [frames[0], { frame: 7, worst: { across: 1, down: 1, channel: 'R', value: NaN } }, frames[1]], limit: 3, across: 2, down: 2 })).toMatchObject({ pass: false, why: expect.stringMatching(/^frame 7, .*R lies no number of 255/) });
    expect(partVerdict({ frames: [{ frame: 2 }], limit: 3, across: 2, down: 2 }).pass).toBe(false);
    expect(() => partVerdict({ frames, across: 2, down: 2 })).toThrow(/the second proof is held to a limit/);
    expect(() => partVerdict({ frames, limit: -1, across: 2, down: 2 })).toThrow(/the second proof is held to a limit/);
  });
});

describe('the settings of the second proof', () => {
  it('leave the first proof as it is where no second is named', () => {
    const s = filmSettings(given({ proof: FIRST }));
    expect(s.proof).toEqual(FIRST);
    expect(secondProof(s)).toBe(null);
  });

  it('name it whole: its equal parts and its limit', () => {
    const s = filmSettings(given());
    expect(s.proof).toEqual({ ...FIRST, parts: { across: 2, down: 2 }, maxPartDifference: 3 });
    expect(secondProof(s)).toEqual({ across: 2, down: 2, limit: 3 });
    expect(() => filmSettings(given({ proof: { ...FIRST, parts: { across: 2, down: 2 } } }))).toThrow(/do not hold proof\.maxPartDifference$/);
    expect(() => filmSettings(given({ proof: { ...FIRST, parts: { across: 2, down: 2 }, maxPartDifference: 0 } }))).toThrow(/do not hold proof\.maxPartDifference$/);
    expect(() => filmSettings(given({ proof: { ...FIRST, maxPartDifference: 3 } }))).toThrow(/do not hold proof\.parts\.across and proof\.parts\.down$/);
    expect(() => filmSettings(given({ proof: { ...FIRST, parts: { across: 2 }, maxPartDifference: 3 } }))).toThrow(/proof\.parts\.across and proof\.parts\.down$/);
  });

  it('refuse parts that are not equal: across divides the width and down the height', () => {
    expect(() => filmSettings(given({ proof: { ...FIRST, parts: { across: 5, down: 2 }, maxPartDifference: 3 } }))).toThrow(/do not hold proof\.parts \(equal parts: across divides the width and down the height\)$/);
    expect(() => filmSettings(given({ proof: { ...FIRST, parts: { across: 2, down: 4 }, maxPartDifference: 3 } }))).toThrow(/proof\.parts \(equal parts/);
    expect(filmSettings(given({ proof: { ...FIRST, parts: { across: 16, down: 9 }, maxPartDifference: 3 } })).proof.parts).toEqual({ across: 16, down: 9 });
  });
});

describe('a chunk that stands', () => {
  const settings = filmSettings(given());
  const chunks = planOf(settings);
  const recordOf = (chunk, parts) => ({ id: chunk.id, key: chunk.key, parts: chunk.parts, file: chunk.file, sha256: 'f'.repeat(64), frames: chunk.frames, proof: { pass: true, ...(parts ? { parts } : {}) } });
  const files = Object.fromEntries(chunks.map((chunk) => [chunk.file, 'f'.repeat(64)]));
  const held = (parts, second = secondProof(settings)) => reuse({ chunks, records: Object.fromEntries(chunks.map((chunk) => [chunk.id, recordOf(chunk, parts)])), files, second });
  const within = { pass: true, limit: 3, across: 2, down: 2, worst: { frame: 0, across: 1, down: 1, channel: 'R', value: -2.4 } };

  it('is reused where its record holds a second proof that passes by the parts and the limit asked now', () => {
    expect(held(within).map((c) => c.reused)).toEqual([true, true]);
    expect(held({ ...within, limit: 9 }).map((c) => c.reused)).toEqual([true, true]);
  });

  it('is drawn again where its record holds none, one of other parts, or one beyond the limit asked now', () => {
    const why = 'its record holds no second proof that passes by 2 by 2 equal parts and the limit 3';
    expect(held(undefined).map((c) => [c.reused, c.why])).toEqual([[false, why], [false, why]]);
    expect(held({ ...within, across: 4 })[0]).toMatchObject({ reused: false, why });
    expect(held({ ...within, down: 3 })[0].reused).toBe(false);
    expect(held({ ...within, worst: { ...within.worst, value: -3.2 } })[0].reused).toBe(false);
    expect(held({ ...within, worst: { ...within.worst, value: 3.2 } })[0].reused).toBe(false);
    expect(held({ ...within, worst: null })[0].reused).toBe(false);
    expect(held(within, { across: 2, down: 2, limit: 2 })[0].reused).toBe(false);
    expect(joinFaults({ chunks, records: { s01: recordOf(chunks[0], within), s02: recordOf(chunks[1]) }, files, second: secondProof(settings) })).toEqual([`chunk s02: ${why}`]);
  });

  it('is reused as before where the settings name no second proof', () => {
    expect(held(undefined, null).map((c) => c.reused)).toEqual([true, true]);
    expect(joinFaults({ chunks, records: { s01: recordOf(chunks[0]), s02: recordOf(chunks[1]) }, files })).toEqual([]);
  });
});

// The lead's rulings of Dec 14, 2026: FC-20 point 4 and FC-22 points 2 to 5. A chunk that stands is used again only
// where its record's proof names every frame that the step of today asks of it; else it is drawn again and encoded
// again like any chunk that does not stand (its drawn frames were deleted when its record was written), with its
// reason in words. The same reading at the join.
describe('a chunk that stands, by the step of today\'s proof', () => {
  const settings = filmSettings(given());
  const chunks = planOf(settings);
  const within = { pass: true, limit: 3, across: 2, down: 2, worst: { frame: 0, across: 1, down: 1, channel: 'R', value: -2.4 } };
  const recordOf = (chunk, proof) => ({ id: chunk.id, key: chunk.key, parts: chunk.parts, file: chunk.file, sha256: 'f'.repeat(64), frames: chunk.frames, proof: { pass: true, parts: within, ...proof } });
  const filesOf = (list) => Object.fromEntries(list.map((chunk) => [chunk.file, 'f'.repeat(64)]));
  const held = (proof, every, list = chunks) => reuse({ chunks: list, records: Object.fromEntries(list.map((chunk) => [chunk.id, recordOf(chunk, proof)])), files: filesOf(list), second: secondProof(settings), every });
  // One shot of 8 frames, for steps that do not nest.
  const long = chunkPlan({ shots: shotsOf({ byFrame: { shots: [{ id: 's01', bar: 1, first: 0, last: 7, frames: 8 }] } }), takes: { s01: takes.s01 }, settings, commit: COMMIT });
  const stands = 'its key has not changed, its file is the one its record names, its proof passed';

  it('is used again where its record\'s proof names every frame the step of today asks of it', () => {
    expect(chunks.map((c) => c.frames)).toEqual([4, 4]);
    // The record as a run of today writes it: the count and the step. Every frame at every frame.
    expect(held({ frames: 4, every: 1 }, 1).map((c) => [c.reused, c.why])).toEqual([[true, stands], [true, stands]]);
    // A proof of every frame covers any step.
    expect(held({ frames: 4, every: 1 }, 30).map((c) => c.reused)).toEqual([true, true]);
    expect(held({ frames: 4, every: 1 }, 3).map((c) => c.reused)).toEqual([true, true]);
    // By the frames named, not by dividing: 4 frames at a step of 2 are 0, 2, 3 and at a step of 3 are 0, 3.
    expect([proofFrames(4, 2), proofFrames(4, 3)]).toEqual([[0, 2, 3], [0, 3]]);
    expect(held({ frames: 3, every: 2 }, 3).map((c) => c.reused)).toEqual([true, true]);
    // The same step as the record's.
    expect(held({ frames: 2, every: 30 }, 30).map((c) => c.reused)).toEqual([true, true]);
    // A record without its step covers where its count is the chunk's whole count, at any step.
    expect(held({ frames: 4 }, 1).map((c) => c.reused)).toEqual([true, true]);
    expect(held({ frames: 4 }, 30).map((c) => c.reused)).toEqual([true, true]);
    // The same reading at the join.
    expect(joinFaults({ chunks, records: Object.fromEntries(chunks.map((chunk) => [chunk.id, recordOf(chunk, { frames: 4, every: 1 })])), files: filesOf(chunks), second: secondProof(settings), every: 1 })).toEqual([]);
    expect(proofCovers({ frames: 4, proof: { frames: 4, every: 1 }, every: 1 })).toEqual({ covers: true, asked: 4, missing: null, why: null });
  });

  it('with a step and no count in its record: covers by its step, as a record with both does (the lead\'s ruling FC-28, point 3)', () => {
    // The step alone says which frames the proof named: the count beside it is held to the step only where it is there.
    expect(proofCovers({ frames: 4, proof: { every: 1 }, every: 1 })).toEqual({ covers: true, asked: 4, missing: null, why: null });
    expect(proofCovers({ frames: 4, proof: { every: 1 }, every: 30 })).toEqual({ covers: true, asked: 2, missing: null, why: null });
    expect(proofCovers({ frames: 4, proof: { every: 30 }, every: 30 })).toEqual({ covers: true, asked: 2, missing: null, why: null });
    expect(proofCovers({ frames: 4, proof: { every: 30 }, every: 1 })).toEqual({ covers: false, asked: 4, missing: 1, why: 'its record\'s proof named 2 of the chunk\'s 4 frame(s) at a step of 30; the step of today (1) asks 4, and frame 1 is among them and was not named: it is drawn again' });
    // Steps that do not nest, on 8 frames: 3 names 0, 3, 6, 7 and 2 names 0, 2, 4, 6, 7.
    expect(proofCovers({ frames: 8, proof: { every: 3 }, every: 2 })).toMatchObject({ covers: false, missing: 2 });
    // The same through the plan and through the join: used again at its own step, drawn again and refused at a finer one.
    expect(held({ every: 30 }, 30).map((c) => [c.reused, c.why])).toEqual([[true, stands], [true, stands]]);
    expect(held({ every: 1 }, 1).map((c) => c.reused)).toEqual([true, true]);
    expect(held({ every: 30 }, 1).map((c) => c.reused)).toEqual([false, false]);
    const records = Object.fromEntries(chunks.map((chunk) => [chunk.id, recordOf(chunk, { every: 30 })]));
    expect(joinFaults({ chunks, records, files: filesOf(chunks), second: secondProof(settings), every: 30 })).toEqual([]);
    expect(joinFaults({ chunks, records, files: filesOf(chunks), second: secondProof(settings), every: 1 })).toEqual(chunks.map((chunk) => `chunk ${chunk.id}: its record's proof named 2 of the chunk's 4 frame(s) at a step of 30; the step of today (1) asks 4, and frame 1 is among them and was not named: it is drawn again`));
  });

  it('is drawn again where its record was made at a step of 30 and the step of today is 1, and says why in words', () => {
    const why = 'its record\'s proof named 2 of the chunk\'s 4 frame(s) at a step of 30; the step of today (1) asks 4, and frame 1 is among them and was not named: it is drawn again';
    expect(held({ frames: 2, every: 30 }, 1).map((c) => [c.reused, c.why])).toEqual([[false, why], [false, why]]);
    expect(proofCovers({ frames: 4, proof: { pass: true, frames: 2, every: 30 }, every: 1 })).toEqual({ covers: false, asked: 4, missing: 1, why });
    // The same reading at the join: such a chunk is no chunk to join.
    const records = { s01: recordOf(chunks[0], { frames: 4, every: 1 }), s02: recordOf(chunks[1], { frames: 2, every: 30 }) };
    expect(joinFaults({ chunks, records, files: filesOf(chunks), second: secondProof(settings), every: 1 })).toEqual([`chunk s02: ${why}`]);
    // Where no step of today is handed in, the reading is as it was.
    expect(held({ frames: 2, every: 30 }, null).map((c) => c.reused)).toEqual([true, true]);
    expect(reuse({ chunks, records, files: filesOf(chunks), second: secondProof(settings) }).map((c) => c.reused)).toEqual([true, true]);
    // The other reasons come first: a record without the second proof says that, as before.
    const bare = { ...records.s02, proof: { pass: true, frames: 2, every: 30 } };
    expect(reuse({ chunks, records: { ...records, s02: bare }, files: filesOf(chunks), second: secondProof(settings), every: 1 })[1].why).toBe('its record holds no second proof that passes by 2 by 2 equal parts and the limit 3');
  });

  it('is drawn again where the two steps do not nest, though its record holds its step', () => {
    expect(long.map((c) => c.frames)).toEqual([8]);
    expect([proofFrames(8, 3), proofFrames(8, 2)]).toEqual([[0, 3, 6, 7], [0, 2, 4, 6, 7]]);
    const threeThenTwo = 'its record\'s proof named 4 of the chunk\'s 8 frame(s) at a step of 3; the step of today (2) asks 5, and frame 2 is among them and was not named: it is drawn again';
    const twoThenThree = 'its record\'s proof named 5 of the chunk\'s 8 frame(s) at a step of 2; the step of today (3) asks 4, and frame 3 is among them and was not named: it is drawn again';
    expect(held({ frames: 4, every: 3 }, 2, long).map((c) => [c.reused, c.why])).toEqual([[false, threeThenTwo]]);
    expect(held({ frames: 5, every: 2 }, 3, long).map((c) => [c.reused, c.why])).toEqual([[false, twoThenThree]]);
    // A step that goes into the other evenly is still read by its frames: at 3, the frames at 6 are among them here.
    expect(held({ frames: 4, every: 3 }, 6, long).map((c) => c.reused)).toEqual([true]);
    expect(proofFrames(8, 6)).toEqual([0, 6, 7]);
    // And a finer step that goes in evenly does not cover the coarser record.
    expect(held({ frames: 3, every: 6 }, 3, long)[0]).toMatchObject({ reused: false, why: 'its record\'s proof named 3 of the chunk\'s 8 frame(s) at a step of 6; the step of today (3) asks 4, and frame 3 is among them and was not named: it is drawn again' });
    expect(joinFaults({ chunks: long, records: { s01: recordOf(long[0], { frames: 4, every: 3 }) }, files: filesOf(long), second: secondProof(settings), every: 2 })).toEqual([`chunk s01: ${threeThenTwo}`]);
  });

  it('is drawn again where its record holds neither a count nor a step, a count without its step that is not the whole, or a count that is not its step\'s', () => {
    const neither = 'its record\'s proof holds neither the count of the frames it named nor the step it was made by; the step of today (1) asks 4 of the chunk\'s 4 frame(s): it is drawn again';
    expect(held({}, 1).map((c) => [c.reused, c.why])).toEqual([[false, neither], [false, neither]]);
    // Even at the coarsest step: nothing says which frames were held.
    expect(held({}, 30)[0]).toMatchObject({ reused: false, why: 'its record\'s proof holds neither the count of the frames it named nor the step it was made by; the step of today (30) asks 2 of the chunk\'s 4 frame(s): it is drawn again' });
    for (const frames of [0, -1, 2.5, '4', null]) expect(held({ frames }, 1)[0].reused).toBe(false);
    // A count without its step: 2 of 4 at a step of today of 30 may be the same two frames; nothing says so.
    const count = 'its record\'s proof named 2 of the chunk\'s 4 frame(s) and does not say at which step; the step of today (30) asks 2, and a count without its step covers only where it is the chunk\'s whole count: it is drawn again';
    expect(held({ frames: 2 }, 30).map((c) => [c.reused, c.why])).toEqual([[false, count], [false, count]]);
    for (const every of [0, -3, 1.5, '1', null]) expect(held({ frames: 2, every }, 30)[0].why).toBe(count);
    // A count beside a step that is not the count that step names: the record does not agree with itself.
    expect(held({ frames: 3, every: 1 }, 1)[0]).toMatchObject({ reused: false, why: 'its record\'s proof says it named 3 of the chunk\'s 4 frame(s) at a step of 1, and that step names 4: the record does not agree with itself: it is drawn again' });
    expect(joinFaults({ chunks, records: Object.fromEntries(chunks.map((chunk) => [chunk.id, recordOf(chunk, {})])), files: filesOf(chunks), second: secondProof(settings), every: 1 })).toEqual([`chunk s01: ${neither}`, `chunk s02: ${neither}`]);
  });
});

// The lead's rulings FC-24 of Dec 14, 2026, point 6, and FC-26 (way B): the proof of a joined film's record says of
// itself what it read: the step it was made by, the count it named and, in proof.chunks, one row for each chunk in the
// film's order with its id and its count of frames. The record's own chunk rows stay as they were, an id and a key.
describe('a joined film that stands, by the step of today\'s proof', () => {
  // A film of three chunks of 6, 4 and 8 frames, as its record names it.
  const rows = [{ id: 's01', key: 'ka' }, { id: 's02', key: 'kb' }, { id: 's03', key: 'kc' }];
  const counts = [{ id: 's01', frames: 6 }, { id: 's02', frames: 4 }, { id: 's03', frames: 8 }];
  const record = (proof, chunks = rows) => ({ file: 'film.mp4', frames: 18, proof: { pass: true, against: 'its chunks', ...proof }, chunks });
  const YES = { covers: true, why: null };

  it('with the step and proof.chunks: covers where, in every chunk, every frame today\'s step names is among those its own step named', () => {
    // What the function that names the frames of a proof names of these chunks: at 1 all 18, at 30 the first and the last of each.
    expect(counts.map((row) => proofFrames(row.frames, 1).length)).toEqual([6, 4, 8]);
    expect(counts.map((row) => proofFrames(row.frames, 30))).toEqual([[0, 5], [0, 3], [0, 7]]);
    expect(joinedCovers({ record: record({ frames: 18, every: 1, chunks: counts }), every: 1 })).toEqual(YES);
    // Made at 1 it covers a wider step too; made at 30 it covers 30 and not 1.
    expect(joinedCovers({ record: record({ frames: 18, every: 1, chunks: counts }), every: 30 })).toEqual(YES);
    expect(joinedCovers({ record: record({ frames: 6, every: 30, chunks: counts }), every: 30 })).toEqual(YES);
    expect(joinedCovers({ record: record({ frames: 6, every: 30, chunks: counts }), every: 1 })).toEqual({ covers: false, why: 'its record\'s proof named 2 of the 6 frame(s) of chunk s01 at a step of 30; the step of today (1) asks 6, and frame 1 of that chunk is among them and was not named' });
    // Two steps that do not nest, on one chunk of 8 frames: at 3 the frames 0, 3, 6, 7; at 2 the frames 0, 2, 4, 6, 7.
    const one = (proof) => ({ file: 'film.mp4', frames: 8, proof: { pass: true, chunks: [{ id: 's01', frames: 8 }], ...proof }, chunks: [{ id: 's01', key: 'ka' }] });
    expect(joinedCovers({ record: one({ frames: 4, every: 3 }), every: 2 })).toEqual({ covers: false, why: 'its record\'s proof named 4 of the 8 frame(s) of chunk s01 at a step of 3; the step of today (2) asks 5, and frame 2 of that chunk is among them and was not named' });
    expect(joinedCovers({ record: one({ frames: 5, every: 2 }), every: 3 })).toEqual({ covers: false, why: 'its record\'s proof named 5 of the 8 frame(s) of chunk s01 at a step of 2; the step of today (3) asks 4, and frame 3 of that chunk is among them and was not named' });
    // The first chunk that does not cover is the one named: here the first two are whole at 3 and the third is not.
    const mixed = { file: 'film.mp4', frames: 12, proof: { pass: true, frames: 8, every: 3, chunks: [{ id: 'a', frames: 2 }, { id: 'b', frames: 2 }, { id: 'c', frames: 8 }] }, chunks: [{ id: 'a', key: 'ka' }, { id: 'b', key: 'kb' }, { id: 'c', key: 'kc' }] };
    expect(joinedCovers({ record: mixed, every: 3 })).toEqual(YES);
    expect(joinedCovers({ record: mixed, every: 1 }).why).toBe('its record\'s proof named 4 of the 8 frame(s) of chunk c at a step of 3; the step of today (1) asks 8, and frame 1 of that chunk is among them and was not named');
    // A count beside the step that is not the count that step names over its chunks: the record does not agree with itself.
    expect(joinedCovers({ record: record({ frames: 5, every: 30, chunks: counts }), every: 30 })).toEqual({ covers: false, why: 'its record\'s proof says it named 5 frame(s) at a step of 30, and that step names 6 over its 3 chunk(s): the record does not agree with itself' });
    // The step begins anew in each chunk and does not count on along the film, as the proof of the joined film reads it
    // (proveJoined; the lead's ruling FC-29, point 4). Counts the step does not divide tell the two apart: chunks of 7 and
    // 5 frames at a step of 3 name 0, 3, 6 and 0, 3, 4, six frames; counted on along the film's 12 it would name five.
    expect([proofFrames(7, 3), proofFrames(5, 3), proofFrames(12, 3)]).toEqual([[0, 3, 6], [0, 3, 4], [0, 3, 6, 9, 11]]);
    const uneven = (frames) => ({ file: 'film.mp4', frames: 12, proof: { pass: true, frames, every: 3, chunks: [{ id: 'a', frames: 7 }, { id: 'b', frames: 5 }] }, chunks: [{ id: 'a', key: 'ka' }, { id: 'b', key: 'kb' }] });
    expect(joinedCovers({ record: uneven(6), every: 3 })).toEqual(YES);
    expect(joinedCovers({ record: uneven(5), every: 3 })).toEqual({ covers: false, why: 'its record\'s proof says it named 5 frame(s) at a step of 3, and that step names 6 over its 2 chunk(s): the record does not agree with itself' });
    // A step and proof.chunks with no count beside them are reckoned by the step, as a chunk's record is.
    expect(joinedCovers({ record: record({ every: 1, chunks: counts }), every: 1 })).toEqual(YES);
  });

  it('without the step: covers only where its proof\'s count is the film\'s whole count of frames', () => {
    expect(joinedCovers({ record: record({ frames: 18, chunks: counts }), every: 1 })).toEqual(YES);
    expect(joinedCovers({ record: record({ frames: 18, chunks: counts }), every: 30 })).toEqual(YES);
    const why = (every) => `its record's proof named 6 of the film's 18 frame(s) and does not say at which step; the step of today is ${every}, and such a record covers only where its count is the film's whole count`;
    // Six of 18 may be the first and the last of each chunk or any other six: without the step it covers nothing, not even a step of 30.
    expect(joinedCovers({ record: record({ frames: 6, chunks: counts }), every: 1 })).toEqual({ covers: false, why: why(1) });
    expect(joinedCovers({ record: record({ frames: 6, chunks: counts }), every: 30 })).toEqual({ covers: false, why: why(30) });
    // A step that is no whole number above 0 is no step.
    for (const every of [0, -3, 1.5, '1', null]) expect(joinedCovers({ record: record({ frames: 6, every, chunks: counts }), every: 30 }).why).toBe(why(30));
  });

  it('without proof.chunks, as the records before this ruling are: covers only where its proof\'s count is the film\'s whole count of frames', () => {
    expect(joinedCovers({ record: record({ frames: 18, every: 1 }), every: 1 })).toEqual(YES);
    // A record as the film command and render:local wrote it until now: a count, no step, no proof.chunks.
    expect(joinedCovers({ record: record({ frames: 18 }), every: 1 })).toEqual(YES);
    expect(joinedCovers({ record: record({ frames: 6 }), every: 30 }).why).toBe('its record\'s proof named 6 of the film\'s 18 frame(s) and does not say at which step; the step of today is 30, and such a record covers only where its count is the film\'s whole count');
    const why = 'its record\'s proof named 6 of the film\'s 18 frame(s) and does not say how many frames each of its chunks holds (proof.chunks); the step of today is 30, and such a record covers only where its count is the film\'s whole count';
    // The step is there and is today's own, and still nothing says which six: the question is asked chunk by chunk.
    expect(joinedCovers({ record: record({ frames: 6, every: 30 }), every: 30 })).toEqual({ covers: false, why });
    expect(joinedCovers({ record: record({ frames: 6, every: 30, chunks: null }), every: 30 })).toEqual({ covers: false, why });
    // Counts in the record's own chunk rows are not read: the proof says of itself what it read, or it does not.
    expect(joinedCovers({ record: record({ frames: 6, every: 30 }, rows.map((row, at) => ({ ...row, frames: counts[at].frames }))), every: 30 })).toEqual({ covers: false, why });
  });

  it('holds proof.chunks to the record it stands in: the same ids in the same order as the record\'s chunk rows, the first that differs named, and counts that add up to the film\'s (the lead\'s ruling FC-26, point 3)', () => {
    const other = (at, was) => `its record's proof names other chunks than the record's own rows do: at place ${at} of the film the proof holds ${was[0]} and the record holds ${was[1]}`;
    // Two chunks in another order: the first place that differs is the second.
    expect(joinedCovers({ record: record({ frames: 18, every: 1, chunks: [counts[0], counts[2], counts[1]] }), every: 1 })).toEqual({ covers: false, why: other(2, ['chunk s03', 'chunk s02']) });
    // Another id at the first place.
    expect(joinedCovers({ record: record({ frames: 18, every: 1, chunks: [{ id: 'prompt', frames: 6 }, counts[1], counts[2]] }), every: 1 }).why).toBe(other(1, ['chunk prompt', 'chunk s01']));
    // A row too few in the proof, though its counts add up; a row too few in the record.
    expect(joinedCovers({ record: record({ frames: 18, every: 1, chunks: [counts[0], { id: 's02', frames: 12 }] }), every: 1 }).why).toBe(other(3, ['no chunk', 'chunk s03']));
    expect(joinedCovers({ record: record({ frames: 18, every: 1, chunks: counts }, rows.slice(0, 2)), every: 1 }).why).toBe(other(3, ['chunk s03', 'no chunk']));
    expect(joinedCovers({ record: { ...record({ frames: 18, every: 1, chunks: counts }), chunks: undefined }, every: 1 }).why).toBe(other(1, ['chunk s01', 'no chunk']));
    // The counts add up to the film's count of frames, or the record does not agree with itself.
    expect(joinedCovers({ record: record({ frames: 17, every: 1, chunks: [counts[0], counts[1], { id: 's03', frames: 7 }] }), every: 1 })).toEqual({ covers: false, why: 'its record\'s proof holds 17 frame(s) over its 3 chunk(s) (proof.chunks), and the record names a film of 18 frame(s): the record does not agree with itself' });
    // And what the step names over them adds up to the proof's own count: 18 at a step of 1, 6 at a step of 30.
    expect(joinedCovers({ record: record({ frames: 17, every: 1, chunks: counts }), every: 1 }).why).toBe('its record\'s proof says it named 17 frame(s) at a step of 1, and that step names 18 over its 3 chunk(s): the record does not agree with itself');
    // Asked of a record without its step too: a whole count does not carry rows that are another film's.
    expect(joinedCovers({ record: record({ frames: 18, chunks: [counts[0], counts[2], counts[1]] }), every: 30 }).why).toBe(other(2, ['chunk s03', 'chunk s02']));
    // Rows that are not each an id and a count of frames are no rows.
    const no = 'its record\'s proof holds rows of its chunks (proof.chunks) that are not each an id and a count of frames';
    for (const chunks of [[], 'three', [counts[0], { id: 's02' }, counts[2]], [counts[0], { frames: 4 }, counts[2]], [counts[0], { id: 's02', frames: 0 }, counts[2]], [counts[0], { id: 's02', frames: 2.5 }, counts[2]]]) expect(joinedCovers({ record: record({ frames: 18, every: 1, chunks }), every: 1 })).toEqual({ covers: false, why: no });
  });

  it('with neither a count nor a step covers nothing, and is asked with a step that is a whole number above 0', () => {
    expect(joinedCovers({ record: record({}), every: 1 })).toEqual({ covers: false, why: 'its record\'s proof holds neither the count of the frames it named nor the step it was made by; the step of today is 1' });
    expect(joinedCovers({ record: record({ chunks: counts }), every: 1 })).toEqual({ covers: false, why: 'its record\'s proof holds neither the count of the frames it named nor the step it was made by; the step of today is 1' });
    expect(joinedCovers({ record: { file: 'film.mp4', frames: 18, chunks: rows }, every: 1 }).covers).toBe(false);
    expect(joinedCovers({ record: null, every: 1 }).covers).toBe(false);
    for (const every of [undefined, null, 0, -1, 1.5, '1']) expect(() => joinedCovers({ record: record({ frames: 18, every: 1, chunks: counts }), every })).toThrow(/^the step of today's proof is a whole number above 0 \(tools\.film\.proof\.everyFrames\)$/);
  });
});

describe('the second proof, on frames made by code', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'film-proof-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const fresh = (name, proof = { ...FIRST, ...SECOND }) => filmSettings(given({ folder: `out/work/tests/${basename(scratch)}/${name}`, proof }));
  const there = (path) => existsSync(rootPath(path));
  const prepared = (name, proof) => { const settings = fresh(name, proof); const chunk = planOf(settings)[0]; draw(chunk); return { settings, chunk }; };

  it('passes a right chunk of frames whose colours balance each other, and writes its reading into the record', () => {
    const { settings, chunk } = prepared('right');
    const record = finishChunk({ settings, chunk });
    expect(record.proof.pass).toBe(true);
    expect(record.proof.parts).toMatchObject({ pass: true, limit: 3, across: 2, down: 2 });
    expect(Math.abs(record.proof.parts.worst.value)).toBeLessThan(1.5);
    expect(Object.keys(record.proof.parts.worst).sort()).toEqual(['across', 'channel', 'down', 'frame', 'value']);
    expect(JSON.parse(readFileSync(rootPath(chunk.record), 'utf8')).proof.parts).toEqual(record.proof.parts);
  });

  it('catches such a chunk brought to BT.601 and tagged BT.709, which the first proof lets through', () => {
    // By the first proof alone the chunk enters the join: the limit of that proof (finding 3).
    const alone = prepared('as601-first', FIRST);
    const let_ = finishChunk({ settings: alone.settings, chunk: alone.chunk, args: as601 });
    expect(let_.proof.pass).toBe(true);
    expect('parts' in let_.proof).toBe(false);
    // With the second beside it the same chunk does not.
    const { settings, chunk } = prepared('as601');
    expect(() => finishChunk({ settings, chunk, args: as601 })).toThrow(/^chunk s01 does not enter the join: frame \d+, part [12] across and [12] down of 2 by 2: [RGB] lies [+-]\d+\.\d\d of 255 from the drawn frame over that part, beyond 3\. Its frames stay in /);
    expect(framesThere(chunk).length).toBe(4);
    expect(there(chunk.record)).toBe(false);
    const proof = proveChunk({ settings, chunk });
    expect(proof.pass).toBe(true);
    expect(proof.parts.pass).toBe(false);
    expect(Math.abs(proof.parts.worst.value)).toBeGreaterThan(5);
  });

  it('reads the frames of a proof a few at a time, and its reading and its verdict are those of one read (the lead\'s ruling FC-17 of Dec 14, 2026, point 2b: the proof names every frame)', async () => {
    // The runs: at most the bound in bytes, at least one frame, every frame once and in its order.
    const frame = 96 * 54 * 3;
    expect(PROOF_AT_ONCE_BYTES).toBe(192 * 1024 * 1024);
    expect(proofRuns([0, 1, 2, 3, 4], { width: 96, height: 54 }, 2 * frame)).toEqual([[0, 1], [2, 3], [4]]);
    expect(proofRuns([0, 1, 2], { width: 96, height: 54 }, 2 * frame + frame - 1)).toEqual([[0, 1], [2]]);
    expect(proofRuns([0, 1, 2], { width: 96, height: 54 }, 1)).toEqual([[0], [1], [2]]);
    expect(proofRuns([0, 1, 2], { width: 96, height: 54 })).toEqual([[0, 1, 2]]);
    expect(proofRuns([], { width: 96, height: 54 })).toEqual([]);
    // At the delivery's size 8 frames are read at once: a shot of 360 frames in 45 runs, never 8.96 GB in one.
    const long = proofRuns(Array.from({ length: 360 }, (_, i) => i), { width: 3840, height: 2160 });
    expect([long.length, long[0].length, long.flat().length, Math.max(...long.map((some) => some.length)) * 3840 * 2160 * 3 <= PROOF_AT_ONCE_BYTES]).toEqual([45, 8, 360, true]);
    // A chunk, encoded and with its frames still there: read one frame at a time, two at a time and all at once, the proof is the same, number for number.
    const { settings, chunk } = prepared('a-few-at-a-time');
    encodeChunk({ settings, chunk });
    expect(framesThere(chunk).length).toBe(4);
    const whole = proveChunk({ settings, chunk });
    expect(whole.frames.map((f) => f.frame)).toEqual([0, 1, 2, 3]);
    expect(proveChunk({ settings, chunk, atOnceBytes: frame })).toEqual(whole);
    expect(proveChunk({ settings, chunk, atOnceBytes: 2 * frame })).toEqual(whole);
    // A chunk that fails fails alike, in the same words: brought to BT.601, by its parts.
    const wrong = prepared('a-few-at-a-time-601');
    encodeChunk({ settings: wrong.settings, chunk: wrong.chunk, args: as601 });
    const failed = proveChunk({ settings: wrong.settings, chunk: wrong.chunk });
    expect(failed.parts.pass).toBe(false);
    expect(proveChunk({ settings: wrong.settings, chunk: wrong.chunk, atOnceBytes: frame })).toEqual(failed);
    // The joined film against its chunks: the same, one frame at a time and all at once.
    const joinedSettings = fresh('a-few-at-a-time-joined');
    const got = await run(joinedSettings);
    const plan = planOf(joinedSettings);
    const all = proveJoined({ settings: joinedSettings, plan, file: got.film.file });
    expect(all.frames.map((f) => f.frame)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(proveJoined({ settings: joinedSettings, plan, file: got.film.file, atOnceBytes: frame })).toEqual(all);
    expect(proveJoined({ settings: joinedSettings, plan, file: got.film.file, atOnceBytes: 3 * frame })).toEqual(all);
  });

  it('holds the joined film by its parts too: chunks joined in another order whose means are alike are caught', async () => {
    const turned = (given_) => joinFilm({ ...given_, plan: [...given_.plan].reverse() });
    // By the first proof alone the turned film is given: the two shots hold the same colours over the whole frame.
    const alone = await run(fresh('turned-first', FIRST), { join: turned });
    expect(alone.film.proof.pass).toBe(true);
    const settings = fresh('turned');
    await expect(run(settings, { join: turned })).rejects.toThrow(/^The joined film is not as its chunks are: frame \d+, part [12] across and [12] down of 2 by 2: [RGB] lies [+-]\d+\.\d\d of 255 from the chunk's own frame over that part, beyond 3\.$/);
    expect(there(`${settings.folder}/film.json`)).toBe(false);
    // Joined as they are, the film is given and its record holds the second proof.
    const got = await run(settings);
    expect(got.reused).toEqual(['s01', 's02']);
    expect(got.film.proof.parts).toMatchObject({ pass: true, limit: 3, across: 2, down: 2 });
    expect(JSON.parse(readFileSync(rootPath(settings.folder, 'film.json'), 'utf8')).proof.parts.pass).toBe(true);
  });

  it('draws again a chunk that was proven by the first proof alone, once the second is named', async () => {
    const name = 'named-later';
    const first = await run(fresh(name, FIRST));
    expect(first.drawn).toEqual(['s01', 's02']);
    const second = await run(fresh(name));
    expect(second.drawn).toEqual(['s01', 's02']);
    const third = await run(fresh(name));
    expect([third.drawn, third.reused]).toEqual([[], ['s01', 's02']]);
    // A tighter limit than a record's own reading draws the chunk again; a looser one does not.
    expect((await run(fresh(name, { ...FIRST, parts: SECOND.parts, maxPartDifference: 30 }))).drawn).toEqual([]);
    const settings = fresh(name, { ...FIRST, parts: SECOND.parts, maxPartDifference: 0.01 });
    await expect(run(settings)).rejects.toThrow(/does not enter the join: frame \d+, part .* beyond 0\.01\./);
  });

  it('uses again a chunk whose record\'s proof covers the step of today, and draws again and encodes again one made at a coarser step (the lead\'s rulings FC-20 point 4 and FC-22 points 2 and 3)', async () => {
    const name = 'step-of-today';
    const at = (everyFrames) => fresh(name, { maxMeanDifference: 0.5, everyFrames, ...SECOND });
    const record = (id) => JSON.parse(readFileSync(rootPath(at(1).folder, 'chunks', `${id}.json`), 'utf8'));
    const log = () => readFileSync(rootPath(at(1).folder, 'render-log.txt'), 'utf8').trimEnd().split('\n');
    // Made at a step of 30: of 4 frames the first and the last are held, and the record says so and at which step.
    const coarse = await run(at(30));
    expect([coarse.drawn, coarse.reused]).toEqual([['s01', 's02'], []]);
    expect([record('s01').proof.frames, record('s01').proof.every, record('s02').proof.frames, record('s02').proof.every]).toEqual([2, 30, 2, 30]);
    const made = [record('s01'), record('s02')];
    // The same step: both are used again, nothing is drawn.
    const same = await run(at(30));
    expect([same.drawn, same.reused]).toEqual([[], ['s01', 's02']]);
    // Today's step is 1: neither record names every frame asked, so both are drawn again and encoded again, with the
    // reason in the render log, and their new records hold every frame.
    const seen = [];
    const fine = await run(at(1), { draw: (chunk) => { seen.push(chunk.id); draw(chunk); } });
    expect([fine.drawn, fine.reused]).toEqual([['s01', 's02'], []]);
    expect(seen.sort()).toEqual(['s01', 's02']);
    const why = 'its record\'s proof named 2 of the chunk\'s 4 frame(s) at a step of 30; the step of today (1) asks 4, and frame 1 is among them and was not named: it is drawn again';
    expect(log().at(-1)).toBe(`  drawn (2 chunk(s), 8 frames): s01 (${why}); s02 (${why})`);
    expect([record('s01').proof.frames, record('s01').proof.every, record('s02').proof.frames, record('s02').proof.every]).toEqual([4, 1, 4, 1]);
    // The key of a chunk does not hold the step: the files are named as they were.
    expect([record('s01').key, record('s02').key]).toEqual(made.map((r) => r.key));
    // Used again at the step of today, and at any coarser one: a proof of every frame covers them.
    const again = await run(at(1), { draw: () => { throw new Error('nothing is drawn where every chunk stands'); } });
    expect([again.drawn, again.reused]).toEqual([[], ['s01', 's02']]);
    expect(log().at(-1)).toBe('  drawn (0 chunk(s), 0 frames): none');
    const back = await run(at(30), { draw: () => { throw new Error('nothing is drawn where every chunk stands'); } });
    expect([back.drawn, back.reused]).toEqual([[], ['s01', 's02']]);
  });

  it('writes into the proof of the joined film\'s record the step it was made by and each chunk\'s id and count of frames, the record\'s own chunk rows staying as they were (the lead\'s rulings FC-24 point 6 and FC-26)', async () => {
    const name = 'joined-step';
    const at = (everyFrames) => fresh(name, { maxMeanDifference: 0.5, everyFrames, ...SECOND });
    const film = () => JSON.parse(readFileSync(rootPath(at(1).folder, 'film.json'), 'utf8'));
    await run(at(30));
    const coarse = film();
    // Two chunks of 4 frames at a step of 30: the first and the last of each, 4 of the film's 8. The step begins anew in
    // each chunk: counted on along the film's 8 frames it would name 2, the first and the last of the film.
    expect([coarse.frames, coarse.proof.frames, coarse.proof.every]).toEqual([8, 4, 30]);
    expect(coarse.proof.chunks).toEqual([{ id: 's01', frames: 4 }, { id: 's02', frames: 4 }]);
    // The record's own rows: what they held before, and no count.
    for (const row of coarse.chunks) expect(Object.keys(row).sort()).toEqual(['id', 'key', 'reused', 'why']);
    expect(coarse.proof.chunks.map((row) => row.id)).toEqual(coarse.chunks.map((row) => row.id));
    expect(joinedCovers({ record: coarse, every: 30 })).toEqual({ covers: true, why: null });
    expect(joinedCovers({ record: coarse, every: 1 })).toEqual({ covers: false, why: 'its record\'s proof named 2 of the 4 frame(s) of chunk s01 at a step of 30; the step of today (1) asks 4, and frame 1 of that chunk is among them and was not named' });
    // The same film at a step of 1: every frame, and the record covers both steps.
    await run(at(1));
    const fine = film();
    expect([fine.frames, fine.proof.frames, fine.proof.every]).toEqual([8, 8, 1]);
    expect(fine.proof.chunks).toEqual([{ id: 's01', frames: 4 }, { id: 's02', frames: 4 }]);
    for (const every of [1, 30]) expect(joinedCovers({ record: fine, every })).toEqual({ covers: true, why: null });
  });

  it('names a frame of the joined film by its place in the film, not by its place in its chunk', async () => {
    const settings = fresh('place');
    await run(settings);
    const chunks = planOf(settings);
    // The first shot's chunk joined twice: the film's frames 4 to 7 hold the first shot where the second belongs.
    const file = `${settings.folder}/twice.mp4`;
    joinFilm({ settings, plan: [chunks[0], chunks[0]], to: file });
    const proof = proveJoined({ settings, plan: chunks, file });
    expect(proof.parts.pass).toBe(false);
    expect(proof.parts.worst.frame).toBeGreaterThanOrEqual(4);
    expect(proof.parts.why).toMatch(/^frame [4-7], part [12] across and [12] down of 2 by 2: /);
  });

  it('asks every chunk for its second proof again at the join: a record that lost it while another chunk was drawn stops the join', async () => {
    const name = 'lost';
    await run(fresh(name));
    const settings = fresh(name);
    const [one, two] = planOf(settings);
    const strip = (chunk) => { const record = JSON.parse(readFileSync(rootPath(chunk.record), 'utf8')); delete record.proof.parts; writeFileSync(rootPath(chunk.record), JSON.stringify(record)); };
    // The second chunk's record holds no second proof: it is drawn again. While it is drawn, the first chunk's record loses its own.
    strip(two);
    const drawn = [];
    const drawAndLose = (chunk) => { drawn.push(chunk.id); draw(chunk); strip(one); };
    await expect(run(settings, { draw: drawAndLose })).rejects.toThrow(/^The film is not joined: chunk s01: its record holds no second proof that passes by 2 by 2 equal parts and the limit 3\.$/);
    expect(drawn).toEqual(['s02']);
  });

  it('asks every chunk for the step of its proof again at the join: a record that came to hold a wider step while another chunk was drawn stops the join (the lead\'s ruling FC-28, point 2: the join\'s own call)', async () => {
    const name = 'wider-at-the-join';
    const at = (everyFrames) => fresh(name, { maxMeanDifference: 0.5, everyFrames, ...SECOND });
    await run(at(1));
    const settings = at(1);
    const [one, two] = planOf(settings);
    const read = (chunk) => JSON.parse(readFileSync(rootPath(chunk.record), 'utf8'));
    const widen = (chunk) => { const record = read(chunk); record.proof.every = 30; record.proof.frames = 2; writeFileSync(rootPath(chunk.record), JSON.stringify(record)); };
    expect([read(one).proof.every, read(one).proof.frames, read(two).proof.every, read(two).proof.frames]).toEqual([1, 4, 1, 4]);
    // The second chunk's record says a step of 30: at today's 1 it is drawn again. While it is drawn, the first chunk's
    // record comes to say a step of 30 too. The plan of this run read it as standing; the join asks again and stops.
    widen(two);
    const drawn = [];
    const drawAndWiden = (chunk) => { drawn.push(chunk.id); draw(chunk); widen(one); };
    await expect(run(settings, { draw: drawAndWiden })).rejects.toThrow(/^The film is not joined: chunk s01: its record's proof named 2 of the chunk's 4 frame\(s\) at a step of 30; the step of today \(1\) asks 4, and frame 1 is among them and was not named: it is drawn again\.$/);
    expect(drawn).toEqual(['s02']);
    expect([read(one).proof.every, read(two).proof.every]).toEqual([30, 1]);
    // The same records at a step of 30 today: both cover, nothing is drawn and the film is joined. The step is what stopped it.
    const wide = await run(at(30), { draw: () => { throw new Error('nothing is drawn where every chunk stands'); } });
    expect([wide.drawn, wide.reused]).toEqual([[], ['s01', 's02']]);
  });
});
