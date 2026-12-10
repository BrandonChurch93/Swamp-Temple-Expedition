#!/usr/bin/env python3
# Scratch of tools_builder for the paper on the hash term (n3637 A, part ii). Every read is by git (show, log) at a
# commit; no file of the clone is edited. GIT_NO_LAZY_FETCH=1 is set for every call. Usage: python3 history.py <commit>
import json, subprocess, sys, os, functools, collections
os.environ['GIT_NO_LAZY_FETCH'] = '1'
M = sys.argv[1]
def git(*a, ok=True):
    r = subprocess.run(['git', *a], capture_output=True, text=True)
    if ok and r.returncode != 0: raise SystemExit(f'git {" ".join(a)}: {r.stderr}')
    return r.stdout
@functools.lru_cache(None)
def js(commit, path):
    r = subprocess.run(['git', 'show', f'{commit}:{path}'], capture_output=True, text=True)
    if r.returncode != 0: return None
    try: return json.loads(r.stdout)
    except Exception: return None
def regrow(commit, rid):
    reg = js(commit, 'parts/PARTS.json')
    if not reg: return None
    for u, body in (reg.get('units') or {}).items():
        for r in body.get('parts', []):
            if r.get('id') == rid: return r
    return None
def listrow(commit, unit, rid):
    d = js(commit, f'src/scenes/{unit}/parts.json')
    if not d: return None
    return next((r for r in d.get('parts', []) if r.get('id') == rid), None)
def stamp(c): return git('log', '-1', '--format=%h %ad', '--date=format-local:%b %d %H:%M', c).strip()
os.environ['TZ'] = 'America/Boise'
reg = js(M, 'parts/PARTS.json')
rows = [dict(r, unit=u) for u, body in reg['units'].items() for r in body['parts']]
built = [r for r in rows if r['state'] == 'built' and r.get('mark') != 'ended']
the54 = [r for r in built if r.get('standInSha256') and all(r['standInSha256'].get(f['path']) == f['sha256'] for f in r['files'])]
print(f'# at {M}: {len(the54)} built rows whose every file stands at the sum kept in standInSha256 (tool: out/work/parts-hash/history.py; times Mountain)')
# main's own line (first parent), oldest first, the commits that changed the register
fp = git('log', '--first-parent', '--format=%H', M, '--', 'parts/PARTS.json').split()[::-1]
lastfile = functools.lru_cache(None)(lambda path: git('log', '-1', '--format=%H', M, '--', path).strip())
lastfile_fp = functools.lru_cache(None)(lambda path: git('log', '-1', '--first-parent', '--format=%H', M, '--', path).strip())
def listcommits(unit):
    out = git('log', '--format=%H %P', M, '--', f'src/scenes/{unit}/parts.json').strip().split('\n')
    return [l.split() for l in out][::-1]
LC = {u: listcommits(u) for u in sorted({r['unit'] for r in the54})}
isglb = lambda p: p.startswith('public/models/') and p.endswith('.glb')
shared = collections.OrderedDict()
out = []
for r in the54:
    rid, unit = r['id'], r['unit']
    # 1. the register on main's own line: the commit at which the row first reads built, and the row before it
    flip = None; before = None
    prev = None
    for c in fp:
        row = regrow(c, rid)
        if row and row['state'] == 'built' and (prev is None or prev['state'] != 'built'): flip = c; before = prev
        prev = row if row else prev
    same_files = before is not None and [(f['path'], f['sha256']) for f in before['files']] == [(f['path'], f['sha256']) for f in r['files']]
    # the last writing of the register on main's line in which the row read stand-in and named no made file
    grey = None; first_made = None
    for c in fp:
        row = regrow(c, rid)
        if not row: continue
        if row['state'] == 'stand-in' and not any(isglb(f['path']) for f in row['files']): grey = (c, row)
        if row['state'] == 'stand-in' and any(isglb(f['path']) for f in row['files']) and first_made is None: first_made = (c, row)
    # 2. the folder's list: the commits (any line) at which the row's state turns from stand-in to built against the first parent; and at which a made file first stands in its files
    lflip = []; lmade = []
    for c, *parents in LC[unit]:
        now = listrow(c, unit, rid)
        was = listrow(parents[0], unit, rid) if parents else None
        if now and now.get('state') == 'built' and was and was.get('state') == 'stand-in': lflip.append((c, len(parents) > 1, was, now))
        nowglb = bool(now) and any(isglb(f) for f in now['madeOf']['files'])
        wasglb = bool(was) and any(isglb(f) for f in was['madeOf']['files'])
        if nowglb and not wasglb: lmade.append((c, len(parents) > 1, now.get('state')))
    glbs = [f['path'] for f in r['files'] if isglb(f['path'])]
    others = [f['path'] for f in r['files'] if not isglb(f['path'])]
    for p in others: shared.setdefault(p, None)
    out.append(dict(r=r, flip=flip, before=before, same_files=same_files, grey=grey, first_made=first_made, lflip=lflip, lmade=lmade, glbs=glbs, others=others))
