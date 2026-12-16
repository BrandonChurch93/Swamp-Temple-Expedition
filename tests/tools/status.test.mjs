// Tests of `npm run status`. Each runs in a folder of its own under out/work/tests/, with stills made
// by code (ramps of colour) and a short video made from one by ffmpeg. Nothing is drawn by the engine,
// nothing is written into the real out/status/, and every picture is checked by reading its bytes.
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, utimesSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { readConfig, rootPath } from '../../tools/lib/config.mjs';
import { runStatus, STATUS_DIR, STILLS_DIR } from '../../tools/lib/status-run.mjs';
import { reducedSize, newest, previewNumber, newestPreview, screenshotName, readPhases, statusLines, ledgerTotal, liveAddress } from '../../tools/lib/status-core.mjs';
import { encodePng, decodePng, pngSize } from '../../tools/lib/png.mjs';
import { parseLedger, runningTotal } from '../../pipeline/sound/lib/ledger.mjs';

const config = readConfig();
const { count, longestEdgePx } = config.work.statusScreenshots;
const buildOrder = readFileSync(rootPath('kit', '08-BUILD-ORDER.md'), 'utf8');
const realProgress = readFileSync(rootPath('kit', 'PROGRESS.md'), 'utf8');
const progress = [
  '## Status', '', '- Build: in progress', '- Review page: none', '- Live address: https://example.invalid/swamp-temple-expedition', '',
  '## Phases', '', '| Phase | Plain summary (one line) | Brandon receives | Status |', '| --- | --- | --- | --- |',
  '| 0 | Ground truth: measure the workspace | The first status | done |',
  '| 1 | The adventure on paper and the rough cut: the route written out | The rough cut | in progress |',
  '| 2 | Engine and blockout: the whole walk on grey stand-ins | The walk at the live address | pending |', '',
  '## Open items', '', '- The fog test is slow: 9 s a frame.', '',
  '## For Brandon to decide', '', '- The prompt text typed at the start of the With Prompt cut?', '',
  '## Session log', '', '- Dec 2, 2026, 6:00 PM MT: the packages are pinned.', '- Dec 2, 2026, 6:20 PM MT: the heavy test scene draws, 3.1 s a frame at the rough tier.', '',
].join('\n');
const code = { short: 'abc1234', branch: 'main' };
const time = 'Dec 2, 2026, 6:30 PM MT';
let root;
const run = (flags = {}, text = progress) => runStatus({ flags, config, root, code, time, read: (p) => (p === 'kit/PROGRESS.md' ? text : (p === 'kit/08-BUILD-ORDER.md' ? buildOrder : null)) });
const ramp = (w, h, tint) => encodePng(w, h, (x, y) => [Math.round((x / (w - 1)) * 200) + 20, Math.round((y / (h - 1)) * 200) + 20, tint, 255]);
function still(name, png, age) {
  const file = join(root, STILLS_DIR, name);
  mkdirSync(join(root, STILLS_DIR), { recursive: true });
  writeFileSync(file, png);
  utimesSync(file, 1700000000 - age, 1700000000 - age);
  return file;
}
const mean = (png) => { const d = decodePng(png); const sum = [0, 0, 0]; for (let i = 0; i < d.data.length; i += d.channels) { sum[0] += d.data[i]; sum[1] += d.data[i + 1]; sum[2] += d.data[i + 2]; } return sum.map((s) => s / (d.width * d.height)); };

beforeEach(() => {
  mkdirSync(rootPath('out', 'work', 'tests'), { recursive: true });
  root = mkdtempSync(rootPath('out', 'work', 'tests', 'status-'));
});
afterEach(() => { rmSync(root, { recursive: true, force: true }); });

