"""A fallen branch's skin, paler and peeled, by the file's own masks (take 133).

The deputy's note n3057 of Dec 7, 2026, 7:33 AM MT: "`boardwalk.test` beside `S02` on `main`: ... `S02`'s is a whole
deck end with a root lying over it". Seen beside `S02`, unmarked: the length that lies over the planks there is pale,
dry and peeled, the colour of bone; ours is brown and green, mossed and wet. `LOOK` shows the same length mossy, so
this is a half step (the builder's ask G, the deputy's yes in n3062 of 8:58 AM MT: "as you recommend").

The step takes the laid file as it lies and, with no Blender, changes nothing but the bytes of the colours of the
points of the bark's list: the red (moss) times `mossTimes`, the green (wet) times `wetTimes`, the blue (how open the
place is) raised to `openLeast` at the least, each where the skin looks up by more than `upFrom` (the normal's y), and
fading to nothing where it looks down by `downTo`: the under side keeps its moss and its damp. A second run on the
step's own output lowers the masks again: the step is run on the file as it lay before it, never on its own output
(the script stops if the file's bytes are not the ones `git` holds at HEAD of the worktree). No point moves; the file
keeps its length. The numbers stand in shapes.json beside this file (peelBranch). No bpy: binary glTF by hand.

  python3 pipeline/blender/boardwalk/peel_branch.py --tree <worktree whose laid file is read> --out <folder>
"""
import json, os, struct, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
def flag(name):
    return sys.argv[sys.argv.index('--' + name) + 1] if '--' + name in sys.argv else None
TREE, OUT = flag('tree'), flag('out')
M = json.load(open(os.path.join(HERE, 'shapes.json'), encoding='utf8'))['peelBranch']
CFG = json.load(open(os.path.join(TREE, 'config', 'showcase.json'), encoding='utf8'))
UNIT = os.path.basename(HERE); FOLDER = os.path.dirname(CFG['units'][UNIT]['build']['models'])
os.makedirs(OUT, exist_ok=True)

def view(J, B, i, fmt, n):
    """An accessor as an array, and where its bytes lie."""
    A = J['accessors'][i]; V = J['bufferViews'][A['bufferView']]
    assert V.get('byteStride') in (None, np.dtype(fmt).itemsize * n) and 'sparse' not in A, A
    off = V.get('byteOffset', 0) + A.get('byteOffset', 0)
    return np.frombuffer(B, dtype=fmt, count=A['count'] * n, offset=off).reshape(-1, n), off

name = M['file']; rel = os.path.join(FOLDER, name)
d = open(os.path.join(TREE, rel), 'rb').read()
held = subprocess.run(['git', '-C', TREE, 'show', 'HEAD:' + rel.replace(os.sep, '/')], capture_output=True, check=True).stdout
assert d == held, 'the laid file is not the one the worktree holds at HEAD: the step is never run on its own output'
assert d[:4] == b'glTF' and struct.unpack_from('<I', d, 8)[0] == len(d)
n = struct.unpack_from('<I', d, 12)[0]; J = json.loads(d[20:20 + n]); start = 20 + n + 8; B = d[start:]
prims = [p for m in J['meshes'] for p in m['primitives'] if J['materials'][p['material']]['name'] == M['material']]
assert len(prims) == 1, (name, len(prims))
at = prims[0]['attributes']
assert J['accessors'][at['NORMAL']]['componentType'] == 5126
nor, _ = view(J, B, at['NORMAL'], '<f4', 3)
C = J['accessors'][at['COLOR_0']]; ncol = {'VEC3': 3, 'VEC4': 4}[C['type']]
cfmt, cmax = {5126: ('<f4', 1.0), 5123: ('<u2', 65535.0), 5121: ('u1', 255.0)}[C['componentType']]
col, col_off = view(J, B, at['COLOR_0'], cfmt, ncol)
up = np.clip((nor[:, 1].astype(np.float64) - M['downTo']) / (M['upFrom'] - M['downTo']), 0.0, 1.0)      # 1 where the skin looks up, 0 under the length
old = col[:, :3].astype(np.float64) / cmax; new = old.copy()
new[:, 0] = old[:, 0] * (1 - up * (1 - M['mossTimes']))
new[:, 1] = old[:, 1] * (1 - up * (1 - M['wetTimes']))
new[:, 2] = old[:, 2] + up * np.maximum(0.0, M['openLeast'] - old[:, 2])
col2 = col.copy()
col2[:, :3] = new.astype(cfmt) if cmax == 1.0 else np.round(new * cmax).astype(cfmt)
out = bytearray(d); out[start + col_off:start + col_off + col2.nbytes] = col2.tobytes()
out = bytes(out); assert len(out) == len(d)
diff = np.flatnonzero(np.frombuffer(out, dtype=np.uint8) != np.frombuffer(d, dtype=np.uint8))
assert len(diff) and diff.min() >= start + col_off and diff.max() < start + col_off + col2.nbytes
open(os.path.join(OUT, name), 'wb').write(out)
print('PEELED', name, {'points': int(len(col)), 'colour': [C['type'], C['componentType']], 'points that look up': int((up >= 1.0).sum()), 'points changed': int((np.abs(new - old).max(axis=1) > 1e-6).sum()),
                       'mean moss, wet, open before': [round(float(x), 4) for x in old.mean(axis=0)], 'after': [round(float(x), 4) for x in new.mean(axis=0)],
                       'bytes': len(out), 'bytes changed': int(len(diff))})
