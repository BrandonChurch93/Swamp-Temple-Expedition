#!/usr/bin/env python3
"""S1: no file of sound in any commit of the branch. Run in the work tree. Reads git alone; prints counts and names.
(1) every file the branch's commits add or change against main: its ending, its first bytes, whether it is text;
(2) every path the head's tree holds: none with an ending of sound; (3) every blob the branch's commits bring that
main does not hold: the first bytes of each."""
import subprocess, sys
BASE = sys.argv[1]
ENDINGS = ('.wav', '.wave', '.flac', '.mp3', '.ogg', '.oga', '.opus', '.m4a', '.aac', '.aif', '.aiff', '.wma', '.webm',
           '.mp4', '.caf', '.pcm', '.raw', '.au', '.mka', '.weba', '.mid', '.midi')
MAGIC = [(b'RIFF', 'RIFF (wav)'), (b'fLaC', 'flac'), (b'ID3', 'mp3 (ID3)'), (b'OggS', 'ogg'), (b'FORM', 'aiff'),
         (b'\x1aE\xdf\xa3', 'webm or matroska'), (b'.snd', 'au'), (b'caff', 'caf'), (b'MThd', 'midi')]
def git(*a, text=True):
    r = subprocess.run(['git', *a], capture_output=True)
    if r.returncode != 0: sys.exit(f"git {' '.join(a)} failed: {r.stderr.decode()}")
    return r.stdout.decode() if text else r.stdout
def kind(b):
    for m, name in MAGIC:
        if b.startswith(m): return name
    if len(b) > 11 and b[4:8] == b'ftyp': return 'mp4 or m4a'
    if len(b) > 1 and b[0] == 0xFF and (b[1] & 0xE0) == 0xE0: return 'mpeg frame'
    return None
bad = 0
head = git('rev-parse', 'HEAD').strip()
print(f"base {git('rev-parse', BASE).strip()}, head {head}")
commits = git('rev-list', f'{BASE}..HEAD').split()
print(f"commits on the branch that main does not hold: {len(commits)}")
print("(1) files the branch adds or changes against the base:")
for line in git('diff', '--name-status', BASE, 'HEAD').splitlines():
    st, path = line.split('\t')[0], line.split('\t')[-1]
    blob = b'' if st == 'D' else git('show', f'HEAD:{path}', text=False)
    k = kind(blob[:16]); nul = b'\x00' in blob
    try: blob.decode('utf-8'); text = True
    except UnicodeDecodeError: text = False
    ending = path.lower().endswith(ENDINGS)
    wrong = bool(k) or nul or not text or ending
    bad += wrong
    print(f"  {st} {path}: {len(blob)} bytes, utf-8 text {'yes' if text else 'NO'}, a NUL byte {'YES' if nul else 'no'}, "
          f"first bytes of a sound format {k or 'no'}, an ending of sound {'YES' if ending else 'no'}")
paths = git('ls-tree', '-r', '--name-only', 'HEAD').splitlines()
named = [p for p in paths if p.lower().endswith(ENDINGS)]
base_named = [p for p in git('ls-tree', '-r', '--name-only', BASE).splitlines() if p.lower().endswith(ENDINGS)]
print(f"(2) paths in the head's tree: {len(paths)}; with an ending of sound: {len(named)}; in the base's tree: {len(base_named)}")
for p in named: print(f"  {p}")
bad += len([p for p in named if p not in base_named])
new = [l.split(' ', 1) for l in git('rev-list', '--objects', '--no-object-names', f'{BASE}..HEAD').split()]
blobs = 0
for (sha,) in new:
    if git('cat-file', '-t', sha).strip() != 'blob': continue
    blobs += 1
    k = kind(git('cat-file', 'blob', sha, text=False)[:16])
    if k: bad += 1; print(f"  blob {sha}: first bytes of {k}")
print(f"(3) blobs the branch's commits bring that the base does not hold: {blobs}; with the first bytes of a sound format: see above, none listed means none")
print(f"FILES OF SOUND FOUND: {bad}")
sys.exit(1 if bad else 0)
