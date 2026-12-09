# reads the fenced copies of one gathered sheet against config/showcase.json and world/layout.json at a commit (a reader; it changes nothing): python3 sheet-fences.py <name> <base commit>
import sys, re, subprocess, json
R = '/home/user/workspace/ste'; name, base = sys.argv[1], sys.argv[2]
L = open(f'{R}/out/work/sheets-read/{name}.md').read().split('\n')
show = lambda p: subprocess.run(['git', '-C', R, 'show', f'{base}:{p}'], capture_output=True, text=True, check=True).stdout
C = json.loads(show('config/showcase.json')); W = json.loads(show('world/layout.json'))
def walk(node, path=''):
    yield path, node
    if isinstance(node, dict):
        for k, v in node.items(): yield from walk(v, f'{path}.{k}')
    elif isinstance(node, list):
        for k, v in enumerate(node): yield from walk(v, f'{path}[{k}]')
nodes = [('config' + p, n) for p, n in walk(C)] + [('layout' + p, n) for p, n in walk(W)]
def find(v):
    hit = [p for p, n in nodes if type(n) == type(v) and n == v]
    if hit: return 'equal: ' + hit[0] + (f' (+{len(hit) - 1} more)' if len(hit) > 1 else '')
    if isinstance(v, dict):
        for p, n in nodes:
            if isinstance(n, dict) and set(v) <= set(n) and all(n[k] == v[k] for k in v):
                return f'equal but for the keys left out {sorted(set(n) - set(v))}: {p}'
    return None
area = [a for a in W['areas'] if a.get('unit') == name]; area = area[0] if area else None
i = 0; n_ok = n_bad = 0; label = ''
while i < len(L):
    if L[i].startswith('```'):
        j = i + 1
        while not L[j].startswith('```'): j += 1
        body = L[i + 1:j]; txt = '\n'.join(body); res = None
        try:
            v = json.loads(txt); res = find(v)
        except Exception:
            try:
                items = [json.loads(b) for b in body if b.strip()]
                m = re.match(r'^`(\w+)` \((\d+)\):$', label)
                if m and area is not None and m.group(1) in area:
                    src = area[m.group(1)]; res = f'equal, in order, to the area\'s `{m.group(1)}` ({len(src)})' if (src == items and int(m.group(2)) == len(src)) else None
                    if res is None: res2 = [find(x) for x in items]; res = None if any(r is None for r in res2) else f'each of {len(items)} found, NOT the area\'s whole list ({len(src)}): ' + '; '.join(sorted(set(re.sub(r"\[\d+\]$", "[]", r.split(": ")[-1].split(" (+")[0]) for r in res2)))
                else:
                    res2 = [find(x) for x in items]
                    res = None if (not items and not (m and m.group(2) == '0')) or any(r is None for r in res2) else f'each of {len(items)} found: ' + '; '.join(sorted(set(re.sub(r"\[\d+\]", "[]", r.split(": ")[-1].split(" (+")[0]) for r in res2)))
                    if not items and m and area is not None: res = 'empty, as the area has it' if area.get(m.group(1), []) == [] else None
            except Exception as e: res = None
        if res: n_ok += 1; print(f'  ok   {i + 1}: {label[:90]} -> {res[:230]}')
        else: n_bad += 1; print(f'  FAULT {i + 1}: {label[:120]} | {txt[:160]!r}')
        i = j + 1; continue
    if L[i].strip(): label = L[i]
    i += 1
print(f'{name}: fences ok {n_ok}, faults {n_bad}')
