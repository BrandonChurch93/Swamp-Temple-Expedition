// Tests of what `npm run film` will rest on (tools/lib/film-core.mjs and film-run.mjs). The frames are made by code,
// 96 by 54, a few a chunk: no test here opens a page, draws the world, reads a take or makes a film. The encode's words
// are the config's own (film.roughCut.encoder, tools.animatic.file) but the filter: the film's names exact rounding, which
// the rough cut's does not (MEASURED in the head of film-core.mjs). Each test with ffmpeg works in a folder of its own
// under out/work/tests/, made by the run and removed by it.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { rootPath } from '../../tools/lib/config.mjs';
import { encodePng } from '../../tools/lib/png.mjs';
import { sha256OfFile } from '../../tools/lib/record.mjs';
import { COLOUR_TAGS, chunkPlan, concatList, diskFault, encodeArgs, encodeFilter, encodeKey, filmSettings, frameDifference, joinArgs, joinFaults, lanes, proofFrames, proofVerdict, readFilter, renderLog, reuse, shotsOf, streamFaults } from '../../tools/lib/film-core.mjs';
import { encodeChunk, fileFrames, finishChunk, framesThere, joinFilm, probeStream, proveChunk, proveJoined, readStanding, runFilm, streamKinds } from '../../tools/lib/film-run.mjs';

const config = JSON.parse(readFileSync(rootPath('config', 'showcase.json'), 'utf8'));
const { threads, aqMode, preset } = config.film.roughCut.encoder;
const filter = 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p';
const { encoder, codec, pixelFormat, colour, plain, start } = config.tools.animatic.file;
const given = (over = {}) => ({
  folder: 'out/work/tests/film-none', fps: 30, width: 96, height: 54, tier: 'rough', quality: 12, processes: 2, freeDiskGb: config.work.freeDiskGb,
  encoder: { threads, aqMode, preset, filter }, file: { encoder, codec, pixelFormat, colour, plain, start },
  proof: { maxMeanDifference: 0.5, everyFrames: 1 }, ...over,
});
const COMMIT = '1'.repeat(40);
const OTHER_COMMIT = '2'.repeat(40);
const take = (letter, from) => ({ sha256: letter.repeat(64), ...(from === undefined ? {} : { from }) });
const cutList = { byFrame: { shots: [{ id: 's01', bar: 1, first: 0, last: 5, frames: 6 }, { id: 's02', bar: 3, first: 6, last: 9, frames: 4 }, { id: 's03', bar: 5, first: 10, last: 17, frames: 8 }] } };
const takes = { s01: take('a'), s02: take('b'), s03: take('c', 40) };
const planOf = (settings, over = {}) => chunkPlan({ shots: shotsOf(cutList), takes, settings, commit: COMMIT, ...over });

// A frame made by code: six upright bands of plain colour, which band each colour lies in turning with the shot, the
// brightness stepping with the frame and rising down the frame, two rows a step. The colours lean one way, reds and greens
// and browns and no blue, so that a frame brought to another matrix reads far off in the mean (colours that balance each
// other would hide it). The rise down the frame is there because a frame of plain colours alone holds the rounding of its
// few colours and no more: MEASURED, such a frame read +0.51 in red at its best.
const COLOURS = [[200, 40, 30], [220, 120, 30], [60, 160, 40], [150, 170, 40], [120, 70, 30], [40, 120, 60]];
const pixelOf = (shot, frame) => (x, y) => COLOURS[(Math.floor(x / 16) + shot) % COLOURS.length].map((v) => Math.max(0, v - frame * 3 + Math.floor(y / 2)));
const frameBytes = (shot, frame, width = 96, height = 54) => { const at = pixelOf(shot, frame); return encodePng(width, height, (x, y) => [...at(x, y), 255]); };
const frameFile = (chunk, i) => rootPath(chunk.framesFolder, `frame-${String(i).padStart(6, '0')}.png`);
function drawer({ leaveOut = null } = {}) {
  const drawn = [];
  const draw = (chunk) => {
    drawn.push(chunk.id);
    mkdirSync(rootPath(chunk.framesFolder), { recursive: true });
    for (let i = 0; i < chunk.frames; i += 1) if (!(leaveOut && leaveOut.id === chunk.id && leaveOut.frame === i)) writeFileSync(frameFile(chunk, i), frameBytes(chunk.index, i));
  };
  return { draw, drawn };
}
const run = (settings, draw, over = {}) => runFilm({ settings, cutList, takes, commit: COMMIT, draw, freeGb: () => 50, when: () => 'Dec 9, 2026, 4:30 PM MT', ...over });
const logOf = (settings) => readFileSync(rootPath(settings.folder, 'render-log.txt'), 'utf8').trim().split('\n');