describe('status: the screenshots', () => {
  it(`gathers the newest ${count}, reduced to at most ${longestEdgePx} px and never enlarged`, () => {
    const big = ramp(2720, 1530, 60);
    still('boardwalk-test.png', big, 10);
    still('small.png', ramp(640, 360, 90), 20);
    still('tall.png', ramp(400, 1600, 120), 30);
    still('exact.png', ramp(1280, 720, 150), 40);
    still('oldest.png', ramp(64, 36, 180), 50);
    const { record } = run();
    const shots = record.files.filter((f) => f.kind === 'screenshot');
    expect(shots.map((f) => f.from.split('/').pop())).toEqual(['boardwalk-test.png', 'small.png', 'tall.png', 'exact.png']);
    expect(shots.map((f) => f.size)).toEqual(['1280x720', '640x360', '320x1280', '1280x720']);
    expect(shots.map((f) => f.reduced)).toEqual([true, false, true, false]);
    for (const shot of shots) {
      const made = pngSize(readFileSync(join(root, shot.file)));
      expect(Math.max(made.width, made.height)).toBeLessThanOrEqual(longestEdgePx);
      const [w, h] = shot.fromSize.split('x').map(Number);
      expect(made.width).toBeLessThanOrEqual(w);
      expect(made.height).toBeLessThanOrEqual(h);
      expect(shot.file.startsWith(`${STATUS_DIR}/Swamp Temple Expedition - Status Screenshot 0`)).toBe(true);
    }
    // A picture not reduced is the still byte for byte; a reduced one keeps its colours: nothing is drawn on it.
    expect(shots[1].sha256).toBe(shots[1].fromSha256);
    const a = mean(big); const b = mean(readFileSync(join(root, shots[0].file)));
    for (let i = 0; i < 3; i += 1) expect(Math.abs(a[i] - b[i])).toBeLessThan(2);
  });

  it('leaves out a diagnostic view and a file that is no PNG, and says how many it found', () => {
    still('view.png', ramp(320, 180, 10), 10);
    const flat = still('standins.png', ramp(320, 180, 200), 5);
    writeFileSync(flat.replace(/\.png$/, '.json'), JSON.stringify({ diagnostic: 'standins' }));
    still('broken.png', Buffer.from('not a picture'), 1);
    const { record, printed } = run();
    expect(record.files.filter((f) => f.kind === 'screenshot').map((f) => f.from.split('/').pop())).toEqual(['view.png']);
    expect(printed.join('\n')).toContain(`1 of ${count} screenshots`);
    expect(record.notes.join(' ')).toContain('is not a PNG');
  });

  it('names a stand-in scene as one, and passes over the same picture twice', () => {
    still('view-boardwalk.test.png', ramp(640, 360, 10), 10);
    writeFileSync(join(root, STILLS_DIR, 'view-boardwalk.test.json'), JSON.stringify({ diagnostic: null, drawn: { standIn: true, standsInFor: 'boardwalk.test', scene: 'testscene' } }));
    still('view-testscene.png', ramp(640, 360, 20), 20);
    writeFileSync(join(root, STILLS_DIR, 'view-testscene.json'), JSON.stringify({ diagnostic: null, drawn: { standIn: true, standsInFor: null, scene: 'testscene' } }));
    still('twin.png', ramp(640, 360, 20), 30);
    still('real.png', ramp(640, 360, 40), 40);
    const { record, lines, printed } = run();
    const shots = record.files.filter((f) => f.kind === 'screenshot');
    expect(shots.map((f) => f.from.split('/').pop())).toEqual(['view-boardwalk.test.png', 'view-testscene.png', 'real.png']);
    expect(shots.map((f) => Boolean(f.standIn))).toEqual([true, true, false]);
    const attached = lines.find((l) => l.startsWith('Attached:'));
    expect(attached).toContain('STAND-IN: the engine\'s test scene, in place of the view boardwalk.test, which is not built');
    expect(attached).toContain('STAND-IN: the engine\'s test scene, not a place of the world');
    expect(attached.match(/STAND-IN/g)).toHaveLength(2);
    expect(printed.join('\n')).toContain('twin.png is byte for byte');
    expect(printed.join('\n')).toContain('2 of the 3 screenshots show the engine\'s test scene standing in');
  });

  it('draws nothing and still gives the lines when there is no still', () => {
    const { record, lines } = run();
    expect(record.files).toEqual([]);
    expect(lines.find((l) => l.startsWith('Attached:'))).toContain('nothing');
    expect(existsSync(join(root, STATUS_DIR, 'status.txt'))).toBe(true);
    expect(readdirSync(join(root, STATUS_DIR)).sort()).toEqual(['status.json', 'status.txt']);
  });

  it('takes out what the run before gathered, and nothing else', () => {
    still('a.png', ramp(64, 36, 10), 10);
    const first = run().record.files[0].file;
    writeFileSync(join(root, STATUS_DIR, 'kept-by-hand.txt'), 'stays');
    rmSync(join(root, STILLS_DIR), { recursive: true });
    still('b.png', ramp(64, 36, 99), 10);
    const second = run().record.files[0].file;
    expect(existsSync(join(root, first))).toBe(false);
    expect(existsSync(join(root, second))).toBe(true);
    expect(existsSync(join(root, STATUS_DIR, 'kept-by-hand.txt'))).toBe(true);
  });

  it('reads the ledger once and before all else: one it cannot read leaves what the run before gathered as it lay', () => {
    const reads = [];
    const withLedger = (ledger) => runStatus({ flags: {}, config, root, code, time, read: (p) => { reads.push(p); return { 'kit/PROGRESS.md': progress, 'kit/08-BUILD-ORDER.md': buildOrder, 'audio/LEDGER.csv': ledger }[p] ?? null; } });
    const held = () => Object.fromEntries(readdirSync(join(root, STATUS_DIR)).sort().map((name) => [name, readFileSync(join(root, STATUS_DIR, name)).toString('base64')]));
    still('a.png', ramp(64, 36, 10), 10);
    const first = withLedger('time,running total\n"Dec 3, 2026",250\n');
    expect(reads.filter((p) => p === 'audio/LEDGER.csv')).toEqual(['audio/LEDGER.csv']);
    expect(first.lines.find((l) => l.startsWith('Renders'))).toContain('250 of');
    const before = held();
    expect(Object.keys(before).length).toBe(3);
    // A newer still waits to be gathered, and the ledger has a fault: the status stops at the ledger.
    rmSync(join(root, STILLS_DIR), { recursive: true });
    still('b.png', ramp(64, 36, 99), 10);
    reads.length = 0;
    expect(() => withLedger('time,running total\n"Dec 3, 2026",\n')).toThrow('the ledger of the sound cannot be read: line 2');
    expect(reads).toEqual(['audio/LEDGER.csv']);
    expect(held()).toEqual(before);
    expect(existsSync(join(root, first.record.files[0].file))).toBe(true);
  });
});

