# lists the lines of kit/02-SUBJECT.md that hold one of a unit's own words and are not copied into its sheet (a reader): python3 sheet-cover.py <name> <base> <regex> [chars]
import sys, re, json, subprocess
R = '/home/user/workspace/ste/'; name, base, rx = sys.argv[1], sys.argv[2], re.compile(sys.argv[3], re.I); w = int(sys.argv[4]) if len(sys.argv) > 4 else 170
K = subprocess.run(['git', '-C', R, 'show', base + ':kit/02-SUBJECT.md'], capture_output=True, text=True, check=True).stdout.split('\n')
c = set(json.load(open(R + f'out/work/sheets-read/{name}.cited.json'))['kit/02-SUBJECT.md'])
hits = [(n + 1, l) for n, l in enumerate(K) if rx.search(l) and (n + 1) not in c]
print(f'{name}: kit/02-SUBJECT.md {len(K)} lines; copied {len(c)}; not copied and holding a word: {len(hits)}')
for n, l in hits:
    m = rx.search(l); s = max(0, m.start() - 60); print(f'  {n}: {"…" if s else ""}{l[s:s + w]}')