describe('the settings of a run', () => {
  it('are taken as they are handed in, in the form of the rough cut\'s own', () => {
    const s = filmSettings(given());
    expect(s.file.colour).toEqual({ space: 'bt709', primaries: 'bt709', transfer: 'bt709', range: 'tv' });
    expect(s.encoder.filter).toBe(filter);
    expect(s.processes).toBe(2);
  });

  it('refuse a run that lacks one, and name it', () => {
    expect(() => filmSettings(undefined)).toThrow(/do not hold folder .*fps, width, height, processes/);
    expect(() => filmSettings(given({ proof: { everyFrames: 3 } }))).toThrow(/do not hold proof\.maxMeanDifference$/);
    expect(() => filmSettings(given({ proof: { maxMeanDifference: 0.5 } }))).toThrow(/do not hold proof\.everyFrames$/);
    expect(() => filmSettings(given({ freeDiskGb: 0 }))).toThrow(/do not hold freeDiskGb$/);
    expect(() => filmSettings(given({ tier: '' }))).toThrow(/do not hold tier$/);
    expect(() => filmSettings(given({ width: 95 }))).toThrow(/width and height \(even numbers\)/);
    expect(() => filmSettings(given({ folder: 'cut/film' }))).toThrow(/folder \(under out\/work\/\)/);
    expect(() => filmSettings(given({ file: { encoder, codec, pixelFormat, colour: { space: 'bt709', primaries: 'bt709', range: 'tv' }, plain, start } }))).toThrow(/do not hold file\.colour\.transfer$/);
    expect(() => filmSettings(given({ sound: { encoder: 'aac' } }))).toThrow(/sound\.encoder and sound\.bitrate/);
  });

  it('refuse a filter that brings a frame to another matrix or range than the file is tagged with', () => {
    expect(() => filmSettings(given({ encoder: { threads, aqMode, preset, filter: 'scale=out_color_matrix=bt601:out_range=tv,format=yuv420p' } }))).toThrow(/to the matrix bt601 and the file is tagged bt709: one matrix for all parts/);
    expect(() => filmSettings(given({ encoder: { threads, aqMode, preset, filter: 'format=yuv420p' } }))).toThrow(/to the matrix \(none named\) and the file is tagged bt709/);
    expect(() => filmSettings(given({ encoder: { threads, aqMode, preset, filter: 'scale=out_color_matrix=bt709:out_range=pc,format=yuv420p' } }))).toThrow(/to the range pc and the file is tagged tv/);
  });
});

describe('the shots a film is cut at', () => {
  const shots = (list) => shotsOf({ byFrame: { shots: list } });
  it('are the cut list\'s, by frame, each starting where the one before it ends', () => {
    expect(shotsOf(cutList)).toEqual([{ id: 's01', first: 0, last: 5, frames: 6 }, { id: 's02', first: 6, last: 9, frames: 4 }, { id: 's03', first: 10, last: 17, frames: 8 }]);
  });
  it('refuse a cut list with no shots by frame', () => {
    expect(() => shotsOf({ shots: [] })).toThrow(/holds no shots by frame/);
  });
  it('refuse a gap, a shot shown twice over, a wrong count and a name used twice', () => {
    expect(() => shots([{ id: 'a', first: 0, last: 5, frames: 6 }, { id: 'b', first: 7, last: 9, frames: 3 }])).toThrow(/shot b starts on frame 7, and the shot before it ends on frame 5/);
    expect(() => shots([{ id: 'a', first: 0, last: 5, frames: 6 }, { id: 'b', first: 5, last: 9, frames: 5 }])).toThrow(/shot b starts on frame 5, and the shot before it ends on frame 5/);
    expect(() => shots([{ id: 'a', first: 1, last: 5, frames: 5 }])).toThrow(/shot a starts on frame 1/);
    expect(() => shots([{ id: 'a', first: 0, last: 5, frames: 5 }])).toThrow(/shot a: its frames \(5\) are not its last frame less its first, and one/);
    expect(() => shots([{ id: 'a', first: 0, last: 5, frames: 6 }, { id: 'a', first: 6, last: 9, frames: 4 }])).toThrow(/holds the shot a twice/);
    expect(() => shots([{ id: '../a', first: 0, last: 5, frames: 6 }])).toThrow(/no id a file can carry/);
  });
});

