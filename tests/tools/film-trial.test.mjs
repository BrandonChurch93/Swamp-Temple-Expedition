// Tests of the trial of the film's drawer (tools/film-trial.mjs): what it refuses of its flags, the folder it writes
// under, and the quality it encodes with, a key of the trial's own (the lead's ruling FC-15 of Dec 14, 2026, point 3).
// No browser is started, no world is drawn and no picture is opened: the functions are asked by hand, the tree's
// config is read as it stands, and the frames of the cases with ffmpeg are made by code, 96 by 54, in a folder of
// their own under out/work/tests/, made by the run and removed by it.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { filmRunSettings } from '../../tools/lib/film-command.mjs';
import { chunkPlan, encodeArgs, proofFrames } from '../../tools/lib/film-core.mjs';
import { finishChunk } from '../../tools/lib/film-run.mjs';
import { encodePng } from '../../tools/lib/png.mjs';
import { pageMemoryGb } from '../../tools/lib/page-memory.mjs';
import { TRIAL_FOLDER, TRIAL_FRAME_SECONDS_AT, TRIAL_PROOF_EVERY, TRIAL_QUALITY_AT, TRIAL_WORDS, trialConfig, trialFaults, trialFrameSeconds, trialLanes, trialQuality } from '../../tools/film-trial.mjs';
import { TRIAL_OPEN_SECONDS_AT, trialOpenSeconds } from '../../tools/film-trial.mjs';

const real = readConfig();
const FLAGS = { tier: 'rough', cut: 'out/work/film/trial/made-up/MADE-UP.cut.json', takes: 'out/work/film/trial/made-up/MADE-UP.takes.json' };

