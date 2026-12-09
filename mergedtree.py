# Scratch: a tree of the batch's base with the hands' head merged in (git merge-tree --write-tree, no branch and no commit) beside the repo, made of hard links where main's blob is the head's blob and of
# `git show` where it differs; then every file is hashed and held to main's own blob id. Nothing is drawn.
import os, subprocess, sys
repo = '/home/user/workspace/Swamp-Temple-Expedition'
dst = '/home/user/workspace/hands-merged-tree'
def tree(rev):
    out = subprocess.run(['git', 'ls-tree', '-r', '-z', rev], cwd=repo, capture_output=True, check=True).stdout.decode()
    rows = {}
    for row in out.split('\0'):
        if not row: continue
        meta, path = row.split('\t', 1)
        mode, kind, sha = meta.split(' ')
        rows[path] = (mode, sha)
    return rows
rev = subprocess.run(['git', 'rev-parse', 'beee98932fd205669c54f6ef4a8158d8cd04dd82'], cwd=repo, capture_output=True, text=True, check=True).stdout.strip()
main, head = tree(rev), tree('HEAD')
assert not os.path.exists(dst)
linked = shown = 0
for path, (mode, sha) in main.items():
    to = os.path.join(dst, path)
    os.makedirs(os.path.dirname(to), exist_ok=True)
    assert mode in ('100644', '100755'), (mode, path)
    if head.get(path) == (mode, sha):
        os.link(os.path.join(repo, path), to); linked += 1
    else:
        blob = subprocess.run(['git', 'show', rev + ':' + path], cwd=repo, capture_output=True, check=True).stdout
        open(to, 'wb').write(blob); shown += 1
        if mode == '100755': os.chmod(to, 0o755)
os.symlink(os.path.join(repo, 'node_modules'), os.path.join(dst, 'node_modules'))
paths = sorted(main)
got = subprocess.run(['git', 'hash-object', '--no-filters', '--stdin-paths'], cwd=dst, input='\n'.join(paths) + '\n', capture_output=True, text=True, check=True).stdout.split()
bad = [p for p, g in zip(paths, got) if g != main[p][1]]
print('main', rev, 'files', len(paths), 'linked', linked, 'shown', shown, 'hashed', len(got), 'not main blob', len(bad), bad[:5])
