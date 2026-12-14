# READ only: for a tree, every file git does not track (dist/, node_modules/.cache, .vite) by sha256, and whether
# the same bytes lie in a file git tracks at the tree's head (so on GitHub), or how it is made from one.
import hashlib, os, subprocess, sys, collections
tree = sys.argv[1]
def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()
env = dict(os.environ, GIT_OPTIONAL_LOCKS='0')
tracked = subprocess.run(['git', '-C', tree, 'ls-files', '-z'], capture_output=True, env=env).stdout.decode().split('\0')
tracked = [t for t in tracked if t]
tsha = {}
for t in tracked:
    p = os.path.join(tree, t)
    if os.path.isfile(p) and not os.path.islink(p): tsha.setdefault(sha(p), t)
print(f'{tree}: tracked files {len(tracked)}, read {len(tsha)} distinct contents')
def walk(d):
    for r, _, fs in os.walk(os.path.join(tree, d)):
        for f in fs: yield os.path.relpath(os.path.join(r, f), tree)
cache = {}
for f in walk('node_modules/.cache'): cache[sha(os.path.join(tree, f))] = f
named = sum(1 for f in cache.values() if os.path.basename(f).split('-')[0] in tsha)
print(f'node_modules/.cache: {len(cache)} files; same bytes as a tracked file: {sum(1 for s in cache if s in tsha)}; named by the sha256 of a tracked file (<sha256 of the source>-1.glb): {named}')
other = [f for f in cache.values() if os.path.basename(f).split("-")[0] not in tsha]
for f in other[:5]: print('   not named by a tracked file:', f)
kinds = collections.defaultdict(lambda: [0, 0, 0, 0])
rest = []
for f in walk('dist'):
    s = sha(os.path.join(tree, f)); k = kinds[os.path.splitext(f)[1] or f]
    k[0] += 1
    if s in tsha: k[1] += 1
    elif s in cache: k[2] += 1
    else: k[3] += 1; rest.append(f)
print('dist, by ending: files | same bytes as a tracked file | same bytes as a packed model of the cache | neither')
for e, k in sorted(kinds.items()): print(f'   {e}: {k[0]} | {k[1]} | {k[2]} | {k[3]}')
print('dist, neither (the build writes these from tracked files):')
for f in sorted(rest): print('   ', f, os.path.getsize(os.path.join(tree, f)))
for d in ('node_modules/.vite', 'node_modules/.vite-temp'):
    print(d + ':', [f for f in walk(d)])