describe('the quality of the trial, a key of its own', () => {
  it('reads the trial\'s own key and nothing else, and refuses in words where it names no number', () => {
    expect(TRIAL_QUALITY_AT).toBe('tools.film.trial.quality');
    expect(trialQuality({ tools: { film: { trial: { quality: 17 } } }, film: { roughCut: { quality: 29 } } })).toBe(17);
    for (const none of [{}, { tools: { film: {} } }, { tools: { film: { trial: {} } } }, { tools: { film: { trial: { quality: null } } } }, { tools: { film: { trial: { quality: '14' } } } }, { tools: { film: { trial: { quality: NaN } } } }]) {
      expect(() => trialQuality({ ...none, film: { roughCut: { quality: 29 } } })).toThrow(/tools\.film\.trial\.quality holds no number: the trial encodes with a quality of its own, read there and nowhere else/);
    }
  });

  it('hands the command a copy whose preview-size quality is the trial\'s own, under the folder named trial, and changes nothing of the config it was handed', () => {
    const before = JSON.stringify(real);
    const made = trialConfig(real);
    expect(JSON.stringify(real)).toBe(before);
    expect(made.tools.film.previewQuality).toBe(real.tools.film.trial.quality);
    expect(made.tools.film.folder).toBe(`${real.tools.film.folder}/${TRIAL_FOLDER}`);
    // Nothing else of the copy differs: put the three back (the quality, the folder, the step of the proof) and it is the config.
    const back = { ...made, tools: { ...made.tools, film: { ...made.tools.film, previewQuality: real.tools.film.previewQuality, folder: real.tools.film.folder, proof: { ...made.tools.film.proof, everyFrames: real.tools.film.proof.everyFrames } } } };
    expect(JSON.stringify(back)).toBe(before);
    // The film command, handed the copy, encodes a preview-size run at the trial's number and writes under the trial folder.
    for (const tier of ['rough', 'preview']) {
      const settings = filmRunSettings({ config: made, tier });
      expect(settings.quality).toBe(real.tools.film.trial.quality);
      expect(settings.folder).toBe(`${real.tools.film.folder}/${TRIAL_FOLDER}/${tier}`);
    }
    // Handed the config itself, the command reads the number of its own key (tools.film.previewQuality): the trial's key is the trial's alone.
    expect(filmRunSettings({ config: real, tier: 'rough' }).quality).toBe(real.tools.film.previewQuality);
    // The film tier stays refused while the film's own quality is unset, in the copy as in the config.
    expect(() => filmRunSettings({ config: made, tier: 'film' })).toThrow(/tools\.film\.quality is not named/);
  });

  // The lead's rulings FC-39 of Dec 14, 2026, row 6, and FC-41, row 3: the trial's own key holds a quality, above 0 and at most 51.
  it('takes a quality above 0 and at most 51, a fraction among them, and refuses every other number in words that name the trial\'s own key, the value and the range', () => {
    const of = (quality) => ({ tools: { film: { quality: -1, previewQuality: 60, trial: { quality } } }, film: { roughCut: { quality: 29 } } });
    for (const value of [51, 50.999, 14.5, 1, 0.001, Number.MIN_VALUE]) expect(trialQuality(of(value)), `${value}`).toBe(value);
    for (const [value, said] of [[0, '0'], [-0.001, '-0.001'], [-1, '-1'], [51.001, '51.001'], [52, '52'], [1000, '1000']]) {
      expect(() => trialQuality(of(value)), said).toThrow(new Error(`tools.film.trial.quality is ${said}: a quality is a number above 0 and at most 51, a fraction taken, and nothing is drawn or encoded with another`));
    }
    // Where the key holds no number, its kept refusal speaks and not the new one.
    for (const none of [null, '14', NaN, Infinity]) expect(() => trialQuality(of(none)), String(none)).toThrow(/^tools\.film\.trial\.quality holds no number: /);
    // The number of the tree today is a quality, and the tool asks its own key before the film command asks its key.
    expect(trialQuality(real)).toBe(real.tools.film.trial.quality);
    const tool = readFileSync(rootPath('tools/film-trial.mjs'), 'utf8');
    expect(tool.indexOf('const quality = trialQuality(read);')).toBeGreaterThan(0);
    expect(tool.indexOf('const quality = trialQuality(read);')).toBeLessThan(tool.indexOf('const settings = filmRunSettings({ config, tier: flags.tier });'));
  });

  it('leaves the quality as it stands where the config names none for the trial: the command is never handed a made-up number', () => {
    const bare = { ...real, tools: { ...real.tools, film: { ...real.tools.film, trial: undefined } } };
    expect(trialConfig(bare).tools.film.previewQuality).toBe(real.tools.film.previewQuality);
    expect(() => trialQuality(bare)).toThrow(/holds no number/);
  });

  it('the tree\'s config today: the trial\'s quality is a number with its note, the rough cut\'s stays 29 and the film\'s stays unset', () => {
    expect(typeof real.tools.film.trial.quality).toBe('number');
    expect(real.tools.film.trial.note).toMatch(/FC-15/);
    expect(real.tools.film.trial.note).toMatch(/MEASURED/);
    expect(real.film.roughCut.quality).toBe(29);
    expect(real.tools.film.quality).toBeNull();
    expect(real.tools.film.proof.maxMeanDifference).toBe(0.5);
  });
});