describe('status: the preview video', () => {
  it('takes the newest finished preview and passes over one still being written', () => {
    const dir = join(root, 'out', 'work', 'animatic');
    mkdirSync(dir, { recursive: true });
    const frame = join(root, 'frame.png');
    writeFileSync(frame, ramp(1280, 720, 70));
    const make = (name) => spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-loop', '1', '-i', frame, '-t', '0.5', '-r', '30', '-pix_fmt', 'yuv420p', join(dir, name)], { encoding: 'utf8' });
    expect(make('Swamp Temple Expedition - Preview 01 - Look Pick Test - 1280x720.mp4').status).toBe(0);
    expect(make('Swamp Temple Expedition - Preview 02 - Rough Cut - 1280x720.mp4').status).toBe(0);
    const whole = readFileSync(join(dir, 'Swamp Temple Expedition - Preview 02 - Rough Cut - 1280x720.mp4'));
    writeFileSync(join(dir, 'Swamp Temple Expedition - Preview 03 - Blockout Walk - 1280x720.mp4'), whole.subarray(0, Math.floor(whole.length / 3)));
    writeFileSync(join(dir, 'some other clip.mp4'), whole);
    const { record, lines } = run();
    const preview = record.files.find((f) => f.kind === 'preview');
    expect(preview.file).toBe(`${STATUS_DIR}/Swamp Temple Expedition - Preview 02 - Rough Cut - 1280x720.mp4`);
    expect(preview.size).toBe('1280x720');
    expect(preview.frames).toBe(15);
    expect(readFileSync(join(root, preview.file)).equals(whole)).toBe(true);
    expect(lines.find((l) => l.startsWith('Attached:'))).toContain('Preview 02 - Rough Cut');
    expect(lines.find((l) => l.startsWith('Renders'))).toContain('2 finished preview videos');
  });
});

