# reads one gathered sheet against the kit by code (a reader; it changes nothing): python3 sheet-check.py <name> <base commit> [own]
import sys, re, subprocess, json
R = '/home/user/workspace/ste'; name, base = sys.argv[1], sys.argv[2]; own = len(sys.argv) > 3
L = open(f'{R}/out/work/sheets-read/{name}.md').read().split('\n')
cache = {}
def kit(path):
    if path not in cache:
        cache[path] = subprocess.run(['git', '-C', R, 'show', f'{base}:{path}'], capture_output=True, text=True, check=True).stdout.split('\n')
    return cache[path]
def heading(path, n):   # the nearest heading above line n (1-based)
    K = kit(path)
    for k in range(n - 1, -1, -1):
        m = re.match(r'^(#+) (.*)$', K[k])
        if m: return m.group(2)
    return None
cit = []; bad = []; infence = False; ownlines = []; i = 0
while i < len(L):
    l = L[i]
    if l.startswith('```'):
        infence = not infence; i += 1; continue
    if infence: i += 1; continue
    m = re.match(r'^`([^`]+)`, (.*), line (\d+):$', l)
    if m:
        path, head, n = m.group(1), m.group(2), int(m.group(3)); j = i + 1
        while L[j].strip() == '': j += 1
        K = kit(path); want = K[n - 1] if n <= len(K) else None
        if L[j].startswith('> '): got = L[j][2:]; i = j + 1
        elif L[j].startswith('|'):
            got = L[j + 2]; i = j + 3
            # the table's head and rule lines must be the kit's own, above the row
            hk = [k for k in range(n - 1, -1, -1) if not K[k].startswith('|')]; top = (hk[0] + 1) if hk else 0
            if K[top] != L[j] or K[top + 1] != L[j + 1]: bad.append((i, path, n, 'TABLE HEAD DIFFERS'))
        else: got = None; bad.append((i, path, n, 'NO BODY')); i = j
        hh = heading(path, n)
        if got != want: bad.append((i, path, n, 'TEXT DIFFERS'))
        if hh is None or (hh != head and not hh.endswith(head) and head not in hh): bad.append((i, path, n, f'HEADING: sheet "{head}" kit "{hh}"'))
        cit.append((path, n)); continue
    if l.strip() and own: ownlines.append((i + 1, l))
    i += 1
print(f'{name}: {len(L)} lines; {len(cit)} copied lines; faults {len(bad)}')
for b in bad: print('  FAULT', b)
by = {}
for p, n in cit: by.setdefault(p, []).append(n)
for p in by:
    ns = by[p]; print(f'  {p}: {len(ns)} lines, in rising order {ns == sorted(ns)}, twice {sorted(set(x for x in ns if ns.count(x) > 1))}')
json.dump(by, open(f'{R}/out/work/sheets-read/{name}.cited.json', 'w'))
if own:
    for n, l in ownlines: print(f'{n}: {l[:1500]}')
