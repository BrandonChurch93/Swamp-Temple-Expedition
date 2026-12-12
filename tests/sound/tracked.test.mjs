// The check that no sound piece and no pack is tracked in this repository. The lead, Dec 11, 2026, 1:24 PM MT, as the
// deputy's note n4201 brought it: "No sound piece or pack tracked in the public repository; a check at each landing
// lists none." And of 11:52 AM: "No sound piece goes into the main repository."
//
// The line of the check: `npm test -- tests/sound/tracked.test.mjs`. Where it finds one, the first case fails and
// its message is the list, one line a file, each with how it was found.
//
// What it reads: every path git tracks here (`git ls-files`, which asks of the tree on this machine and opens no
// address), and the first bytes of each tracked file that stands in the work tree. A file is listed:
//   by its ending: an ending of a sound file (SOUND_ENDINGS);
//   by its place: under `public/audio/` or `audio/private/`, the two folders a pack or a piece lies in on a machine
//     that has them, both ignored by this repo; or named as the packer names a pack (pack-NN.<ending>);
//   by its first bytes: the head of a wav, flac, ogg, mp3 with a tag, aiff, au, caf, midi or m4a file, whatever
//     its name says.
// What it does not judge: a film (mp4, webm, mov) is a picture and is not listed, whether or not it carries a sound
// track; and an mp3 with no tag, or raw samples, under a name that is no sound's, has no head to be known by.
// A tree that leaves files out (a sparse one) reads the bytes of those that stand and still reads every name.
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { closeSync, existsSync, openSync, readSync, statSync } from 'node:fs';
import { rootPath } from '../../tools/lib/config.mjs';
import { packFile } from '../../pipeline/sound/lib/pack.mjs';

const SOUND_ENDINGS = [
  'wav', 'wave', 'flac', 'mp3', 'mp2', 'ogg', 'oga', 'opus', 'm4a', 'm4b', 'aac', 'aif', 'aiff', 'aifc', 'wma', 'caf', 'au', 'snd',
  'mid', 'midi', 'weba', 'mka', 'amr', 'ac3', 'wv', 'ape', 'dsf', 'pcm',
];
const SOUND_PLACES = ['public/audio/', 'audio/private/'];
const PACK_NAME = /(^|\/)pack-\d+\.[A-Za-z0-9]+$/;
const ascii = (head, at, n) => head.subarray(at, at + n).toString('latin1');

/** What the first bytes of a file say it is, where they are the head of a sound file; else null. */
function soundByHead(head) {
  if (ascii(head, 0, 4) === 'RIFF' && ascii(head, 8, 4) === 'WAVE') return 'wav';
  if (ascii(head, 0, 4) === 'RF64' && ascii(head, 8, 4) === 'WAVE') return 'wav (rf64)';
  if (ascii(head, 0, 4) === 'fLaC') return 'flac';
  if (ascii(head, 0, 4) === 'OggS') return 'ogg';
  if (ascii(head, 0, 3) === 'ID3') return 'mp3 with a tag';
  if (ascii(head, 0, 4) === 'FORM' && ['AIFF', 'AIFC'].includes(ascii(head, 8, 4))) return 'aiff';
  if (ascii(head, 0, 4) === '.snd') return 'au';
  if (ascii(head, 0, 4) === 'caff') return 'caf';
  if (ascii(head, 0, 4) === 'MThd') return 'midi';
  if (ascii(head, 4, 4) === 'ftyp' && ['M4A ', 'M4B ', 'M4P '].includes(ascii(head, 8, 4))) return 'm4a';
  return null;
}

/** Every path of `paths` that is a sound piece or a pack, each with how it was found. `headOf` gives a file's first bytes, or null. */
function soundAmong(paths, headOf) {
  const found = [];
  for (const path of paths) {
    const ending = path.includes('.') ? path.slice(path.lastIndexOf('.') + 1).toLowerCase() : '';
    const place = SOUND_PLACES.find((p) => path.startsWith(p));
    const head = headOf(path);
    const kind = head ? soundByHead(head) : null;
    if (SOUND_ENDINGS.includes(ending)) found.push(`${path}: by its ending (.${ending})`);
    else if (place) found.push(`${path}: by its place (${place})`);
    else if (PACK_NAME.test(path)) found.push(`${path}: by its name, a pack's`);
    else if (kind) found.push(`${path}: by its first bytes (${kind})`);
  }
  return found;
}