describe('the trial proves every frame of every chunk (the lead\'s ruling FC-17, point 2a)', () => {
  it('hands the command a step of 1 for its proof and leaves the limits as they stand', () => {
    expect(TRIAL_PROOF_EVERY).toBe(1);
    const made = trialConfig(real);
    expect(made.tools.film.proof).toEqual({ ...real.tools.film.proof, everyFrames: 1 });
    const settings = filmRunSettings({ config: made, tier: 'rough' });
    expect(settings.proof.everyFrames).toBe(1);
    expect([settings.proof.maxMeanDifference, settings.proof.maxPartDifference, settings.proof.parts]).toEqual([0.5, 3, { across: 8, down: 6 }]);
    // Every frame: of a chunk of 30, all 30; of a chunk of 3, all 3.
    expect(proofFrames(30, settings.proof.everyFrames)).toEqual(Array.from({ length: 30 }, (_, i) => i));
    expect(proofFrames(3, settings.proof.everyFrames)).toEqual([0, 1, 2]);
    // Whatever step the config holds, the trial's is 1.
    const coarse = { ...real, tools: { ...real.tools, film: { ...real.tools.film, proof: { ...real.tools.film.proof, everyFrames: 30 } } } };
    expect(trialConfig(coarse).tools.film.proof.everyFrames).toBe(1);
    expect(coarse.tools.film.proof.everyFrames).toBe(30);
  });

  describe('on frames made by code, encoded by ffmpeg', () => {
    const W = 96; const H = 54; const COMMIT = '1'.repeat(40); const SUM = 'a'.repeat(64);
    mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
    const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'film-trial-'));
    afterAll(() => rmSync(scratch, { recursive: true, force: true }));
    const folder = `out/work/tests/${basename(scratch)}/film`;
    const FILTER = 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p';
    const { threads, aqMode, preset } = real.film.roughCut.encoder;
    // Frames this small hold the proof at a finer quality than the tree's own, and are read over 2 by 2 parts
    // (as tests/tools/film-command.test.mjs lays it). The step of the proof stands at 30, as a config may hold it.
    const block = { folder, proof: { maxMeanDifference: 0.5, everyFrames: 30, parts: { across: 2, down: 2 }, maxPartDifference: 3 }, encoder: { threads, aqMode, preset, filter: FILTER }, quality: null, sound: { encoder: null, bitrate: null }, trial: { quality: 12 } };
    const config = { ...real, formats: { ...real.formats, preview: { width: W, height: H, fps: 30 } }, tools: { ...real.tools, film: block } };
    const COLOURS = [[200, 40, 30], [220, 120, 30], [60, 160, 40], [150, 170, 40], [120, 70, 30], [40, 120, 60]];
    const frameBytes = (index) => encodePng(W, H, (x, y) => [...COLOURS[Math.floor(x / 16) % COLOURS.length].map((v) => Math.max(0, v - (index % 20) * 3 + Math.floor(y / 2))), 255]);
    /** A chunk of five frames with its frames written as the drawer writes them, under the settings' folder. */
    const chunkOf = (settings, id) => {
      const [chunk] = chunkPlan({ shots: [{ id, first: 0, last: 4, frames: 5 }], takes: { [id]: { file: 'a-take.json', sha256: SUM, from: 0 } }, settings, commit: COMMIT });
      mkdirSync(rootPath(chunk.framesFolder), { recursive: true });
      for (let i = 0; i < 5; i += 1) writeFileSync(rootPath(chunk.framesFolder, `frame-${String(i).padStart(6, '0')}.png`), frameBytes(i));
      return chunk;
    };
    // A stand-in for an encoder that bends ONE frame, the middle one (frame 2 of 0 to 4), and no other: `how` is
    // added to that frame's brightness, a number or an expression of the place in the frame.
    const bent = (how) => (given) => {
      const args = encodeArgs(given);
      const at = args.indexOf('-vf');
      args[at + 1] = `${args[at + 1]},geq=lum='lum(X,Y)+if(eq(N,2),${how},0)':cb='cb(X,Y)':cr='cr(X,Y)'`;
      return args;
    };
    const trial = filmRunSettings({ config: trialConfig(config), tier: 'rough' });
    const coarse = filmRunSettings({ config: { ...config, tools: { ...config.tools, film: { ...config.tools.film, previewQuality: 12 } } }, tier: 'rough' });

    it('lets a chunk in whose every frame holds both limits, and deletes its frames as always', () => {
      const chunk = chunkOf(trial, 'held');
      const record = finishChunk({ settings: trial, chunk });
      expect(record.proof).toMatchObject({ pass: true, limit: 0.5, frames: 5, parts: { pass: true, limit: 3 } });
      expect(existsSync(rootPath(chunk.framesFolder))).toBe(false);
    }, 60000);

    it('fails a chunk with ONE frame beyond the limit over the whole frame, in words that name the frame, the channel and the number', () => {
      const chunk = chunkOf(trial, 'one-frame');
      expect(() => finishChunk({ settings: trial, chunk, args: bent('10') })).toThrow(/^chunk one-frame does not enter the join: frame 2: [RGB] lies \+\d+\.\d\d from the drawn frame, beyond 0\.5 of 255\. Its frames stay in /);
      // Nothing of it is recorded and its frames stay, as the command's words say.
      expect(existsSync(rootPath(chunk.record))).toBe(false);
      expect(readdirSync(rootPath(chunk.framesFolder))).toHaveLength(5);
    }, 60000);

    it('fails a chunk with ONE frame beyond the limit over a part while its whole frame holds, naming the frame, the part, the channel and the number', () => {
      const chunk = chunkOf(trial, 'one-part');
      // The left half of the middle frame lighter and its right half darker by as much: the whole frame balances, its parts do not.
      expect(() => finishChunk({ settings: trial, chunk, args: bent('if(lt(X,W/2),8,-8)') })).toThrow(/^chunk one-part does not enter the join: frame 2, part \d across and \d down of 2 by 2: [RGB] lies [+-]\d+\.\d\d of 255 from the drawn frame over that part, beyond 3\. Its frames stay in /);
      expect(existsSync(rootPath(chunk.record))).toBe(false);
    }, 60000);

    it('shows what the step of 1 is for: read at the first and the last frame alone, the same bent chunk is called held', () => {
      expect(proofFrames(5, coarse.proof.everyFrames)).toEqual([0, 4]);
      const chunk = chunkOf(coarse, 'unseen');
      const record = finishChunk({ settings: coarse, chunk, args: bent('10') });
      expect(record.proof).toMatchObject({ pass: true, frames: 2 });
    }, 60000);
  });
});

