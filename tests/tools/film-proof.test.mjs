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
import { chunkPlan, encodeArgs, filmSettings, frameDifference, joinFaults, partDifference, partVerdict, reuse, secondProof, shotsOf } from '../../tools/lib/film-core.mjs';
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
});