describe('a chunk and its key', () => {
  const settings = filmSettings(given());
  const plan = planOf(settings);
  it('is one a shot, cut at its boundaries, with its files in the film\'s folder', () => {
    expect(plan.map((c) => [c.id, c.first, c.last, c.frames])).toEqual([['s01', 0, 5, 6], ['s02', 6, 9, 4], ['s03', 10, 17, 8]]);
    expect(plan[1].file).toBe('out/work/tests/film-none/chunks/s02.mp4');
    expect(plan[1].record).toBe('out/work/tests/film-none/chunks/s02.json');
    expect(plan[1].framesFolder).toBe('out/work/tests/film-none/frames/s02');
    expect(plan[2].parts).toEqual({ take: 'c'.repeat(64), from: 40, frames: 8, tier: 'rough', width: 96, height: 54, commit: COMMIT, encode: encodeKey(settings) });
  });
  it('keeps its key where nothing changed', () => {
    expect(planOf(filmSettings(given())).map((c) => c.key)).toEqual(plan.map((c) => c.key));
    expect(new Set(plan.map((c) => c.key)).size).toBe(3);
  });
  it('gets another key with another take, tier, size or commit, as the kit names them', () => {
    const moved = (again) => again.map((c, i) => c.key !== plan[i].key);
    expect(moved(planOf(settings, { takes: { ...takes, s02: take('d') } }))).toEqual([false, true, false]);
    expect(moved(planOf(filmSettings(given({ tier: 'preview' }))))).toEqual([true, true, true]);
    expect(moved(planOf(filmSettings(given({ width: 128, height: 72 }))))).toEqual([true, true, true]);
    expect(moved(planOf(settings, { commit: OTHER_COMMIT }))).toEqual([true, true, true]);
  });
  it('gets another key with other frames of its take or another encode', () => {
    const moved = (again) => again.map((c, i) => c.key !== plan[i].key);
    expect(moved(planOf(settings, { takes: { ...takes, s03: take('c', 41) } }))).toEqual([false, false, true]);
    expect(moved(planOf(filmSettings(given({ quality: 14 }))))).toEqual([true, true, true]);
    expect(moved(planOf(filmSettings(given({ fps: 60 }))))).toEqual([true, true, true]);
  });
  it('keeps its key where only the folder, the lanes, the disk rule or the proof\'s step changed', () => {
    expect(planOf(filmSettings(given({ folder: 'out/work/tests/film-other', processes: 1, freeDiskGb: 20, proof: { maxMeanDifference: 0.5, everyFrames: 2 } }))).map((c) => c.key)).toEqual(plan.map((c) => c.key));
  });
  it('is refused without a whole commit, and where a shot has no take', () => {
    expect(() => planOf(settings, { commit: '1234567' })).toThrow(/give the whole commit, 40 characters/);
    expect(() => planOf(settings, { takes: { s01: take('a'), s03: { sha256: 'short' } } })).toThrow(/2 of the 3 shots have no take .*: s02, s03/);
    expect(() => planOf(settings, { takes: { ...takes, s01: take('a', -1) } })).toThrow(/1 of the 3 shots have no take .*: s01/);
  });
});

describe('which chunks stand and which are drawn', () => {
  const settings = filmSettings(given());
  const plan = planOf(settings);
  const recordOf = (c, over = {}) => ({ id: c.id, key: c.key, parts: c.parts, file: c.file, sha256: `${c.id}-bytes`, frames: c.frames, proof: { pass: true }, ...over });
  const records = Object.fromEntries(plan.map((c) => [c.id, recordOf(c)]));
  const files = Object.fromEntries(plan.map((c) => [c.file, `${c.id}-bytes`]));
  const why = (got) => got.map((c) => (c.reused ? 'reused' : c.why));

  it('reuses a chunk whose key has not changed, whose file is its record\'s and whose proof passed', () => {
    expect(why(reuse({ chunks: plan, records, files }))).toEqual(['reused', 'reused', 'reused']);
    expect(joinFaults({ chunks: plan, records, files })).toEqual([]);
  });
  it('draws a chunk with no record, no file, another file or no proof that passed, and says which', () => {
    expect(why(reuse({ chunks: plan }))).toEqual(Array(3).fill('it has no record: it was never encoded and proven'));
    const { [plan[1].file]: gone, ...rest } = files;
    expect(gone).toBe('s02-bytes');
    expect(why(reuse({ chunks: plan, records, files: rest }))).toEqual(['reused', 'its file is not there', 'reused']);
    expect(why(reuse({ chunks: plan, records, files: { ...files, [plan[0].file]: 'other-bytes' } }))).toEqual(['its file is not the one its record names (sha256)', 'reused', 'reused']);
    expect(why(reuse({ chunks: plan, records: { ...records, s03: recordOf(plan[2], { proof: { pass: false } }) }, files }))).toEqual(['reused', 'reused', 'its record holds no proof that passed']);
    expect(why(reuse({ chunks: plan, records: { ...records, s03: recordOf(plan[2], { proof: undefined }) }, files }))).toEqual(['reused', 'reused', 'its record holds no proof that passed']);
    expect(why(reuse({ chunks: plan, records: { ...records, s01: recordOf(plan[0], { frames: 5 }) }, files }))).toEqual(['its record is of another file or another count of frames', 'reused', 'reused']);
  });
  it('draws a chunk whose key has changed, and names what moved', () => {
    const now = (over, s = settings) => why(reuse({ chunks: planOf(s, over), records, files }));
    expect(now({ takes: { ...takes, s02: take('d') } })).toEqual(['reused', 'its key has changed: its take', 'reused']);
    expect(now({ commit: OTHER_COMMIT })).toEqual(Array(3).fill('its key has changed: the commit of the code that draws it'));
    expect(now({}, filmSettings(given({ tier: 'preview' })))).toEqual(Array(3).fill('its key has changed: its tier'));
    expect(now({}, filmSettings(given({ width: 128, height: 72 })))).toEqual(Array(3).fill('its key has changed: its size, the settings of the encode'));
    expect(now({ takes: { ...takes, s03: take('c', 41) } })).toEqual(['reused', 'reused', 'its key has changed: the frame of the take it starts on']);
  });
  it('lets no chunk into the join that would be drawn again', () => {
    expect(joinFaults({ chunks: plan, records: { s01: records.s01, s03: records.s03 }, files })).toEqual(['chunk s02: it has no record: it was never encoded and proven']);
  });
  it('names the chunks reused and the chunks drawn in the render log', () => {
    const got = reuse({ chunks: planOf(settings, { takes: { ...takes, s02: take('d') } }), records, files });
    expect(renderLog({ plan: got, settings, commit: COMMIT, when: 'Dec 9, 2026, 4:30 PM MT' })).toEqual([
      `Dec 9, 2026, 4:30 PM MT: the film in 3 chunk(s), 18 frames, tier rough, 96x54 at 30 a second, commit ${COMMIT}`,
      '  reused (2 chunk(s), 14 frames): s01, s03',
      '  drawn (1 chunk(s), 4 frames): s02 (its key has changed: its take)',
    ]);
  });
});

