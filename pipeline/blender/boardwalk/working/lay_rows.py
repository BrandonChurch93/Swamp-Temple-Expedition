# Lays named files of a bake's folder into a worktree for ANOTHER unit's table that is already laid and has been
# worked on since (the crossing's): each file is copied, its row of the bake's table of that unit is put into the
# laid table (in the place of a row of the same file, or at its end), and the part's row of the unit's parts file
# is marked as built by the bake's script. No other row of the table or of the parts file is touched.
#   python3 lay_rows.py <bake folder> <worktree> <unit> <script commit> <file> [<file> ...]
# The table's path, the word for "made by a script", the state of such a row and the name of the parts file come
# from config/showcase.json; the script's branch and path from a row of the same kind the parts file already holds.
import hashlib, json, os, shutil, sys
out, tree, unit, commit = sys.argv[1:5]; files = sys.argv[5:]
cfg = json.load(open(os.path.join(tree, 'config', 'showcase.json'), encoding='utf8'))
tp = cfg['units'][unit]['build']['models']; folder = os.path.dirname(tp)
table = json.load(open(os.path.join(tree, tp), encoding='utf8'))
made = json.load(open(os.path.join(out, os.path.basename(tp)), encoding='utf8'))
if made['unit'] != unit or made['seed'] != table['seed']: raise SystemExit('the bake\'s table is of another unit or seed')
limit = cfg['repo']['hostedFileMaxMb'] * 1024 * 1024
tools = cfg['tools']['parts']; by = tools['scriptMade']
pp = os.path.join(tree, 'src', 'scenes', unit, tools['file']); parts = json.load(open(pp, encoding='utf8'))
like = next((r for r in parts['parts'] if r['madeOf']['by'] == by and (r['madeOf'].get('script') or {}).get('path', '').endswith('/' + os.path.basename(folder) + '/build.py')), None)
if like is None: raise SystemExit('no row made by the script of this folder is found to go by')
for f in files:
    rows = [r for r in made['parts'] if r['file'] == f]
    if len(rows) != 1: raise SystemExit(f'{f}: {len(rows)} rows in the bake\'s table')
    row = rows[0]; a = os.path.join(out, f); b = os.path.join(tree, folder, f)
    if os.path.getsize(a) > limit: raise SystemExit(f'{f} is over the hosted size')
    if os.path.getsize(a) != row['bytes']: raise SystemExit(f'{f}: not the bytes its row names')
    shutil.copyfile(a, b)
    at = [i for i, r in enumerate(table['parts']) if r['file'] == f]
    if at: table['parts'][at[0]] = row
    else: table['parts'].append(row)
    mine = [r for r in parts['parts'] if r['id'] == row['part']]
    if len(mine) != 1: raise SystemExit(f"{row['part']}: {len(mine)} rows in the parts file")
    mine[0]['state'] = like['state']
    mine[0]['madeOf'] = {'by': by, 'files': [f'{folder}/{f}', tp, f'src/scenes/{unit}/draw.ts'], 'script': {'branch': like['madeOf']['script']['branch'], 'commit': commit, 'path': like['madeOf']['script']['path']}}
    print('LAID', f, row['part'], row['triangles'], 'triangles', row['bytes'], 'bytes', row['materials'], hashlib.sha256(open(b, 'rb').read()).hexdigest())
end = '\n' if open(os.path.join(tree, tp), encoding='utf8').read().endswith('\n') else ''
open(os.path.join(tree, tp), 'w', encoding='utf8').write(json.dumps(table, indent=1, ensure_ascii=False) + end)
open(pp, 'w', encoding='utf8').write(json.dumps(parts, indent=2, ensure_ascii=False) + '\n')
