// Tests of the command that writes the cause of a failed machine check on a take's record
// (pipeline/sound/lib/cause.mjs; addendum 005, rule 39). No network, no call, no clock.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { CAUSE_HEAD, HEARD_WORDS, causeFaults, recordWithCause, writeCause } from '../../pipeline/sound/lib/cause.mjs';
import { CAUSE_OPEN, takeSection } from '../../pipeline/sound/lib/records.mjs';
import { CAUSE_OPEN as CAUSE_OPEN_OF_FIX, recordWithFix } from '../../pipeline/sound/lib/fix.mjs';
import { modelTestCalls } from '../../pipeline/sound/lib/plan.mjs';
import { rootPath } from '../../tools/lib/config.mjs';
import { config, cues, promptOf } from './helpers.mjs';

const el = config.elevenlabs;
const [first, second] = modelTestCalls(config, cues, promptOf).filter((c) => c.id === el.priceTest.sound);
const failed = { results: [{ check: 'not silent', pass: false, measured: 'm' }], failed: ['not silent'], passed: false, turnDown: false, measured: {} };
const passed = { results: [{ check: 'not silent', pass: true, measured: 'm' }], failed: [], passed: true, turnDown: false, measured: {} };
const part = (call, checks) => takeSection({ call, checks, file: { container: 'a header written here', bytes: 10 }, format: el.soundFormats[0], charged: 1, total: 1, time: 'a time', config, privatePath: 'sfx/source/x.wav' });
// A record of one cue with two takes: the first failed a check, the second as the test says.
const record = (secondChecks = failed) => `# a cue\n\n## Takes\n\n${part(first, failed)}\n${part(second, secondChecks)}`;
const WORDS = 'the take came from the service quiet; the header matches the sound (2 channels at 48,000 Hz).';
const TIME = 'a time from the test';