describe('the lanes chunks are drawn in', () => {
  const chunks = [8, 3, 5, 2, 7, 1].map((frames, index) => ({ id: `c${index}`, index, frames }));
  it('are never more than the render processes of one machine', () => {
    expect(lanes(chunks, 2)).toHaveLength(2);
    expect(lanes(chunks, 1)).toHaveLength(1);
    expect(lanes(chunks.slice(0, 2), 4)).toHaveLength(2);
    expect(lanes([], 2)).toEqual([]);
  });
  it('hold every chunk once, each lane in the order of the film, the frames spread evenly', () => {
    const got = lanes(chunks, 2);
    expect(got.flatMap((l) => l.chunks.map((c) => c.id)).sort()).toEqual(['c0', 'c1', 'c2', 'c3', 'c4', 'c5']);
    for (const lane of got) expect(lane.chunks.map((c) => c.index)).toEqual([...lane.chunks.map((c) => c.index)].sort((a, b) => a - b));
    expect(got.map((l) => l.frames)).toEqual([13, 13]);
  });
  it('refuse a count that is no whole number above 0', () => {
    expect(() => lanes(chunks, 0)).toThrow(/work\.renderProcessesPerMachine/);
  });
});

describe('the words ffmpeg is started with', () => {
  const settings = filmSettings(given());
  const a = encodeArgs({ settings, frames: '/f/a/frame-%06d.png', to: '/c/a.mp4' });
  it('are the same for every chunk but the two paths', () => {
    const b = encodeArgs({ settings, frames: '/f/b/frame-%06d.png', to: '/c/b.mp4' });
    expect(b.map((word) => word.replace('/f/b/', '/f/a/').replace('/c/b.mp4', '/c/a.mp4'))).toEqual(a);
  });
  it('bring every frame to the one matrix and write the four colour tags', () => {
    const after = (word) => a[a.indexOf(word) + 1];
    expect(after('-vf')).toBe(`${filter},setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv`);
    expect(encodeFilter(settings)).toBe(after('-vf'));
    expect([after('-colorspace'), after('-color_primaries'), after('-color_trc'), after('-color_range')]).toEqual(['bt709', 'bt709', 'bt709', 'tv']);
    expect([after('-c:v'), after('-pix_fmt'), after('-framerate'), after('-crf'), after('-preset')]).toEqual(['libx264', 'yuv420p', '30', '12', preset]);
    expect(a).toContain('-an');
  });
  it('join by copying the picture, with no word of an encode', () => {
    const j = joinArgs({ settings, list: '/x/join.txt', to: '/x/film.mp4' });
    expect(j.slice(j.indexOf('-c:v'), j.indexOf('-c:v') + 2)).toEqual(['-c:v', 'copy']);
    for (const word of ['-vf', '-crf', '-preset', '-pix_fmt', '-colorspace', '-x264-params', '-c:a']) expect(j).not.toContain(word);
    expect(j).toContain('-an');
    expect(j.slice(j.indexOf('-movflags'), j.indexOf('-movflags') + 2)).toEqual(['-movflags', start]);
  });
  it('add the sound at the join, and only where the settings name its encoder', () => {
    const withSound = filmSettings(given({ sound: { encoder: 'aac', bitrate: '192k' } }));
    const j = joinArgs({ settings: withSound, list: '/x/join.txt', to: '/x/film.mp4', sound: '/x/mix.wav' });
    expect(j.slice(j.indexOf('-map'))).toEqual(expect.arrayContaining(['-map', '0:v:0', '1:a:0', '-c:a', 'aac', '-b:a', '192k', '-c:v', 'copy']));
    expect(j).not.toContain('-an');
    expect(() => joinArgs({ settings, list: '/x/join.txt', to: '/x/film.mp4', sound: '/x/mix.wav' })).toThrow(/the settings name no encoder and bitrate for it/);
  });
  it('list the chunks for the join in the order of the film', () => {
    expect(concatList(['/x/chunks/s01.mp4', '/x/it\'s/s02.mp4'])).toBe('ffconcat version 1.0\nfile \'/x/chunks/s01.mp4\'\nfile \'/x/it\'\\\'\'s/s02.mp4\'\n');
    expect(() => concatList([])).toThrow(/no chunk to join/);
  });
  it('read a file back by the one matrix and range, whatever it says of itself', () => {
    expect(readFilter(settings)).toBe('scale=in_color_matrix=bt709:in_range=tv:flags=accurate_rnd+full_chroma_int,format=rgb24');
  });
});

