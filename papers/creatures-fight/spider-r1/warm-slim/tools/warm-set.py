# warm-set.py <look file> <path=value>...: sets rows of the look file for a trial, by text, so that every other byte stands
# (the file holds numbers such as 12.0, which a plain read and write would change). A path is keys joined by '/'; a value is
# a number or a list as [a,b,c], written as given. Notes are left as they stand: a trial, not a hand-in.
import sys, re
path, sets = sys.argv[1], sys.argv[2:]
lines = open(path, encoding='utf8').read().split('\n')
def find(keys):
    at, end = 0, len(lines)
    for d, k in enumerate(keys):
        pad = '  ' * (d + 1); want = pad + '"' + k + '":'
        hit = [i for i in range(at, end) if lines[i].startswith(want)]
        if len(hit) != 1: sys.exit(f'{"/".join(keys)}: {len(hit)} lines for {k}')
        at = hit[0]
        if lines[at].rstrip().endswith(('{', '[')):
            close = pad + (']' if lines[at].rstrip().endswith('[') else '}')
            end = next(i for i in range(at + 1, len(lines)) if lines[i].startswith(close) and lines[i][len(close):] in ('', ','))
        else: end = at
    return at, end, '  ' * len(keys)
for s in sets:
    p, v = s.split('=', 1); keys = p.split('/'); at, end, pad = find(keys)
    if v.startswith('['):
        vals = v.strip('[]').split(','); old = [l.strip().rstrip(',') for l in lines[at + 1:end]]
        lines[at + 1:end] = [pad + '  ' + x.strip() + (',' if i < len(vals) - 1 else '') for i, x in enumerate(vals)]
        print(f'{p}: [{",".join(old)}] -> [{",".join(x.strip() for x in vals)}]')
    else:
        m = re.match(r'^(\s*"[^"]+": )([-0-9.e]+)(,?)$', lines[at])
        if not m: sys.exit(f'{p}: not a number line')
        print(f'{p}: {m.group(2)} -> {v}'); lines[at] = m.group(1) + v + m.group(3)
open(path, 'w', encoding='utf8').write('\n'.join(lines))
