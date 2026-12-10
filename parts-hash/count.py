#!/usr/bin/env python3
# Scratch of tools_builder for the paper on the hash term (n3637 A). Reads parts/PARTS.json AT A COMMIT by git show;
# no file of the clone is edited. Usage: python3 count.py <commit> [--rows]
import json, subprocess, sys, collections
commit = sys.argv[1]
reg = json.loads(subprocess.run(['git', 'show', f'{commit}:parts/PARTS.json'], capture_output=True, text=True, check=True).stdout)
rows = [dict(r, unit=u) for u, body in reg['units'].items() for r in body['parts']]
print(f'register at {commit}: {len(rows)} rows; counts in the file: {json.dumps(reg["counts"])}')
by_state = collections.Counter(('ended' if r.get('mark') == 'ended' else r['state']) for r in rows)
print('rows by state (ended apart):', dict(by_state))
built = [r for r in rows if r['state'] == 'built' and r.get('mark') != 'ended']
kinds = collections.OrderedDict()
def kind(r):
    was = r.get('standInSha256')
    now = {f['path']: f['sha256'] for f in r['files']}
    if was is None: return 'N no stand-in sums kept (standInSha256 null)'
    if not was: return 'E stand-in sums kept, empty'
    common = [p for p in was if p in now]
    same = [p for p in common if was[p] == now[p]]
    added = [p for p in now if p not in was]
    gone = [p for p in was if p not in now]
    if len(common) > 0 and len(same) == len(common) and not added and not gone: return 'A same paths, every sum the stand-in\'s (nothing added, nothing gone)'
    if len(same) == len(common) and len(common) > 0 and added and not gone: return 'B every stand-in file still listed with its stand-in sum; files added'
    if len(same) == len(common) and len(common) > 0 and gone and not added: return 'C every file now listed is at its stand-in sum; a stand-in file left the list'
    if len(same) == len(common) and len(common) > 0: return 'D every file in both lists at its stand-in sum; files added and files gone'
    if len(common) == 0: return 'F no path in both lists (all files new)'
    if len(same) > 0: return 'G some files in both lists changed, some not'
    return 'H every file in both lists changed'
for r in built: kinds.setdefault(kind(r), []).append(r)
print(f'built rows, not ended: {len(built)}')
for k in sorted(kinds): print(f'  {len(kinds[k]):4d}  {k}')
allnow = lambda r: all((r.get('standInSha256') or {}).get(f['path']) == f['sha256'] for f in r['files']) and bool(r.get('standInSha256'))
every_now = [r for r in built if allnow(r)]
print(f'built rows whose EVERY file now listed stands at the sum kept for it in standInSha256: {len(every_now)}')
by = collections.Counter((r['unit'], r['madeOf']['by']) for r in every_now)
for (u, b), n in sorted(by.items()): print(f'  {n:4d}  {u}  made by {b}')
if '--rows' in sys.argv:
    for r in every_now:
        print('ROW', r['unit'], r['id'], '|', r['madeOf']['by'], '|', json.dumps(r['madeOf'].get('script')), '|', ' '.join(f['path'] for f in r['files']), '| was:', ' '.join(r['standInSha256']))
