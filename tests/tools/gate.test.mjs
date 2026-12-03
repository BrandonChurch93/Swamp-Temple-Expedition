// Tests of `npm run gate`. They run the checks on a made-up repo held in memory. No test here starts
// the real gate, a browser or a shell: the gate runs the tests, so a test must never run the gate.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { rootPath } from '../../tools/lib/config.mjs';
import { gateOf, runGate, gateText, section, statusLine, checkManifest, checkPictures, checkWorldFiles, toolMissing, PASS, FAIL, NOT_THERE, CHECKS } from '../../tools/lib/gate-core.mjs';

const sha = (text) => createHash('sha256').update(text).digest('hex');
const buildOrder = readFileSync(rootPath('kit', '08-BUILD-ORDER.md'), 'utf8');

/** A small repo in memory where every line of the Phase 0 gate is met. */
function world() {
  const files = {
    'kit/08-BUILD-ORDER.md': buildOrder,
    'kit/00-README.md': 'kit',
    'index.html': '<html></html>',
    'package-lock.json': '{}',
    'package.json': JSON.stringify({
      scripts: { build: 'vite build', test: 'vitest run', still: 'node tools/still.mjs', budget: 'node tools/budget.mjs', determinism: 'node tools/determinism.mjs', caps: 'node tools/caps.mjs', world: 'node tools/world.mjs', gate: 'node tools/gate.mjs', status: 'node tools/status.mjs', look: 'node tools/look.mjs', clock: 'node tools/clock.mjs' },
      dependencies: { three: 'npm:super-three@0.185.0' }, devDependencies: { vitest: '4.1.12' },
    }),
    'ASSETS.md': '# Assets\n\n## Terms of the tools\n\n| Tool | Terms | Read | Says |\n| --- | --- | --- | --- |\n| Blender | https://www.blender.org/about/license/ | Dec 2, 2026 | free |\n\n## Other\n',
    'references/approved/a.png': 'picture a',
    'references/approved/MANIFEST.sha256': `${sha('picture a')}  a.png\n`,
    'world/inventory.json': '{"i":1}',
    'world/layout.json': '{"l":1}',
    'tests/config.test.mjs': 'test',
    'node_modules/vitest': 'dir',
    'audio/private/.git': 'dir',
  };
  for (const kind of ['still', 'budget', 'determinism', 'caps', 'world', 'gate', 'status', 'look', 'clock']) files[`tools/${kind}.mjs`] = '//';
  for (const f of ['HOUSE-RULES.md', 'PERPLEXITY-FACTS.md', 'quality-bar.md', 'status.md', 'openers.md', 'closing-blocks.md']) files[`kit/shared/${f}`] = f;
  files['kit/PROGRESS.md'] = [
    '# Progress', '', '## Status', '',
    '- Build: in progress. The kit is final.',
    '- Phase: 0 · Ground truth, in progress',
    '- Opener hold: none',
    '- Wake-up: set. One repeating wake-up every 30 minutes.',
    '- Shared rules: `kit/shared/` copied from `studio-workflow` at commit: `f3d58b2`.',
    '- Live address: https://example.invalid/swamp, the private working copy',
    '', '## Opener', '', '```text', 'BUILD MODE', 'Project: Swamp Temple Expedition', '```', '', 'The opener check: no difference.',
    '', '## Sound', '', '- The private sound repo (`elevenlabs.sourceRepo`): created and cloned; a test push to it succeeded.',
    '', '## Workspace record', '', '- To Brandon, attached to a delivered message: a picture was delivered.',
    '- The browser every drawing tool starts. Its version string is read by `npm run caps`; the largest texture it draws is 8192.',
    '- `npm run caps` (`tools/caps.mjs`): the record is `out/work/caps/caps.json`; the largest texture is 8192.',
    '- The cross-machine PSNR of the test scene: 61.2 dB between the lead and a helper.',
    '- One take made here and by a helper on its own machine: the same sha256 hash.',
    '', '## Tool record', '', '- The browser.',
    '', '## Pinned versions', '', '| What | Version | Note |', '| --- | --- | --- |', '| `three` | `npm:super-three@0.185.0` | |', '| `vitest` | 4.1.12 | |', '| Chromium | build 1255 | |', '| Blender | 4.5.17 | |', '| `ffmpeg` | 8.0.1 | |',
    '', '## Render budget', '', '- rough 1.2 s a frame, preview 3.4 s, film 11 s; the load time 2 s.', '- The bake of one light group: 40 s. The first estimate of the whole film: 9 hours.',
    '', '## Push log', '', '- Dec 2, 2026, 5:43 PM MT: `fa59f4d` to `main`, taken at the first try.',
    '', '## Session log', '', '- Dec 2, 2026, 5:33 PM MT: the start check. Pass.', '',
  ].join('\n');
  const config = {
    hold: { liftedWords: 'Brandon, Dec 2: "go"' }, quality: { hours: 36, pickedOn: 'Brandon, Dec 2: "36"' },
    film: { finalResolution: '4K only', finalResolutionWords: 'his words' }, review: { words: 'his words' }, keysPendingWords: 'his words',
    repo: { branch: 'main', maxFileMb: 50 }, elevenlabs: { sourceRepo: { name: 'Swamp-Temple-Expedition-Sound', path: 'audio/private' } },
    keys: { A: { file: 'references/approved/a.png', now: 'references/approved/a.png', sha256: sha('picture a') } }, keysPending: {},
    world: { inventory: { path: 'world/inventory.json', sha256: sha('{"i":1}') }, layout: { path: 'world/layout.json', sha256: sha('{"l":1}') } },
    tiers: { rough: {}, preview: {}, film: {} },
  };
  const ran = [];
  const ctx = {
    config, files, ran,
    read: (p) => (p in files ? files[p] : null),
    exists: (p) => p in files || Object.keys(files).some((f) => f.startsWith(`${p}/`)),
    sha256: (p) => (p in files ? sha(files[p]) : null),
    size: (p) => (p in files ? files[p].length : null),
    list: (dir) => Object.keys(files).filter((f) => f.startsWith(`${dir}/`)),
    run: (cmd, args) => {
      ran.push([cmd, ...args].join(' '));
      if (cmd === 'git' && args[0] === 'rev-parse') return { code: 0, out: 'abc1234\n' };
      if (cmd === 'git' && args[0] === '-C') return { code: 0, out: 'https://github.com/x/Swamp-Temple-Expedition-Sound.git\n' };
      if (cmd === 'git' && args[0] === 'status') return { code: 0, out: '' };
      if (cmd === 'git' && args[0] === 'ls-files') return { code: 0, out: Object.keys(files).join('\0') };
      if (cmd === 'npx') return { code: ctx.testsCode ?? 0, out: ' Test Files  3 passed (3)\n      Tests  20 passed (20)\n' };
      if (cmd === 'node') return { code: ctx.toolCode ?? 0, out: 'world: 44 of 44 checks pass\n' };
      return { code: ctx.buildCode ?? 0, out: 'built in 1s\n' };
    },
  };
  return ctx;
}
const lineOf = (result, words) => result.results.find((r) => r.line.includes(words));