describe('the cause of a failed check, on the take\'s record (addendum 005, rule 39)', () => {
  it('the open line is one line of text, the same for the record, the fix and this command', () => {
    expect(CAUSE_OPEN).toBe(CAUSE_OPEN_OF_FIX);
    expect(CAUSE_OPEN.startsWith(CAUSE_HEAD)).toBe(true);
    expect(part(first, failed).split('\n')).toContain(CAUSE_OPEN);
    expect(part(first, passed)).not.toContain(CAUSE_HEAD);
  });

  it('writes the cause in the place of the open line of the named take, and of no other', () => {
    expect(first.take).not.toBe(second.take);
    const text = record();
    const res = recordWithCause(text, second.take, `  ${WORDS}  `, TIME);
    expect(res.ok).toBe(true);
    expect(res.line).toBe(`${CAUSE_HEAD}${WORDS} (Written on this record ${TIME}, at no cost; addendum 005, rule 39.)`);
    const before = text.split('\n');
    const after = res.text.split('\n');
    // One line changed, and it is the open line of the second take.
    expect(after).toHaveLength(before.length);
    const changed = before.map((l, i) => i).filter((i) => before[i] !== after[i]);
    expect(changed).toHaveLength(1);
    expect(before[changed[0]]).toBe(CAUSE_OPEN);
    expect(after[changed[0]]).toBe(res.line);
    expect(changed[0]).toBeGreaterThan(before.indexOf(`### ${second.take}, a time`));
    // The first take's line is still open, and is written by a call of its own.
    expect(after.filter((l) => l === CAUSE_OPEN)).toHaveLength(1);
    const both = recordWithCause(res.text, first.take, WORDS, TIME);
    expect(both.ok).toBe(true);
    expect(both.text).not.toContain(CAUSE_OPEN);
  });

  it('writes once: a cause that stands is not written over', () => {
    const once = recordWithCause(record(), first.take, WORDS, TIME);
    const twice = recordWithCause(once.text, first.take, 'other words', TIME);
    expect(twice.ok).toBe(false);
    expect(twice.refusal).toMatch(/names a cause already/);
    expect(twice.text).toBeUndefined();
  });

  it('refuses a take the record does not hold, and a take that failed no check', () => {
    expect(recordWithCause(record(), 'model-test/NONE.1.x', WORDS, TIME).refusal).toMatch(/holds no take/);
    const res = recordWithCause(record(passed), second.take, WORDS, TIME);
    expect(res.ok).toBe(false);
    expect(res.refusal).toMatch(/failed no machine check/);
  });

  it('refuses words that are empty, more than one line, a script\'s fault, the open line, or how it sounds', () => {
    for (const bad of [undefined, null, 7, true, '', '   ', 'one line\nand a second', 'the length is undefined', 'a null header', 'NOT YET LOOKED INTO.', 'the take sounds fine', 'it sounds wrong, like a door']) {
      expect(causeFaults(bad).length).toBeGreaterThan(0);
      const res = recordWithCause(record(), first.take, bad, TIME);
      expect(res.ok).toBe(false);
      expect(res.refusal).toMatch(/no cause is written/);
    }
    expect(causeFaults(WORDS)).toEqual([]);
    expect(causeFaults('the header says one channel over two channels of sound, so the take plays at half speed')).toEqual([]);
    expect(HEARD_WORDS.test('the sound is in two channels')).toBe(false);
  });

  it('the part of a free fix is not taken for the take', () => {
    const once = recordWithCause(record(), first.take, WORDS, TIME);
    const fixPart = `### ${first.take}, free fix, a time\n\n- What it is: a fix.\n${CAUSE_OPEN}\n`;
    const withFix = recordWithFix(once.text, first.take, 'up, made a time', fixPart);
    const res = recordWithCause(withFix, first.take, WORDS, TIME);
    expect(res.ok).toBe(false);
    expect(res.refusal).toMatch(/names a cause already/);
  });

  it('the command is wired: --cause with --words, a trial that writes nothing, a commit of the record alone', () => {
    const source = readFileSync(rootPath('pipeline', 'sound', 'sound.mjs'), 'utf8');
    expect(source).toMatch(/if \(flags\.cause\) return causeCommand\(flags, config, cues, prompts\);/);
    expect(source).toMatch(/const res = writeCause\(\{\s+record, take, words, time: mountainTime\(new Date\(\)\), tryOnly: flags\.try === true,/);
    expect(source).toMatch(/commitAndPush: \(\) => afterCause\(\{ take, record, config \}\),/);
    expect(source).toMatch(/if \(staged\.length !== 1 \|\| staged\[0\] !== record\) return \{ ok: false/);
    // The command itself writes no record: the one write is the step's, through its port.
    const body = source.slice(source.indexOf('async function causeCommand'), source.indexOf('// The sound test by part'));
    expect(body.match(/writeFileSync\(/g)).toHaveLength(1);
    expect(body).toContain('write: (r, text) => writeFileSync(rootPath(r), text),');
  });
});

describe('the whole step of a cause, in its order (found on the scratch proof, Dec 3, 2026)', () => {
  const NAME = 'audio/records/x.md';
  // Ports that note what was done, in its order, on a record kept in memory.
  const portsOf = ({ staged = [], push = { ok: true, why: '' }, text = record() } = {}) => {
    const did = [];
    const disk = { [NAME]: text };
    return {
      did, disk,
      exists: (r) => r in disk,
      read: (r) => disk[r],
      write: (r, t) => { did.push('write'); disk[r] = t; },
      staged: () => { did.push('staged'); return staged; },
      commitAndPush: ({ take, record: r }) => { did.push(`commit ${take} ${r}`); return push; },
    };
  };
  const run = (ports, more = {}) => writeCause({ record: NAME, take: first.take, words: WORDS, time: TIME, ports, ...more });

  it('reads what is staged, then writes, then commits and pushes the record', () => {
    const ports = portsOf({ staged: [] });
    const res = run(ports);
    expect(res).toEqual({ ok: true, written: true, line: `${CAUSE_HEAD}${WORDS} (Written on this record ${TIME}, at no cost; addendum 005, rule 39.)` });
    expect(ports.did).toEqual(['staged', 'write', `commit ${first.take} ${NAME}`]);
    expect(ports.disk[NAME]).toContain(res.line);
    // The record itself staged from before is no hindrance.
    expect(run(portsOf({ staged: [NAME] })).ok).toBe(true);
  });

  it('writes nothing while another file is staged, so the record is not left changed and not committed', () => {
    const ports = portsOf({ staged: ['stray.txt', NAME] });
    const before = ports.disk[NAME];
    const res = run(ports);
    expect(res.ok).toBe(false);
    expect(res.written).toBe(false);
    expect(res.refusal).toContain('files are staged that are no part of this cause: stray.txt. Nothing was written');
    expect(ports.did).toEqual(['staged']);
    expect(ports.disk[NAME]).toBe(before);
    // So the next run, with nothing else staged, still finds the open line and writes.
    expect(run({ ...portsOf(), disk: ports.disk, read: () => ports.disk[NAME] }).ok).toBe(true);
  });

  it('a trial, a fault in the words, a cause that stands and a record that is not there touch neither the disk nor git', () => {
    for (const [ports, more] of [[portsOf(), { tryOnly: true }], [portsOf(), { words: ' ' }], [portsOf({ text: record().replace(CAUSE_OPEN, `${CAUSE_HEAD}named already`) }), {}], [portsOf(), { record: 'audio/records/none.md' }]]) {
      const res = run(ports, more);
      expect(res.written).toBe(false);
      expect(ports.did).toEqual([]);
      expect(res.ok).toBe(more.tryOnly === true);
    }
  });

  it('a push that fails is told in its own words, with the record written', () => {
    const res = run(portsOf({ push: { ok: false, why: 'the push of a branch failed' } }));
    expect(res).toMatchObject({ ok: false, written: true, refusal: 'the push of a branch failed' });
  });
});