describe('the lanes of a trial, by what fits in memory (the lead\'s ruling FC-15, point 4)', () => {
  it('reads the memory of a page from the trial\'s own block, which the trial\'s copy of the config still holds', () => {
    expect(pageMemoryGb(real)).toBe(5);
    expect(pageMemoryGb(trialConfig(real))).toBe(5);
    expect(real.work.renderPageMemoryGb).toBeUndefined();
  });

  it('lowers --lanes to what fits and hands the command the lowered flag, in words', () => {
    const flags = { cut: 'made-up.json', takes: 'takes.json', tier: 'rough', lanes: '2' };
    const got = trialLanes({ flags, processes: 2, availableGb: 7, pageGb: 5 });
    expect(got.flags).toEqual({ ...flags, lanes: 1 });
    expect(got.lanes).toBe(1);
    expect(got.words).toBe('the lanes of this run are 1: the least of the flag (2), work.renderProcessesPerMachine (2) and what fits (7.00 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb), so 1 page(s) fit)');
    // The flags handed in are not changed.
    expect(flags.lanes).toBe('2');
  });

  it('lowers the config\'s count too where no --lanes was given, and leaves the flags as they came where all fit', () => {
    const flags = { cut: 'made-up.json', takes: 'takes.json', tier: 'rough' };
    expect(trialLanes({ flags, processes: 2, availableGb: 7, pageGb: 5 })).toMatchObject({ flags: { ...flags, lanes: 1 }, lanes: 1 });
    const roomy = trialLanes({ flags, processes: 2, availableGb: 30, pageGb: 5 });
    expect(roomy.flags).toBe(flags);
    expect(roomy.lanes).toBe(2);
    const one = { ...flags, lanes: '1' };
    expect(trialLanes({ flags: one, processes: 2, availableGb: 30, pageGb: 5 }).flags).toBe(one);
  });

  it('refuses in words where not even one page fits; a plan says so and goes on, for it opens no page', () => {
    const flags = { cut: 'made-up.json', takes: 'takes.json', tier: 'rough', lanes: '1' };
    expect(() => trialLanes({ flags, processes: 2, availableGb: 3.5, pageGb: 5 })).toThrow('no page is opened: 3.50 GB of memory are free and one page of the world holds 5 GB (tools.film.trial.pageMemoryGb), so 0 page(s) fit: not even one');
    const plan = trialLanes({ flags: { ...flags, plan: true }, processes: 2, availableGb: 3.5, pageGb: 5, plan: true });
    expect(plan.lanes).toBe(0);
    expect(plan.flags.lanes).toBe('1');
    expect(plan.words).toMatch(/not even one\. A run would refuse here; --plan opens no page and goes on$/);
  });

  it('leaves a --lanes the command refuses to the command, in its words', () => {
    for (const lanes of ['0', '3', 'two', '1.5', true, '']) {
      const flags = { tier: 'rough', lanes };
      expect(trialLanes({ flags, processes: 2, availableGb: 7, pageGb: 5 })).toEqual({ flags, lanes: null, words: null });
    }
  });
});