describe('gate: the lines come from the kit', () => {
  it('reads the gate of every phase from kit/08-BUILD-ORDER.md', () => {
    for (let phase = 0; phase <= 7; phase += 1) {
      const gate = gateOf(buildOrder, phase);
      expect(gate, `phase ${phase}`).not.toBe(null);
      expect(gate.lines.length).toBeGreaterThan(1);
    }
    expect(gateOf(buildOrder, 0).name).toBe('Ground truth');
    expect(gateOf(buildOrder, 0).lines[0]).toBe('the start check logged');
    expect(gateOf(buildOrder, 12)).toBe(null);
  });

  it('has a check for every line of the Phase 0 gate as the kit words it today', () => {
    const result = runGate(world(), 0);
    const unwritten = result.results.filter((r) => /no check is written/.test(r.evidence)).map((r) => r.line);
    expect(unwritten).toEqual([]);
  });

  it('reads sections and status lines of the progress file', () => {
    const p = world().files['kit/PROGRESS.md'];
    expect(statusLine(p, 'Opener hold')).toBe('none');
    expect(section(p, 'Render budget')).toContain('bake');
    expect(section(p, 'Nothing')).toBe('');
  });
});

describe('gate: pass, fail and not there', () => {
  it('is met when every line is met, and ends 0', () => {
    const result = runGate(world(), 0);
    expect(result.results.filter((r) => r.status !== PASS)).toEqual([]);
    expect(result.exitCode).toBe(0);
    expect(gateText(result).slice(-1)[0]).toContain('The gate is met.');
  });

  it('prints one line a check', () => {
    const result = runGate(world(), 0);
    expect(gateText(result).length).toBe(result.results.length + 1);
    for (const row of gateText(result).slice(0, -1)) expect(row).toMatch(/^(pass {5}|FAIL {5}|not there) {2}\S/);
  });

  it('takes a tier to be a key whose value is an object, never the note beside the tiers', () => {
    const ctx = world();
    ctx.config.tiers = { rough: { samples: 1 }, preview: { samples: 4 }, film: { samples: 16 }, note: 'Words about the tiers, not a tier.' };
    ctx.config.keys.note = 'Words about the pictures, not a picture.';
    const result = runGate(ctx, 0);
    const line = lineOf(result, 'the timing and the bake');
    expect(line.status).toBe(PASS);
    expect(line.evidence).not.toContain('note');
    expect(lineOf(result, 'the picture hashes match').status).toBe(PASS);
    ctx.files['kit/PROGRESS.md'] = ctx.files['kit/PROGRESS.md'].replace('preview 3.4 s, ', '');
    const short = lineOf(runGate(ctx, 0), 'the timing and the bake');
    expect(short.status).toBe(FAIL);
    expect(short.evidence).toContain('the preview tier');
    expect(short.evidence).not.toContain('the note tier');
  });

  it('fails, and ends 1, when the record of a line is missing', () => {
    const ctx = world();
    ctx.files['kit/PROGRESS.md'] = ctx.files['kit/PROGRESS.md'].replace(/- Live address: .*/, '- Live address: none').replace(/## Render budget\n\n[\s\S]*?\n\n## Push log/, '## Render budget\n\nnone\n\n## Push log');
    const result = runGate(ctx, 0);
    expect(lineOf(result, 'deployed or reason logged').status).toBe(FAIL);
    expect(lineOf(result, 'the timing and the bake').status).toBe(FAIL);
    expect(result.exitCode).toBe(1);
    expect(result.pass).toBe(false);
  });

  it('fails when a picture, a world file or a tool run is wrong', () => {
    const ctx = world();
    ctx.files['references/approved/a.png'] = 'picture a, changed';
    ctx.files['world/layout.json'] = '{"l":2}';
    ctx.toolCode = 1;
    ctx.testsCode = 1;
    const result = runGate(ctx, 0);
    expect(lineOf(result, 'the picture hashes match').status).toBe(FAIL);
    expect(lineOf(result, 'MANIFEST.sha256').status).toBe(FAIL);
    expect(lineOf(result, 'the two world files match').status).toBe(FAIL);
    expect(lineOf(result, '`npm run world` green').status).toBe(FAIL);
    expect(lineOf(result, 'the tests end 0').status).toBe(FAIL);
    expect(checkManifest(ctx).status).toBe(FAIL);
    expect(checkPictures(ctx).status).toBe(FAIL);
    expect(checkWorldFiles(ctx).status).toBe(FAIL);
  });

  it('reports a tool that does not exist yet as not there, never as passed, and ends 2', () => {
    const ctx = world();
    delete ctx.files['tools/budget.mjs'];
    delete ctx.files['tools/world.mjs'];
    delete ctx.files['index.html'];
    delete ctx.files['tests/config.test.mjs'];
    const result = runGate(ctx, 0);
    expect(toolMissing(ctx, 'budget')).toContain('does not exist yet');
    expect(lineOf(result, '`npm run world` green').status).toBe(NOT_THERE);
    expect(lineOf(result, '`npm run budget`').status).toBe(NOT_THERE);
    expect(lineOf(result, '`npm run build`').status).toBe(NOT_THERE);
    expect(lineOf(result, 'config validation').status).toBe(NOT_THERE);
    expect(lineOf(result, 'the commands Phase 0 must have').status).toBe(NOT_THERE);
    expect(result.pass).toBe(false);
    expect(result.exitCode).toBe(2);
    expect(ctx.ran.some((r) => r.includes('tools/world.mjs'))).toBe(false);
  });

  it('takes the record of caps only from a line that names its file', () => {
    const ctx = world();
    ctx.files['kit/PROGRESS.md'] = ctx.files['kit/PROGRESS.md'].replace(/- `npm run caps` \(`tools\/caps\.mjs`\).*\n/, '');
    const result = runGate(ctx, 0);
    expect(lineOf(result, '`npm run caps`, its record').status).toBe(FAIL);
    expect(lineOf(result, 'records, delivery test').status).toBe(FAIL);
  });

  it('runs the tests once however many lines ask for them', () => {
    const ctx = world();
    runGate(ctx, 0);
    expect(ctx.ran.filter((r) => r.startsWith('npx vitest')).length).toBe(1);
  });

  it('prints every line of a later phase as not there until its check is written', () => {
    const later = Math.max(...Object.keys(CHECKS).map(Number)) + 1;
    const result = runGate(world(), later);
    const gate = gateOf(buildOrder, later);
    expect(gate.lines.length).toBeGreaterThan(0);
    expect(result.results.slice(0, gate.lines.length).every((r) => r.status === NOT_THERE && /no check is written/.test(r.evidence))).toBe(true);
    expect(result.pass).toBe(false);
    expect(result.exitCode).not.toBe(0);
  });

  it('fails for a phase the kit does not have', () => {
    expect(runGate(world(), 9).exitCode).toBe(1);
  });
});
