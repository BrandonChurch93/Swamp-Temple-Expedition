# note n4881 (CCC1 b), by code, no Blender, no bake, no site build: the bake's own lines of the murals (build_murals and block of pipeline/blender/roots/build.py)
# are run in plain Python with stand-ins for Blender's vectors (Vector) and with the noise at rest (0), so that the stone's net is made as the bake would lay it:
# its points, its faces, and where its cut's walls stand. Nothing is written but what is printed.
#   python3 dry.py <build.py> [<shapes.json>]
import sys, types, math, json, os
class Vector:
    __slots__ = ('v',)
    def __init__(self, it=(0.0, 0.0, 0.0)): self.v = [float(x) for x in it]
    def __iter__(self): return iter(self.v)
    def __len__(self): return len(self.v)
    def __getitem__(self, i): return self.v[i]
    def __setitem__(self, i, x): self.v[i] = float(x)
    def __add__(self, o): return Vector([a + b for a, b in zip(self.v, o)])
    __radd__ = __add__
    def __sub__(self, o): return Vector([a - b for a, b in zip(self.v, o)])
    def __rsub__(self, o): return Vector([b - a for a, b in zip(self.v, o)])
    def __neg__(self): return Vector([-a for a in self.v])
    def __mul__(self, k): return Vector([a * k for a in self.v]) if isinstance(k, (int, float)) else sum(a * b for a, b in zip(self.v, k))
    __rmul__ = __mul__
    def __truediv__(self, k): return Vector([a / k for a in self.v])
    def dot(self, o): return sum(a * b for a, b in zip(self.v, o))
    def cross(self, o): a, b = self.v, list(o); return Vector([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]])
    @property
    def length(self): return math.sqrt(sum(a * a for a in self.v))
    def normalized(self): l = self.length; return Vector([a / l for a in self.v]) if l > 0 else Vector(self.v)
    def normalize(self):
        l = self.length
        if l > 0: self.v = [a / l for a in self.v]
    def copy(self): return Vector(self.v)
    def lerp(self, o, t): return Vector([a + (b - a) * t for a, b in zip(self.v, o)])
    x = property(lambda s: s.v[0], lambda s, x: s.v.__setitem__(0, float(x))); y = property(lambda s: s.v[1], lambda s, x: s.v.__setitem__(1, float(x))); z = property(lambda s: s.v[2], lambda s, x: s.v.__setitem__(2, float(x)))
class Quaternion:
    def __init__(self, *a): raise RuntimeError('dry run: a turn (Quaternion) is not stood in for')
mu = types.ModuleType('mathutils'); mu.Vector = Vector; mu.Quaternion = Quaternion; mu.noise = types.SimpleNamespace(noise=lambda v: 0.0); sys.modules['mathutils'] = mu; sys.modules['bpy'] = types.ModuleType('bpy')
ORDER = '/home/user/workspace/ste/out/work/roots/ring-order.json'   # the file the bake is given (bake-shm.sh)
def load(path, shapes=None):
    src = open(path, encoding='utf8').read().split('\n'); cut = max(i for i, l in enumerate(src) if l.startswith('def ') or l.startswith('    ') or l.startswith('\t'))   # the last line of the last def: what follows it runs the sets
    tail = [l for l in src[cut + 1:] if l.strip()]; assert all(l.startswith(('for tier', 'mats =', 'if flag(', '    ')) or l.startswith('#') for l in tail), tail
    old = sys.argv; sys.argv = [path, '--', '--order', ORDER] + (['--shapes', shapes] if shapes else [])
    g = {'__file__': os.path.abspath(path), '__name__': 'dry'}; exec(compile('\n'.join(src[:cut + 1]), path, 'exec'), g); sys.argv = old
    return g
if __name__ == '__main__':
    g = load(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None); SH = g['SH']; full = SH.get('fullTier', 'film'); g['TIER'].clear(); g['TIER'].update(SH.get('tiers', {}).get(full, {}))
    facts = g['build_murals'](); print('facts:', json.dumps(facts)[:600])
    for part, mats in g['PARTS'].items():
        for mat, sh in mats.items(): print('%s | %s: %d points, %d faces, %d triangles' % (part, mat, len(sh.v), len(sh.f), sum(len(f) - 2 for f in sh.f)))