describe('what the trial refuses of its flags', () => {
  it('takes a made-up cut list, a list of takes and a preview-size tier', () => {
    expect(trialFaults({ flags: FLAGS })).toEqual([]);
    expect(trialFaults({ flags: { ...FLAGS, tier: 'preview', lanes: 1, plan: true } })).toEqual([]);
  });

  it('refuses the film tier, the film\'s own cut list by its path, a join with sound, and a flag left out', () => {
    expect(trialFaults({ flags: { ...FLAGS, tier: 'film' } }).join(' ')).toMatch(/the tier film is refused here/);
    expect(trialFaults({ flags: { ...FLAGS, cut: 'cut/CUTLIST.json' } }).join(' ')).toMatch(/the trial draws a made-up cut list alone, never the film's own/);
    expect(trialFaults({ flags: { ...FLAGS, cut: './cut/../cut/CUTLIST.json' } }).join(' ')).toMatch(/never the film's own/);
    expect(trialFaults({ flags: { ...FLAGS, sound: 'out/work/sound/mix.wav' } }).join(' ')).toMatch(/--sound is refused here/);
    expect(trialFaults({ flags: {} })).toHaveLength(3);
  });

  it('refuses the film\'s own cut list under any name, by its bytes (the lead\'s ruling FC-16, point 3c)', () => {
    mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
    const scratch = mkdtempSync(rootPath('out', 'work', 'tests', 'film-trial-own-list-'));
    try {
      // A copy of the film's own cut list under another name, byte for byte, and a made-up list beside it.
      const own = readFileSync(rootPath('cut', 'CUTLIST.json'));
      const copy = join(scratch, 'ANOTHER-NAME.cut.json');
      const madeUp = join(scratch, 'MADE-UP.cut.json');
      writeFileSync(copy, own);
      writeFileSync(madeUp, `${own.toString('utf8')}\n`);
      const sum = createHash('sha256').update(own).digest('hex');
      const faults = trialFaults({ flags: { ...FLAGS, cut: relative(rootPath(), copy) } });
      expect(faults).toEqual([`--cut names ${relative(rootPath(), copy)}, whose bytes are those of cut/CUTLIST.json (sha256 ${sum}): the trial draws a made-up cut list alone, never the film's own, under any name`]);
      // One byte more and it is another list: not refused here. A list that is not there is left to the reading, in its words.
      expect(trialFaults({ flags: { ...FLAGS, cut: relative(rootPath(), madeUp) } })).toEqual([]);
      expect(trialFaults({ flags: { ...FLAGS, cut: relative(rootPath(), join(scratch, 'not-there.json')) } })).toEqual([]);
      // By its path it is refused once, in the words of the path.
      expect(trialFaults({ flags: { ...FLAGS, cut: 'cut/CUTLIST.json' } })).toHaveLength(1);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  });

  it('says of itself in words that it is a trial and no film', () => {
    expect(TRIAL_WORDS).toMatch(/THIS IS A TRIAL OF THE DRAWER, NOT A FILM/);
    expect(TRIAL_WORDS).toMatch(/nothing of it is shown, copied out or delivered/);
    expect(TRIAL_FOLDER).toBe('trial');
  });
});

// The lead's ruling FC-23 of Dec 14, 2026, point 3: a bound on the drawing of one frame in the trial's drawer.
describe('the most seconds the drawing of one frame may take in the trial', () => {
  it('is read at tools.film.trial.frameSeconds and nowhere else, stands at 600 in the tree with what it rests on, and is refused where it is no number above 0', () => {
    expect(TRIAL_FRAME_SECONDS_AT).toBe('tools.film.trial.frameSeconds');
    expect(trialFrameSeconds(real)).toBe(600);
    expect(real.tools.film.trial.frameSeconds).toBe(600);
    // The trial's copy of the config still holds it.
    expect(trialFrameSeconds(trialConfig(real))).toBe(600);
    expect(trialFrameSeconds({ tools: { film: { trial: { frameSeconds: 45.5 } } } })).toBe(45.5);
    // The note says what the number rests on, and that the rendering machine is not known.
    const note = real.tools.film.trial.note;
    expect(note).toContain('frameSeconds (the lead\'s ruling FC-23 of Dec 14, 2026, point 3)');
    expect(note).toContain('on the cloud machine, drawn by software, at 1280 by 720: 12.072 s to 62.581 s a frame over 39 frames');
    expect(note).toContain('The machine that will render the film is UNKNOWN, so the number is tuned when that machine is known.');
    // It lies above the slowest frame measured.
    expect(trialFrameSeconds(real)).toBeGreaterThan(62.581);
    for (const config of [{}, { tools: { film: {} } }, { tools: { film: { trial: {} } } }, { tools: { film: { trial: { frameSeconds: null } } } }, { tools: { film: { trial: { frameSeconds: 0 } } } }, { tools: { film: { trial: { frameSeconds: -600 } } } }, { tools: { film: { trial: { frameSeconds: '600' } } } }, { tools: { film: { trial: { frameSeconds: Infinity } } } }]) {
      expect(() => trialFrameSeconds(config)).toThrow(/^tools\.film\.trial\.frameSeconds holds no number above 0: the most seconds the drawing of one frame may take in the trial is read there and nowhere else$/);
    }
    // The trial hands the one number to its drawer, as the bound of a frame, and to its gate, as the seconds between two rows of a lane that waits.
    const trial = readFileSync(rootPath('tools', 'film-trial.mjs'), 'utf8');
    expect(trial).toContain('const frameSeconds = trialFrameSeconds(read);');
    expect(trial).toContain('gate, frameSeconds, frameSecondsAt: TRIAL_FRAME_SECONDS_AT }),');
    expect(trial).toContain('waitRowSeconds: frameSeconds, waitRowAt: TRIAL_FRAME_SECONDS_AT });');
    // The film's own commands do not read it.
    for (const file of ['tools/film.mjs', 'tools/render-local.mjs', 'tools/lib/film-command.mjs', 'tools/lib/film-run.mjs']) expect(readFileSync(rootPath(file), 'utf8')).not.toContain('frameSeconds');
  });
});

// The lead's ruling FC-30 of Dec 14, 2026, point 3: a bound on the opening of one page in the trial's drawer.
describe('the most seconds the opening of one page may take in the trial', () => {
  it('is read at tools.film.trial.openSeconds and nowhere else, stands at 600 in the tree with a note of its own, and is refused where it is no number above 0', () => {
    expect(TRIAL_OPEN_SECONDS_AT).toBe('tools.film.trial.openSeconds');
    expect(trialOpenSeconds(real)).toBe(600);
    expect(real.tools.film.trial.openSeconds).toBe(600);
    // The trial's copy of the config still holds it.
    expect(trialOpenSeconds(trialConfig(real))).toBe(600);
    expect(trialOpenSeconds({ tools: { film: { trial: { openSeconds: 45.5 } } } })).toBe(45.5);
    // The note says that it is a starting number with no measure of an opening behind it, and what becomes of an opening that passes it.
    const note = real.tools.film.trial.openSecondsNote;
    expect(note).toContain('the lead\'s ruling FC-30 of Dec 14, 2026, point 3');
    expect(note).toContain('A starting number, the frame\'s own 600: no opening was measured against it');
    expect(note).toContain('UNKNOWN');
    expect(note).toContain('a page that comes open late is closed as well');
    for (const config of [{}, { tools: { film: {} } }, { tools: { film: { trial: {} } } }, { tools: { film: { trial: { openSeconds: null } } } }, { tools: { film: { trial: { openSeconds: 0 } } } }, { tools: { film: { trial: { openSeconds: -600 } } } }, { tools: { film: { trial: { openSeconds: '600' } } } }, { tools: { film: { trial: { openSeconds: Infinity } } } }, { tools: { film: { trial: { frameSeconds: 600 } } } }]) {
      expect(() => trialOpenSeconds(config)).toThrow(/^tools\.film\.trial\.openSeconds holds no number above 0: the most seconds the opening of one page may take in the trial is read there and nowhere else$/);
    }
    // The trial hands the number to its drawer as the bound of an opening, by the name of its key.
    const trial = readFileSync(rootPath('tools', 'film-trial.mjs'), 'utf8');
    expect(trial).toContain('const openSeconds = trialOpenSeconds(read);');
    expect(trial).toContain('say, openSeconds, openSecondsAt: TRIAL_OPEN_SECONDS_AT, gate, frameSeconds, frameSecondsAt: TRIAL_FRAME_SECONDS_AT }),');
    // The film's own commands do not read it: the four files that do not hold the frame's key do not hold this one either.
    for (const file of ['tools/film.mjs', 'tools/render-local.mjs', 'tools/lib/film-command.mjs', 'tools/lib/film-run.mjs']) expect(readFileSync(rootPath(file), 'utf8'), file).not.toContain('openSeconds');
  });
});
