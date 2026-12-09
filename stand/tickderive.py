# n3404, point 4: every tracked text line that names a tick after 28682 (ticklist2.py's rows), each derived anew from
# its state: old tick, the state it lies in in the kept take, ticks into the state, new tick (the state's begin in
# the new take plus the ticks into it). The takes' own counts (41,080 and older counts) are named as counts.
import json, sys, re
K = json.load(open(sys.argv[1])); N = json.load(open(sys.argv[2])); rows = open(sys.argv[3]).read().split('\n')
kb = [(r['at'], r['tick']) for r in K['rows']]; nb = [r['tick'] for r in N['rows']]
def derive(t):
    if t > K['ticks']: return None
    i = max(j for j, (_, b) in enumerate(kb) if b <= t)
    return kb[i][0], t - kb[i][1], nb[i] + t - kb[i][1]
records = ('REPORT', 'PROGRESS', 'parts/reports/', 'ASSETS.md', 'records/')
out = {'read': [], 'record': []}
for l in rows:
    m = re.match(r'(.+?):(\d+): (\d+): (.*)', l)
    if not m: continue
    f, line, t, text = m.group(1), int(m.group(2)), int(m.group(3)), m.group(4)
    d = derive(t)
    s = f"{f}:{line}: old {t}: " + ("past the kept take's end (41,080): a count or no tick" if d is None else f"{d[0]}, {d[1]} ticks in, new {d[2]} ({d[2]-t:+d})")
    out['record' if any(k in f for k in records) else 'read'].append(s + (f" | {text[:110]}" if not any(k in f for k in records) else ''))
print(f"A. Files that code, a test or a tool reads, or the kit's own text: {len(out['read'])} lines"); print('\n'.join(out['read']))
print(f"\nB. Reports and records of earlier takes (each line names the take it was measured on by its date): {len(out['record'])} lines"); print('\n'.join(out['record']))
