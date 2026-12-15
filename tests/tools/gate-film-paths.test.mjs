// The gate's copy of the film side's one place for the paths of the joined film and its record.
//
// tools/lib/film-paths.mjs is the film commands lane's file: that lane wrote it and holds it, with its own test
// (tests/tools/film-paths.test.mjs there). The gate takes the path of the film tool's record from that file and types
// no name a second time (the lead's ruling on the films: ONE PLACE FOR THE PATHS, a function or constant of the film
// side's library, which the gate takes; no new key of the config). So that the gate's line can be built before the
// two lines join, the file is laid here byte for byte from the film lane (the lead's ruling of Dec 15, 2026, WAY A:
// lay the same file byte for byte, with a test that holds its sha): from agent/film-commands at
// 46ba9138f1665b14d3906a84533dbcc3bfab6108, where git holds it as blob 91cc3f0fd82a80bf0a753698eb8440780fe3b581.
//
// This test holds the file to those bytes, three ways that say one thing: its sha256, its length, and the id git
// gives it. Nothing here is written by this lane: a change to the file is the film lane's, and it shows here as a red
// row. The numbers below then move to the film lane's new file by the lead's word, and never the other way round.
//
// Nothing here starts a command, the gate or the film tool: the file is read as bytes.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { rootPath } from '../../tools/lib/config.mjs';

/** The file, by its place in the tree. */
const FILE = 'tools/lib/film-paths.mjs';
/** What the film lane's file is at agent/film-commands 46ba9138f1665b14d3906a84533dbcc3bfab6108. */
const HELD = {
  sha256: '271190bb0fb350a239a1ff675459beabf67cf42118c77b2caf24f533744d3664',
  bytes: 2741,
  blob: '91cc3f0fd82a80bf0a753698eb8440780fe3b581',
};

const sha256Of = (bytes) => createHash('sha256').update(bytes).digest('hex');
/** The id git gives a file of these bytes: sha1 over the word blob, the length, a zero byte, and the bytes. */
const blobOf = (bytes) => createHash('sha1').update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`), bytes])).digest('hex');

describe('tools/lib/film-paths.mjs is the film lane\'s file, laid here byte for byte (the lead\'s ruling of Dec 15, 2026, WAY A)', () => {
  const bytes = () => readFileSync(rootPath(FILE));

  it('is, byte for byte, the file of agent/film-commands at 46ba9138: its sha256, its length and the id git gives it', () => {
    const now = bytes();
    expect({ sha256: sha256Of(now), bytes: now.length, blob: blobOf(now) }).toEqual(HELD);
  });

  it('is caught by this check: one byte more, one byte less, one letter turned, the row ends of another machine', () => {
    const now = bytes();
    const turned = Buffer.from(now); turned[0] = turned[0] === 0x2f ? 0x20 : 0x2f;
    const bent = [Buffer.concat([now, Buffer.from('\n')]), now.subarray(0, now.length - 1), turned, Buffer.from(now.toString('utf8').replace(/\n/g, '\r\n'))];
    for (const made of bent) {
      expect(sha256Of(made)).not.toBe(HELD.sha256);
      expect(blobOf(made)).not.toBe(HELD.blob);
    }
    // The way of counting is the one git and sha256sum use: held on bytes whose answers are known to all.
    expect(sha256Of(Buffer.alloc(0))).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(blobOf(Buffer.alloc(0))).toBe('e69de29bb2d1d6434b8b29ae775ad8c2e48c5391');
  });
});