print('\n## The files that rows share: the commit that last changed each (git log -1 <main> -- <path>; then the same with --first-parent: where main\'s own line took it)')
for p in shared: print(f'  {p}: {stamp(lastfile(p))}; on main\'s line {stamp(lastfile_fp(p))}')
print('\n## The rows')
n = 0
for o in out:
    r = o['r']; n += 1
    print(f"\n{n}. {r['id']}  ({r['unit']}; made by {r['madeOf']['by']}, script {r['madeOf']['script']['branch']} {r['madeOf']['script']['commit']} {r['madeOf']['script']['path']})")
    for g in o['glbs']: print(f"   made file {g.split('/')[-1]}: last changed {stamp(lastfile(g))}; on main's line {stamp(lastfile_fp(g))}")
    newest = max((lastfile(f['path']) for f in r['files']), key=lambda c: int(git('log', '-1', '--format=%ct', c)))
    print(f"   newest change to any of its {len(r['files'])} files: {stamp(newest)}")
    for c, merge, was, now in o['lflip']:
        chg = sorted(set(now['madeOf']['files']) ^ set(was['madeOf']['files']))
        print(f"   state in the folder's list: stand-in to built at {stamp(c)}{' (a merge)' if merge else ''}; its files in the list {'the same before and after' if not chg else 'changed with it: ' + ', '.join(chg)}; by before: {was['madeOf']['by']}")
    if not o['lflip']: print('   state in the folder\'s list: NO commit found at which it turns against its first parent')
    print(f"   state in the register on main's line: built from {stamp(o['flip']) if o['flip'] else 'NOT FOUND'}; the row just before: {('state ' + o['before']['state'] + ', by ' + o['before']['madeOf']['by'] + ', files and sums ' + ('THE SAME as now' if o['same_files'] else 'NOT the same as now')) if o['before'] else 'no row'}")
    for c, merge, st in o['lmade']: print(f"   a made file first stands in its row of the folder's list at {stamp(c)}{' (a merge)' if merge else ''}, the row then in state {st}")
    if o['first_made']: print(f"   register on main's line: first written as stand-in WITH a made file at {stamp(o['first_made'][0])}")
    if o['grey']:
        c, row = o['grey']
        print(f"   register on main's line: last written as stand-in with NO made file at {stamp(c)}: " + '; '.join(f"{f['path']} {f['sha256'][:12]}" for f in row['files']))
    else: print("   register on main's line: NEVER written as stand-in with no made file")
json.dump([{ 'id': o['r']['id'], 'unit': o['r']['unit'], 'flip': o['flip'], 'grey': o['grey'][0] if o['grey'] else None, 'first_made': o['first_made'][0] if o['first_made'] else None, 'lflip': [c for c, *_ in o['lflip']], 'lmade': [(c, st) for c, _, st in o['lmade']], 'same_files': o['same_files']} for o in out], open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'history.json'), 'w'), indent=1)