describe('status: the lines', () => {
  it('follows the template of kit/shared/status.md', () => {
    still('a.png', ramp(64, 36, 10), 10);
    const { lines } = run();
    expect(lines[0]).toBe('Decision needed: The prompt text typed at the start of the With Prompt cut?');
    expect(lines).toContain(`Status (${time}): Phase 0 complete (Ground truth)`);
    expect(lines.find((l) => l.startsWith('What landed:'))).toContain('the heavy test scene draws');
    expect(lines.filter((l) => l.startsWith('- Phase '))).toEqual([
      '- Phase 1 (The adventure on paper and the rough cut): the route written out | You receive: The rough cut',
      '- Phase 2 (Engine and blockout): the whole walk on grey stand-ins | You receive: The walk at the live address',
    ]);
    expect(lines).toContain('Open items: The fog test is slow: 9 s a frame.');
    expect(lines.find((l) => l.startsWith('Links:'))).toContain('https://example.invalid/swamp-temple-expedition (the private working copy)');
    expect(lines.find((l) => l.startsWith('Links:'))).toContain('commit abc1234');
    // Addendum 006, rules 4 and 6: the line after the question says the build keeps running, and no line is for the manager.
    expect(lines[1]).toMatch(/keeps running/);
    expect(lines.some((l) => l.startsWith(config.manager.toManager))).toBe(false);
    const order = ['Decision needed:', 'Status (', 'What landed:', 'Attached:', 'Phases remaining:', 'Open items:', 'Renders / ElevenLabs credits used:', 'Links:'].map((s) => lines.findIndex((l) => l.startsWith(s)));
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(order.every((i) => i >= 0)).toBe(true);
  });

  it('takes the words given for What landed, and reads the real progress file', () => {
    const { lines } = run({ landed: 'The test scene draws.' }, realProgress);
    expect(lines).toContain('What landed: The test scene draws.');
    expect(lines[0].startsWith('Decision needed: ')).toBe(true);
    expect(readPhases(realProgress, buildOrder).map((p) => p.phase)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
    expect(lines.some((l) => l.startsWith(config.manager.toManager))).toBe(false);
  });

  it('says so when no phase is complete and no address is set', () => {
    const none = progress.replace('| done |', '| in progress |').replace(/- Live address: .*/, '- Live address: none').replace(/## For Brandon to decide\n\n.*\n/, '## For Brandon to decide\n\nnone\n');
    const { lines } = run({}, none);
    expect(lines[0]).toBe('Decision needed: None');
    expect(lines.find((l) => l.startsWith('Status ('))).toContain('no phase is complete yet. Phase 0 (Ground truth) is in progress');
    expect(lines.find((l) => l.startsWith('Links:'))).toContain('the live address: none yet');
    expect(lines.some((l) => l.startsWith(config.manager.toManager))).toBe(false);
    expect(lines[1]).toBe('');
  });
});

describe('status: the small parts', () => {
  it('reduces and never enlarges', () => {
    expect(reducedSize(2720, 1530, 1280)).toEqual({ width: 1280, height: 720, reduced: true });
    expect(reducedSize(3840, 2160, 1280)).toEqual({ width: 1280, height: 720, reduced: true });
    expect(reducedSize(800, 600, 1280)).toEqual({ width: 800, height: 600, reduced: false });
    expect(reducedSize(1280, 720, 1280).reduced).toBe(false);
  });

  it('orders the newest the same way every time', () => {
    const files = [{ path: 'b', mtimeMs: 5 }, { path: 'a', mtimeMs: 5 }, { path: 'c', mtimeMs: 9 }];
    expect(newest(files, 2).map((f) => f.path)).toEqual(['c', 'a']);
  });

  it('knows a preview by the name the config gives', () => {
    expect(previewNumber('Swamp Temple Expedition - Preview 07 - Rough Cut - 1280x720.mp4', config)).toBe(7);
    expect(previewNumber('Swamp Temple Expedition - With Prompt - 3840x2160.mp4', config)).toBe(null);
    expect(newestPreview([{ path: 'x', name: 'Swamp Temple Expedition - Preview 03 - A - 1280x720.mp4', mtimeMs: 1, finished: false }], config)).toBe(null);
    expect(screenshotName(config, 2, 'boardwalk.test.png', 1280, 720)).toBe('Swamp Temple Expedition - Status Screenshot 02 - boardwalk.test - 1280x720.png');
  });

  it('reads the ledger and the live address', () => {
    expect(ledgerTotal(null)).toBe(null);
    expect(ledgerTotal('time,cue,credits charged,running total,note\n')).toBe(null);
    expect(ledgerTotal('time,cue,credits charged,running total,note\nx,A01,40,40,\ny,A02,60,100,\n')).toEqual({ credits: 100, calls: 2 });
    expect(liveAddress('## Status\n\n- Live address: none\n').address).toBe(null);
    const lines = statusLines({ progress, buildOrder, config, time, landed: null, attached: [], counts: { stills: 0, previews: 0 }, ledger: 'time,running total\nx,250\n', code }).lines;
    expect(lines.find((l) => l.startsWith('Renders'))).toContain('250 of');
  });

  // The ledger is comma-separated values, and the status reads it as such. The rows below are made here;
  // the heading is the ledger's own, and the time is written as the ledger writes it, in quotes.
  const heading = 'time_mt,cue_file,model,seconds,loop,planned_credits,charged_credits,running_total,outcome,note';
  const when = '"Dec 3, 2026, 1:23 AM MT"';

  it('reads a ledger whose fields stand in quotes: a time with commas, a comma in the outcome, doubled quotes, a note', () => {
    expect(ledgerTotal(`${heading}\n${when},A01,m,2,no,40,40,40,kept,\n${when},A02,m,3,no,60,60,100,kept,the second take\n`)).toEqual({ credits: 100, calls: 2 });
    expect(ledgerTotal(`${heading}\n${when},A01,m,2,no,40,0,0,"refused, nothing charged",\n${when},A02,m,3,no,60,60,60,kept,"asked for ""rain"", got wind, kept"\n`)).toEqual({ credits: 60, calls: 2 });
    expect(ledgerTotal(`${heading}\n${when},A01,m,2,no,40,40,40,kept,"2,500"\n${when},A02,m,3,no,7,7,47,"kept",""\n${when},A03,m,3,no,3,3,50,kept,""""\n`)).toEqual({ credits: 50, calls: 3 });
    const lines = statusLines({ progress, buildOrder, config, time, landed: null, attached: [], counts: { stills: 0, previews: 0 }, ledger: `${heading}\n${when},A01,m,2,no,40,40,40,kept,\n${when},A02,m,3,no,1210,1210,1250,kept,\n`, code }).lines;
    expect(lines.find((l) => l.startsWith('Renders'))).toContain('1,250 of');
    expect(lines.find((l) => l.startsWith('Renders'))).toContain('in 2 calls (MEASURED');
  });

  it('reads either end of line, an end of line inside quotes, and rows with nothing in them', () => {
    expect(ledgerTotal(`${heading}\r\n${when},A01,m,2,no,40,40,40,kept,\r\n${when},A02,m,3,no,60,60,100,kept,"one, two"\r\n`)).toEqual({ credits: 100, calls: 2 });
    expect(ledgerTotal(`${heading}\n${when},A01,m,2,no,40,40,40,kept,"a note\nof two lines, with a comma"\n${when},A02,m,3,no,60,60,100,kept,"and\r\none more"\n`)).toEqual({ credits: 100, calls: 2 });
    expect(ledgerTotal(`${heading}\n${when},A01,m,2,no,40,40,40,kept,\n${when},A02,m,3,no,60,60,100,kept,\n\n\n  \n\r\n`)).toEqual({ credits: 100, calls: 2 });
    expect(ledgerTotal(`\n${heading}\n\n${when},A01,m,2,no,40,40,40,kept,\n   \n${when},A02,m,3,no,60,60,100,kept,`)).toEqual({ credits: 100, calls: 2 });
    expect(ledgerTotal(`\ufeff${heading}\n${when},A01,m,2,no,40,40,40,kept,\n`)).toEqual({ credits: 40, calls: 1 });
    expect(ledgerTotal(`${heading}\n\n\r\n`)).toBe(null);
    expect(ledgerTotal('\n\n')).toBe(null);
  });

  it('reads the short headings of an older ledger as before', () => {
    expect(ledgerTotal('time,running total\nx,250\n')).toEqual({ credits: 250, calls: 1 });
    expect(ledgerTotal('time,cue,credits charged,running total,note\n"Dec 3, 2026",A01,40,40,\n"Dec 3, 2026",A02,60,100,"kept, the second"\n')).toEqual({ credits: 100, calls: 2 });
    expect(ledgerTotal('time,cue,total\r\n"Dec 3, 2026",A01,12.5\r\n')).toEqual({ credits: 12.5, calls: 1 });
    // The heading that names the total is that name whole: one that only holds the word is passed over.
    expect(ledgerTotal('time,total_seconds,subtotal, Running_Total ,note\nx,9,8,250,\n')).toEqual({ credits: 250, calls: 1 });
    expect(ledgerTotal('time,totals of the day,RUNNING TOTAL\nx,9,250\ny,9,300\n')).toEqual({ credits: 300, calls: 2 });
  });

  it('stops at a ledger it cannot read, and tells no such ledger as a measured zero', () => {
    const good = `${when},A01,m,2,no,40,40,40,kept,`;
    const faulty = {
      'a quote that is never closed': [`${heading}\n${good}\n${when},A02,m,3,no,60,60,100,kept,"the note runs on\n`, /line 3: a quote opens and is never closed/],
      'a row short of a field': [`${heading}\n${good}\n${when},A02,m,3,no,60,60,100,kept\n`, /line 3: 9 fields under a heading of 10/],
      'a row with a field too many': [`${heading}\n${good}\n${when},A02,m,3,no,60,60,100,refused, nothing charged,\n`, /line 3: 11 fields under a heading of 10/],
      'a time out of its quotes': [`${heading}\nDec 3, 2026, 1:23 AM MT,A01,m,2,no,40,40,40,kept,\n`, /line 2: 12 fields under a heading of 10/],
      'a running total left empty': [`${heading}\n${good}\n${when},A02,m,3,no,60,60,,kept,\n`, /line 3: the running total reads "", which is no number/],
      'a running total in words': [`${heading}\n${good}\n${when},A02,m,3,no,60,60,one hundred,kept,\n`, /line 3: the running total reads "one hundred"/],
      'a running total with a comma in it': [`${heading}\n${good}\n${when},A02,m,3,no,60,60,"2,500",kept,\n`, /line 3: the running total reads "2,500"/],
      'a fault in a row that is not the last': [`${heading}\n${when},A01,m,2,no,40,40,forty,kept,\n${when},A02,m,3,no,60,60,100,kept,\n`, /line 2: the running total reads "forty"/],
      'a row of commas alone': [`${heading}\n${good}\n,,,,,,,,,\n`, /line 3: the running total reads ""/],
      'text after a closing quote': [`${heading}\n${good}\n"Dec 3, 2026" late,A02,m,3,no,60,60,100,kept,\n`, /line 3: text stands after a closing quote/],
      'a quote inside a bare field': [`${heading}\n${good}\n${when},A02,m,3,no,60,60,100,kept,the 5" pipe\n`, /line 3: a quote stands inside a field/],
      'a row after a note of two lines': [`${heading}\n${when},A01,m,2,no,40,40,40,kept,"one\ntwo"\n${when},A02,m,3,no,60,60,kept,\n`, /line 4: 9 fields under a heading of 10/],
      'a heading with no running total': ['time,cue,credits charged,note\nx,A01,40,\n', /line 1: the heading names no running total/],
      'a running total too long to be a number': [`${heading}\n${good}\n${when},A02,m,3,no,60,60,${'9'.repeat(400)},kept,\n`, /line 3: the running total reads "9{40}", which is no number/],
      'a row after a note with a bare CR in it': [`${heading}\n${when},A01,m,2,no,40,40,40,kept,"one\rtwo"\n${when},A02,m,3,no,60,60,kept,\n`, /line 4: 9 fields under a heading of 10/],
      'a row after a note with CRLF in it': [`${heading}\n${when},A01,m,2,no,40,40,40,kept,"one\r\ntwo"\n${when},A02,m,3,no,60,60,kept,\n`, /line 4: 9 fields under a heading of 10/],
      'a heading that only holds the word total': ['time,cue,subtotal,total_seconds,note\nx,A01,40,2,\n', /line 1: the heading names no running total/],
      'a heading of the word running alone': ['time,running\nx,250\n', /line 1: the heading names no running total/],
      'a heading with two running totals': ['time,total,running total,note\nx,40,40,\n', /line 1: the heading names 2 running totals \(total, running total\)/],
      'a wrong heading with no row under it': ['time,cue,credits charged,note\n', /line 1: the heading names no running total/],
      'two running totals with no row under them': ['time,total,running total,note\n', /line 1: the heading names 2 running totals \(total, running total\)/],
      'a call that stands alone, with no heading': [`${good}\n`, /line 1: the heading names no running total/],
    };
    for (const [name, [text, words]] of Object.entries(faulty)) {
      expect(() => ledgerTotal(text), name).toThrow('the ledger of the sound cannot be read');
      expect(() => ledgerTotal(text), name).toThrow(words);
    }
    // And the status with it: no line is made, so none says "0 of" or "holds no call" of a ledger with a fault.
    const lines = (ledger) => statusLines({ progress, buildOrder, config, time, landed: null, attached: [], counts: { stills: 0, previews: 0 }, ledger, code }).lines;
    expect(() => lines(faulty['a running total left empty'][0])).toThrow('the ledger of the sound cannot be read: line 3');
    expect(() => lines(faulty['a heading with no running total'][0])).toThrow('the ledger of the sound cannot be read: line 1');
    expect(() => lines(faulty['a wrong heading with no row under it'][0])).toThrow('the ledger of the sound cannot be read: line 1');
    expect(() => lines(faulty['a call that stands alone, with no heading'][0])).toThrow('the ledger of the sound cannot be read: line 1');
    // What is no fault stays as it was: no ledger, and a ledger of its heading alone.
    expect(lines(null).find((l) => l.startsWith('Renders'))).toContain('there is no ledger of the sound yet');
    expect(lines(`${heading}\n`).find((l) => l.startsWith('Renders'))).toContain('MEASURED: the ledger of the sound holds no call');
  });

  it('agrees with the ledger\'s own reader on the public ledger: its rows, and the sum of what they count for', () => {
    const text = readFileSync(rootPath('audio', 'LEDGER.csv'), 'utf8');
    const rows = parseLedger(text);
    expect(ledgerTotal(text)).toEqual(rows.length ? { credits: runningTotal(rows), calls: rows.length } : null);
  });
});
