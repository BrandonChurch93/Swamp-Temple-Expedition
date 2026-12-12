# Note n4378 point 2: the side of one piece of flying water, in px of a picture 640 across (640 by 360), at the
# foot of the left fall, seen by the still's camera (the layout's camera of S13, which escape.test uses). By code:
# no picture is opened, drawn on or written. use: python3 side-px.py <tree> [<tree> ...]   (a tree: a path or a git rev)
import sys, json, math, subprocess
def text(tree, path):
    return open(tree + '/' + path).read() if '/' in tree else subprocess.run(['git', 'show', tree + ':' + path], capture_output=True, text=True, check=True).stdout
for tree in sys.argv[1:]:
    lay = json.loads(text(tree, 'world/layout.json')); cfg = json.loads(text(tree, 'config/showcase.json'))
    cam = next(c for a in lay['areas'] for c in a.get('cameras', []) if c.get('scene', '').startswith('13 '))
    p, at, vfov = cam['p'], cam['look_at'], cam['vfov_deg']
    f = [at[i] - p[i] for i in range(3)]; n = math.sqrt(sum(v * v for v in f)); f = [v / n for v in f]
    focal = (360 / 2) / math.tan(math.radians(vfov) / 2)
    t = cfg['units']['escape']['build']['torrents']; lip = t['lips']['left']; mid = [(lip['min'][i] + lip['max'][i]) / 2 for i in range(3)]
    print('%s: camera p %s, look_at %s, vfov %.2f; focal length %.1f px at 640 by 360' % (tree, p, at, vfov, focal))
    for water in (0.0, 0.5):
        sec = min(math.sqrt(2 * (mid[1] - water) / t['pullMps2']), t['fall']['lifeS']); foot = [mid[0] + t['fall']['speedMps'] * sec, water, mid[2]]
        depth = sum((foot[i] - p[i]) * f[i] for i in range(3)); ppm = focal / depth
        rows = [('fall', t['fall']['sizeM'])] + [('fall.' + m['name'], m['sizeM']) for m in t.get('more', [])] + [('spray', t['spray']['sizeM'])]
        print('  water %.1f m over the floor: the left fall\'s foot at %.3f, %.3f, %.3f; %.2f m before the camera; %.1f px a metre; side of a piece: %s' % (water, *foot, depth, ppm, '; '.join('%s %.3f m = %.2f px' % (k, s, s * ppm) for k, s in rows)))
