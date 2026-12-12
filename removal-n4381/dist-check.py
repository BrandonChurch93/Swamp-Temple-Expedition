# Scratch check for note n4381, point 2: is every file of a trial worktree's dist either the same bytes as the file
# at the same path under that worktree's public/, or the same bytes as a file of its packed-model cache, or a file
# the build itself writes (html, js, json, txt)? Reads only. Run: python3 dist-check.py
import hashlib, os
T = '/home/user/workspace/Swamp-Temple-Expedition/out/work'
def sha(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for c in iter(lambda: f.read(1 << 20), b''): h.update(c)
    return h.hexdigest()
for w in ('t1A', 't1B'):
    cache = set()
    for d, _, fs in os.walk(f'{T}/{w}/node_modules/.cache/showcase-packed-models'):
        cache.update(sha(os.path.join(d, f)) for f in fs)
    dist = f'{T}/{w}/dist'; n = {'public': 0, 'cache': 0, 'build': 0}; other = []
    for d, _, fs in os.walk(dist):
        for f in fs:
            p = os.path.join(d, f); rel = os.path.relpath(p, dist); pub = f'{T}/{w}/public/{rel}'
            if os.path.exists(pub) and sha(pub) == sha(p): n['public'] += 1
            elif sha(p) in cache: n['cache'] += 1
            elif f.rsplit('.', 1)[-1] in ('html', 'js', 'json', 'txt'): n['build'] += 1
            else: other.append(rel)
    print(w, n, 'other', len(other), other[:5])