describe('what a chunk\'s stream must read', () => {
  const settings = filmSettings(given());
  const right = { codec_name: 'h264', pix_fmt: 'yuv420p', width: 96, height: 54, r_frame_rate: '30/1', nb_read_frames: '6', color_space: 'bt709', color_primaries: 'bt709', color_transfer: 'bt709', color_range: 'tv' };
  it('passes a stream that is as the settings say', () => {
    expect(streamFaults({ stream: right, settings, frames: 6 })).toEqual([]);
  });
  it.each(COLOUR_TAGS.map(([name]) => name))('fails a chunk whose tag %s is not written', (name) => {
    const { [name]: gone, ...rest } = right;
    expect(gone).toBeDefined();
    expect(streamFaults({ stream: rest, settings, frames: 6 })).toEqual([`the tag ${name} is not written (it is to read ${right[name]})`]);
    expect(streamFaults({ stream: { ...right, [name]: 'unknown' }, settings, frames: 6 })).toEqual([`the tag ${name} is not written (it is to read ${right[name]})`]);
  });
  it('fails a chunk tagged otherwise than the one matrix', () => {
    expect(streamFaults({ stream: { ...right, color_space: 'smpte170m' }, settings, frames: 6 })).toEqual(['the tag color_space reads smpte170m and is to read bt709']);
    expect(streamFaults({ stream: { ...right, color_range: 'pc' }, settings, frames: 6 })).toEqual(['the tag color_range reads pc and is to read tv']);
    expect(streamFaults({ stream: { ...right, color_transfer: 'iec61966-2-1' }, settings, frames: 6 })).toEqual(['the tag color_transfer reads iec61966-2-1 and is to read bt709']);
  });
  it('fails another codec, pixel format, size, rate or count of frames', () => {
    expect(streamFaults({ stream: { ...right, codec_name: 'hevc' }, settings, frames: 6 })).toEqual(['codec_name reads hevc and is to read h264']);
    expect(streamFaults({ stream: { ...right, pix_fmt: 'yuv444p' }, settings, frames: 6 })).toEqual(['pix_fmt reads yuv444p and is to read yuv420p']);
    expect(streamFaults({ stream: { ...right, width: 128 }, settings, frames: 6 })).toEqual(['width reads 128 and is to read 96']);
    expect(streamFaults({ stream: { ...right, r_frame_rate: '15/1' }, settings, frames: 6 })).toEqual(['r_frame_rate reads 15/1 and is to read 30/1']);
    expect(streamFaults({ stream: right, settings, frames: 7 })).toEqual(['it holds 6 frames and is to hold 7']);
    expect(streamFaults({ stream: null, settings, frames: 6 })).toHaveLength(10);
  });
});

describe('the proof of colour', () => {
  it('reads the first frame, the last and every so-many-th between', () => {
    expect(proofFrames(8, 3)).toEqual([0, 3, 6, 7]);
    expect(proofFrames(4, 1)).toEqual([0, 1, 2, 3]);
    expect(proofFrames(1, 3)).toEqual([0]);
    expect(proofFrames(4, 100)).toEqual([0, 3]);
    expect(() => proofFrames(0, 3)).toThrow(/whole count of frames above 0/);
  });
  it('gives the signed mean of each channel, the first frame less the second', () => {
    const a = Uint8Array.from([10, 20, 30, 12, 20, 26]);
    const b = Uint8Array.from([9, 20, 33, 9, 20, 33]);
    expect(frameDifference(a, b)).toEqual({ mean: [2, 0, -5], meanAbsolute: 14 / 6 });
    expect(frameDifference(b, a).mean).toEqual([-2, 0, 5]);
    expect(() => frameDifference(a, b.subarray(0, 3))).toThrow(/two frames of the same size/);
  });
  it('passes at the limit and stops beyond it, on either side, naming the frame and the channel', () => {
    const frames = (value) => [{ frame: 0, mean: [0.1, -0.2, 0.05] }, { frame: 3, mean: [0.1, value, 0.3] }];
    expect(proofVerdict({ frames: frames(0.5), limit: 0.5 })).toMatchObject({ pass: true, worst: { frame: 3, channel: 'G', value: 0.5 } });
    expect(proofVerdict({ frames: frames(0.51), limit: 0.5 })).toMatchObject({ pass: false, worst: { frame: 3, channel: 'G', value: 0.51 }, why: 'frame 3: G lies +0.51 from the drawn frame, beyond 0.5 of 255' });
    expect(proofVerdict({ frames: frames(-1.15), limit: 0.5 })).toMatchObject({ pass: false, why: 'frame 3: G lies -1.15 from the drawn frame, beyond 0.5 of 255' });
  });
  it('is no proof where no frame was read or a figure is no number', () => {
    expect(proofVerdict({ frames: [], limit: 0.5 })).toMatchObject({ pass: false, why: 'no frame was proven' });
    expect(proofVerdict({ frames: [{ frame: 0, mean: [0, NaN, 0] }, { frame: 1, mean: [0, 0, 0] }], limit: 0.5 }).pass).toBe(false);
    expect(() => proofVerdict({ frames: [], limit: undefined })).toThrow(/held to a limit/);
  });
});