const git = (...args) => spawnSync('git', args, { cwd: rootPath(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
const listed = git('ls-files', '-z');
const tracked = String(listed.stdout).split('\0').filter(Boolean);
let read = 0;
function headOfTracked(path) {
  const at = rootPath(path);
  if (!existsSync(at) || !statSync(at).isFile()) return null;
  const head = Buffer.alloc(16);
  const file = openSync(at, 'r');
  try { readSync(file, head, 0, 16, 0); } finally { closeSync(file); }
  read += 1;
  return head;
}

describe('no sound piece and no pack is tracked in this repository', () => {
  it('lists every sound piece or pack git tracks here, by ending, by place, by name and by first bytes: none', () => {
    expect(listed.status).toBe(0);
    expect(tracked.length).toBeGreaterThan(3000);
    const found = soundAmong(tracked, headOfTracked);
    expect(found).toEqual([]);
    // Every name was read; the first bytes of every tracked file that stands in this tree were read.
    expect(read).toBeGreaterThan(0);
    expect(read).toBeLessThanOrEqual(tracked.length);
    expect(read).toBe(tracked.filter((p) => existsSync(rootPath(p)) && statSync(rootPath(p)).isFile()).length);
  });

  it('the two folders a pack or a piece lies in are ignored by this repo, so a plain `git add` takes none of them', () => {
    for (const path of ['public/audio/pack-01.flac', 'public/audio/anything', 'audio/private/sfx/ship/A01.1.wav', 'audio/private/packs/pack-01.flac', 'audio/private/sfx/source/A01.1.wav']) {
      expect(git('check-ignore', '-q', path).status, path).toBe(0);
    }
    // And text of sound that IS tracked is not ignored: the list, the ledger, the index's place.
    for (const path of ['audio/ALLOW-LIST.csv', 'audio/LEDGER.csv', 'audio/packs.json']) expect(git('check-ignore', '-q', path).status, path).toBe(1);
  });

  it('the control: the same search finds a piece by each of its four ways, and takes no text or film for one', () => {
    const heads = new Map([
      ['docs/notes.txt', Buffer.from('fLaC\0\0\0\x22 and so on.')],
      ['src/data.bin', Buffer.from('RIFF\x24\x08\0\0WAVEfmt ')],
      ['out/a.dat', Buffer.from('OggS\0\x02\0\0\0\0\0\0\0\0\0\0')],
      ['out/b.dat', Buffer.from('ID3\x04\0\0\0\0\0\0\0\0\0\0\0\0')],
      ['out/c.dat', Buffer.from('FORM\0\0\0\x10AIFFCOMM')],
      ['out/d.dat', Buffer.from('\0\0\0\x20ftypM4A \0\0\0\0')],
      ['out/e.dat', Buffer.from('MThd\0\0\0\x06\0\x01\0\x02\0\x60\0\0')],
      ['out/look/a-film.mp4', Buffer.from('\0\0\0\x20ftypisom\0\0\x02\0')],
      ['kit/12-SOUND.md', Buffer.from('# Sound\n\nA wav is a')],
      ['src/capture/cue-sound.ts', Buffer.from('// The sound of a')],
    ]);
    const paths = [
      'audio/ALLOW-LIST.csv', 'audio/LEDGER.csv', 'audio/packs.json', 'audio/records/A01.md', 'kit/12-SOUND.md', 'src/capture/cue-sound.ts',
      'pipeline/sound/lib/wav.mjs', 'tests/sound/pack.test.mjs', 'out/look/a-film.mp4', 'planning/a-film.webm', 'src/wave.ts', 'docs/flac.md',
      'a/take.wav', 'a/TAKE.WAV', 'b/pack.flac', 'c/x.mp3', 'c/x.ogg', 'c/x.opus', 'c/x.m4a', 'c/x.aiff', 'c/x.mid',
      'public/audio/pack-01.flac', 'public/audio/readme.txt', 'audio/private/sfx/ship/PLACED.json', `elsewhere/${packFile(1)}`, 'elsewhere/pack-02.bin',
      'docs/notes.txt', 'src/data.bin', 'out/a.dat', 'out/b.dat', 'out/c.dat', 'out/d.dat', 'out/e.dat',
    ];
    expect(soundAmong(paths, (p) => heads.get(p) ?? null)).toEqual([
      'a/take.wav: by its ending (.wav)', 'a/TAKE.WAV: by its ending (.wav)', 'b/pack.flac: by its ending (.flac)', 'c/x.mp3: by its ending (.mp3)',
      'c/x.ogg: by its ending (.ogg)', 'c/x.opus: by its ending (.opus)', 'c/x.m4a: by its ending (.m4a)', 'c/x.aiff: by its ending (.aiff)',
      'c/x.mid: by its ending (.mid)',
      'public/audio/pack-01.flac: by its ending (.flac)', 'public/audio/readme.txt: by its place (public/audio/)',
      'audio/private/sfx/ship/PLACED.json: by its place (audio/private/)', 'elsewhere/pack-01.flac: by its ending (.flac)',
      'elsewhere/pack-02.bin: by its name, a pack\'s',
      'docs/notes.txt: by its first bytes (flac)', 'src/data.bin: by its first bytes (wav)', 'out/a.dat: by its first bytes (ogg)',
      'out/b.dat: by its first bytes (mp3 with a tag)', 'out/c.dat: by its first bytes (aiff)', 'out/d.dat: by its first bytes (m4a)',
      'out/e.dat: by its first bytes (midi)',
    ]);
    // The ending the packer gives a pack is one the search knows.
    expect(SOUND_ENDINGS).toContain(packFile(1).split('.').pop());
  });
});
