# Lays one file into a worktree for a unit's table that is already laid: the file in the place of the laid file of
# the same name, and its row's triangles and bytes in the unit's table (the row's other lines and the table's other
# rows stay as they are, character for character). The table's path comes from config/showcase.json. Asserts first.
#   python3 lay_file_row.py <file.glb to lay> <worktree> <unit> <file name in the table>      (never beside a four)
import hashlib, json, os, struct, sys
src, tree, unit, name = sys.argv[1:5]
cfg = json.load(open(os.path.join(tree, 'config', 'showcase.json'), encoding='utf8'))
tp = cfg['units'][unit]['build']['models']; folder = os.path.dirname(tp); limit = cfg['repo']['hostedFileMaxMb'] * 1024 * 1024
b = open(src, 'rb').read(); assert b[:4] == b'glTF' and struct.unpack('<I', b[8:12])[0] == len(b) and len(b) <= limit
n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n])
tris = sum(g['accessors'][p['indices']]['count'] // 3 for m in g['meshes'] for p in m['primitives'])
names = sorted(m['name'] for m in g['materials'])
p = os.path.join(tree, tp); s = open(p, encoding='utf8').read(); t = json.loads(s)
row = [r for r in t['parts'] if r['file'] == name]; assert len(row) == 1 and sorted(row[0]['materials']) == names, (row, names)
key = '"file": "%s"' % name; assert s.count(key) == 1, s.count(key)
a = s.index(key); e = s.index('}', a); block = s[a:e]
old_t = '"triangles": %d' % row[0]['triangles']; old_b = '"bytes": %d' % row[0]['bytes']
assert block.count(old_t) == 1 and block.count(old_b) == 1, block
new = block.replace(old_t, '"triangles": %d' % tris).replace(old_b, '"bytes": %d' % len(b))
s2 = s[:a] + new + s[e:]; t2 = json.loads(s2)
r2 = [r for r in t2['parts'] if r['file'] == name][0]; assert r2['triangles'] == tris and r2['bytes'] == len(b)
assert [r for r in t2['parts'] if r['file'] != name] == [r for r in t['parts'] if r['file'] != name]
assert {k: v for k, v in t2.items() if k != 'parts'} == {k: v for k, v in t.items() if k != 'parts'}
dst = os.path.join(tree, folder, name); assert os.path.exists(dst), dst
open(dst, 'wb').write(b); open(p, 'w', encoding='utf8').write(s2)
print('laid', name, row[0]['triangles'], row[0]['bytes'], '->', tris, len(b), 'sha256', hashlib.sha256(b).hexdigest(), names)