describe('the disk rule', () => {
  it('lets a run go where the room is there and refuses it where it is not or cannot be read', () => {
    expect(diskFault({ freeGb: 10, needGb: 10 })).toBeNull();
    expect(diskFault({ freeGb: 9.9, needGb: 10 })).toBe('free disk is 9.9 GB and a render needs 10 GB (work.freeDiskGb): nothing is drawn');
    expect(diskFault({ freeGb: null, needGb: 10 })).toMatch(/could not be read/);
    expect(diskFault({ freeGb: 50, needGb: undefined })).toMatch(/hold no free disk a render needs/);
  });
});

describe('a film of frames made by code', () => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true }); // A clean copy has no such folder: it is made with its parents before the scratch folder below.
  const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'film-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  const fresh = (name, over = {}) => filmSettings(given({ folder: `out/work/tests/${basename(scratch)}/${name}`, ...over }));
  const there = (file) => existsSync(rootPath(file));

  describe('a whole run, and the runs after it', () => {
    const settings = fresh('whole');
    const first = drawer();
    let got;
    beforeAll(async () => { got = await run(settings, first.draw); });

    it('draws every chunk once, encodes it, proves it and joins the film', () => {
      expect([...first.drawn].sort()).toEqual(['s01', 's02', 's03']);
      expect(got.drawn).toEqual(['s01', 's02', 's03']);
      expect(got.reused).toEqual([]);
      expect(got.film).toMatchObject({ file: `${settings.folder}/film.mp4`, frames: 18, seconds: 0.6, commit: COMMIT, proof: { pass: true, against: 'its chunks' }, streams: [{ kind: 'video', codec: 'h264' }] });
      expect(got.film.sha256).toBe(sha256OfFile(rootPath(settings.folder, 'film.mp4')));
      expect(JSON.parse(readFileSync(rootPath(settings.folder, 'film.json'), 'utf8'))).toEqual(got.film);
    });
    it('writes the four colour tags of the one matrix into every chunk and into the film', () => {
      const want = { codec_name: 'h264', pix_fmt: 'yuv420p', width: 96, height: 54, r_frame_rate: '30/1', color_space: 'bt709', color_primaries: 'bt709', color_transfer: 'bt709', color_range: 'tv' };
      for (const chunk of planOf(settings)) expect(probeStream(chunk.file)).toMatchObject({ ...want, nb_read_frames: String(chunk.frames) });
      expect(probeStream(`${settings.folder}/film.mp4`)).toMatchObject({ ...want, nb_read_frames: '18' });
    });
    it('holds every chunk within the limit of its frames as drawn, by its record', () => {
      for (const chunk of planOf(settings)) {
        const record = JSON.parse(readFileSync(rootPath(chunk.record), 'utf8'));
        expect(record).toMatchObject({ id: chunk.id, key: chunk.key, file: chunk.file, frames: chunk.frames, proof: { pass: true, limit: 0.5, against: 'the frames as drawn' } });
        expect(Math.abs(record.proof.worst.value)).toBeLessThanOrEqual(0.5);
        expect(record.sha256).toBe(sha256OfFile(rootPath(chunk.file)));
      }
    });
    it('reads back, by the one matrix, the colours that were drawn', () => {
      const plan = planOf(settings);
      const [frame] = fileFrames(plan[1].file, settings, [2]);
      const at = (x, y) => [...frame.subarray((y * 96 + x) * 3, (y * 96 + x) * 3 + 3)];
      const want = pixelOf(1, 2);
      for (const x of [8, 24, 40, 56, 72, 88]) at(x, 27).forEach((value, c) => expect(Math.abs(value - want(x, 27)[c])).toBeLessThanOrEqual(3));
    });
    it('copies the picture at the join: every frame of the film is its chunk\'s own, to the byte', () => {
      const plan = planOf(settings);
      const all = (file, count) => fileFrames(file, settings, Array.from({ length: count }, (_, i) => i));
      const film = all(`${settings.folder}/film.mp4`, 18);
      for (const chunk of plan) all(chunk.file, chunk.frames).forEach((own, i) => expect(frameDifference(film[chunk.first + i], own).meanAbsolute).toBe(0));
    });
    it('deletes the frames of a chunk once it is encoded and proven', () => {
      for (const chunk of planOf(settings)) { expect(there(chunk.framesFolder)).toBe(false); expect(there(chunk.file)).toBe(true); }
    });
    it('names in the render log what it drew', () => {
      expect(logOf(settings)).toEqual([
        `Dec 9, 2026, 4:30 PM MT: the film in 3 chunk(s), 18 frames, tier rough, 96x54 at 30 a second, commit ${COMMIT}`,
        '  reused (0 chunk(s), 0 frames): none',
        '  drawn (3 chunk(s), 18 frames): s01 (it has no record: it was never encoded and proven); s02 (it has no record: it was never encoded and proven); s03 (it has no record: it was never encoded and proven)',
      ]);
    });

    it('draws nothing again where nothing changed, and gives the same film', async () => {
      const again = drawer();
      const second = await run(settings, again.draw);
      expect(again.drawn).toEqual([]);
      expect(second.reused).toEqual(['s01', 's02', 's03']);
      expect(second.film.sha256).toBe(got.film.sha256);
      expect(logOf(settings).slice(-2)).toEqual(['  reused (3 chunk(s), 18 frames): s01, s02, s03', '  drawn (0 chunk(s), 0 frames): none']);
    });
    it('draws only the chunk whose take changed', async () => {
      const again = drawer();
      const third = await run(settings, again.draw, { takes: { ...takes, s02: take('d') } });
      expect(again.drawn).toEqual(['s02']);
      expect(third.reused).toEqual(['s01', 's03']);
      expect(logOf(settings).slice(-2)).toEqual(['  reused (2 chunk(s), 14 frames): s01, s03', '  drawn (1 chunk(s), 4 frames): s02 (its key has changed: its take)']);
    });
    it('draws again a chunk whose file is no longer the one its record names, and one whose record is gone', async () => {
      const plan = planOf(settings, { takes: { ...takes, s02: take('d') } });
      writeFileSync(rootPath(plan[0].file), Buffer.concat([readFileSync(rootPath(plan[0].file)), Buffer.from([0])]));
      writeFileSync(rootPath(plan[2].record), 'not a record');
      const again = drawer();
      const fourth = await run(settings, again.draw, { takes: { ...takes, s02: take('d') } });
      expect([...again.drawn].sort()).toEqual(['s01', 's03']);
      expect(fourth.reused).toEqual(['s02']);
      expect(logOf(settings).slice(-1)).toEqual(['  drawn (2 chunk(s), 14 frames): s01 (its file is not the one its record names (sha256)); s03 (it has no record: it was never encoded and proven)']);
    });
    it('draws every chunk again on another commit of the code that draws', async () => {
      const again = drawer();
      const fifth = await run(settings, again.draw, { commit: OTHER_COMMIT });
      expect([...again.drawn].sort()).toEqual(['s01', 's02', 's03']);
      expect(fifth.reused).toEqual([]);
      expect(fifth.film.commit).toBe(OTHER_COMMIT);
    });
  });

  describe('a chunk that is not as drawn', () => {
    const prepared = (name) => {
      const settings = fresh(name);
      const plan = planOf(settings);
      drawer().draw(plan[0]);
      return { settings, plan, chunk: plan[0] };
    };

    it('is caught where its frames were brought to BT.601 and the file is tagged BT.709', () => {
      const { settings, plan, chunk } = prepared('as601');
      const as601 = (given_) => encodeArgs(given_).map((word) => word.replace('out_color_matrix=bt709', 'out_color_matrix=bt601'));
      expect(as601({ settings, frames: 'f', to: 't' })).not.toEqual(encodeArgs({ settings, frames: 'f', to: 't' }));
      expect(() => finishChunk({ settings, chunk, args: as601 })).toThrow(/chunk s01 does not enter the join: frame \d+: [RGB] lies [+-]\d+\.\d\d from the drawn frame, beyond 0\.5 of 255\. Its frames stay in /);
      expect(streamFaults({ stream: probeStream(chunk.file), settings, frames: chunk.frames })).toEqual([]);
      const proof = proveChunk({ settings, chunk });
      expect(proof.pass).toBe(false);
      expect(Math.abs(proof.worst.value)).toBeGreaterThan(1);
      expect(framesThere(chunk)).toHaveLength(6);
      expect(there(chunk.record)).toBe(false);
      expect(joinFaults({ chunks: plan, ...readStanding(plan) })[0]).toBe('chunk s01: it has no record: it was never encoded and proven');
    });
    it('is caught where a colour tag was not written', () => {
      const { settings, chunk } = prepared('untagged');
      const untagged = (given_) => encodeArgs(given_).map((word) => word.replace(/,setparams=.*$/, ''));
      expect(untagged({ settings, frames: 'f', to: 't' })).toContain(filter);
      expect(() => finishChunk({ settings, chunk, args: untagged })).toThrow(/chunk s01 does not enter the join: the tag color_primaries is not written \(it is to read bt709\); the tag color_transfer is not written \(it is to read bt709\)\. Its frames stay in /);
      expect(framesThere(chunk)).toHaveLength(6);
      expect(there(chunk.record)).toBe(false);
    });
    it('is caught where a drawn frame is missing: nothing is encoded', () => {
      const settings = fresh('short');
      const short = drawer({ leaveOut: { id: 's02', frame: 2 } });
      return expect(run(settings, short.draw, { settings: { ...settings, processes: 1 } })).rejects.toThrow(/chunk s02: 3 drawn frame\(s\) lie in .*frames\/s02 and the chunk holds 4 .*nothing was encoded/).then(() => {
        const plan = planOf(settings);
        expect(there(plan[1].file)).toBe(false);
        expect(there(`${settings.folder}/film.mp4`)).toBe(false);
        expect(there(plan[0].record)).toBe(true);
      });
    });
    it('passes as it is drawn, by the same steps', () => {
      const { settings, chunk } = prepared('right');
      const record = finishChunk({ settings, chunk });
      expect(record.proof.pass).toBe(true);
      expect(framesThere(chunk)).toHaveLength(0);
      expect(there(chunk.record)).toBe(true);
    });
  });

  describe('the join', () => {
    it('is caught where the chunks were joined in another order', async () => {
      const settings = fresh('order');
      await run(settings, drawer().draw);
      const plan = planOf(settings);
      expect(proveJoined({ settings, plan, file: `${settings.folder}/film.mp4` })).toMatchObject({ pass: true, worst: { value: 0 } });
      const turned = [plan[2], plan[1], plan[0]];
      joinFilm({ settings, plan: turned, to: `${settings.folder}/turned.mp4` });
      expect(streamFaults({ stream: probeStream(`${settings.folder}/turned.mp4`), settings, frames: 18 })).toEqual([]);
      const proof = proveJoined({ settings, plan, file: `${settings.folder}/turned.mp4` });
      expect(proof.pass).toBe(false);
      expect(proof.why).toMatch(/^frame \d+: [RGB] lies [+-]\d+\.\d\d from the chunk's own frame, beyond 0\.5 of 255$/);
    });
    it('adds the sound and still copies the picture', async () => {
      const settings = fresh('sound', { sound: { encoder: 'aac', bitrate: '96k' } });
      // A second of a plain tone, made by code: 16-bit, one channel, 48,000 a second.
      const rate = 48000; const samples = Buffer.alloc(rate * 2);
      for (let i = 0; i < rate; i += 1) samples.writeInt16LE(Math.round(8000 * Math.sin((2 * Math.PI * 440 * i) / rate)), i * 2);
      const head = Buffer.alloc(44); head.write('RIFF', 0); head.writeUInt32LE(36 + samples.length, 4); head.write('WAVEfmt ', 8); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22); head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34); head.write('data', 36); head.writeUInt32LE(samples.length, 40);
      mkdirSync(rootPath(settings.folder), { recursive: true });
      writeFileSync(rootPath(settings.folder, 'tone.wav'), Buffer.concat([head, samples]));
      const got = await run(settings, drawer().draw, { sound: join(settings.folder, 'tone.wav') });
      expect(streamKinds(got.film.file)).toEqual([{ kind: 'video', codec: 'h264' }, { kind: 'audio', codec: 'aac' }]);
      expect(got.film.proof).toMatchObject({ pass: true, worst: { value: 0 } });
      for (const chunk of planOf(settings)) expect(streamKinds(chunk.file)).toEqual([{ kind: 'video', codec: 'h264' }]);
    });
  });

  describe('the rules of a run', () => {
    it('draws nothing where the free disk is under the rule', async () => {
      const settings = fresh('disk');
      const none = drawer();
      await expect(run(settings, none.draw, { freeGb: () => 1.6 })).rejects.toThrow(`Free disk is 1.6 GB and a render needs ${config.work.freeDiskGb} GB (work.freeDiskGb): nothing is drawn.`);
      expect(none.drawn).toEqual([]);
      expect(there(settings.folder)).toBe(false);
    });
    it('stops between chunks where the disk runs under the rule', async () => {
      const settings = fresh('disk-later', { processes: 1 });
      const some = drawer();
      let asked = 0;
      await expect(run(settings, some.draw, { freeGb: () => { asked += 1; return asked > 2 ? 2 : 50; } })).rejects.toThrow(/Free disk is 2\.0 GB/);
      expect(some.drawn).toEqual(['s01']);
      expect(there(`${settings.folder}/film.mp4`)).toBe(false);
    });
    it('draws in no more lanes at once than the render processes of one machine', async () => {
      for (const processes of [1, 2]) {
        const settings = fresh(`lanes-${processes}`, { processes });
        const inner = drawer();
        let open = 0; let most = 0;
        const draw = async (chunk) => { open += 1; most = Math.max(most, open); await new Promise((done) => { setImmediate(done); }); inner.draw(chunk); await new Promise((done) => { setImmediate(done); }); open -= 1; };
        const got = await run(settings, draw);
        expect(most).toBe(processes);
        expect(got.film.frames).toBe(18);
      }
    });
  });

  it('gives no film and writes no record of one where the joined file is not as its chunks are', async () => {
    const settings = fresh('wrong-join');
    // A join that puts the chunks in another order: the stream reads as it should, the frames are not the chunks' own.
    const turned = (given_) => joinFilm({ ...given_, plan: [...given_.plan].reverse() });
    await expect(run(settings, drawer().draw, { join: turned })).rejects.toThrow(/The joined film is not as its chunks are: frame \d+: [RGB] lies [+-]\d+\.\d\d from the chunk's own frame, beyond 0\.5 of 255/);
    expect(there(`${settings.folder}/film.json`)).toBe(false);
    // The chunks stand, each with its record: the next run draws nothing and joins them as they are.
    const again = drawer();
    const got = await run(settings, again.draw);
    expect(again.drawn).toEqual([]);
    expect(got.reused).toEqual(['s01', 's02', 's03']);
    expect(got.film.proof).toMatchObject({ pass: true, against: 'its chunks' });
  });

  it('encodes a chunk by the words it is handed and by no others', () => {
    const settings = fresh('words');
    const chunk = planOf(settings)[1];
    drawer().draw(chunk);
    let seen = null;
    encodeChunk({ settings, chunk, args: (given_) => { seen = given_; return encodeArgs(given_); } });
    expect(seen).toEqual({ settings, frames: rootPath(chunk.framesFolder, 'frame-%06d.png'), to: rootPath(chunk.file) });
    expect(probeStream(chunk.file).nb_read_frames).toBe('4');
  });
});
