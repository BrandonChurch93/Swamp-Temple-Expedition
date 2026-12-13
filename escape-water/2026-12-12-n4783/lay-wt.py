# A scratch of tools_builder (n3790; n4783: the worktree is named on the command line): lays in the named worktree, outside its sparse patterns, the files of HEAD under
# public/ and references/approved that the build and the gate read: a hard link to the main clone's file where its blob
# is HEAD's, else the blob written from git. Writes into no file that is there. Run after every merge in water-wt (a
# merge takes such files out of a sparse tree again). Run: python3 out/work/play/lay.py  (from the main clone's root)
import os, subprocess
import sys
M = '/home/user/workspace/Swamp-Temple-Expedition'; W = M + '/' + sys.argv[1]
env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
out = subprocess.run(['git', '-C', W, 'ls-tree', '-r', '-z', 'HEAD', '--', 'public', 'references/approved'], capture_output=True, check=True, env=env).stdout.decode()
rows = [r for r in out.split('\0') if r]
want = [(r.split('\t', 1)[1], r.split('\t', 1)[0].split()[2]) for r in rows]
todo = [(p, b) for p, b in want if not os.path.lexists(f'{W}/{p}')]
have = [(p, b) for p, b in todo if os.path.isfile(f'{M}/{p}')]
got = subprocess.run(['git', '-C', M, 'hash-object', '--stdin-paths'], input='\n'.join(p for p, _ in have).encode(), capture_output=True, check=True).stdout.decode().split()
same = {p for (p, b), h in zip(have, got) if h == b}
linked = written = 0
for p, b in todo:
    os.makedirs(os.path.dirname(f'{W}/{p}'), exist_ok=True)
    if p in same: os.link(f'{M}/{p}', f'{W}/{p}'); linked += 1
    else:
        data = subprocess.run(['git', '-C', W, 'cat-file', 'blob', b], capture_output=True, check=True, env=env).stdout
        with open(f'{W}/{p}', 'xb') as f: f.write(data)
        written += 1
print(f'of {len(want)} files of HEAD under public/ and references/approved: {len(want) - len(todo)} were there, {linked} linked, {written} written from git')
