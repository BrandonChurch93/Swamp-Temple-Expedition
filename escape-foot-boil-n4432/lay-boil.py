# Lays the boil's numbers into config/showcase.json by text, keeping the file's own layout.
# Use, in the tree's root: python3 lay-boil.py <spray perSecond> <up> <scatter> <perSecond> <lifeS> <sizeM> <halfWidthM> <overM> [note file]
import sys
p = 'config/showcase.json'
s = open(p).read()
a = '"spray": {"surface": "torrent-water", "upMps": 3.6, "scatterMps": 0.1, "perSecond": 425, '
assert s.count(a) == 1
s = s.replace(a, a.replace('"perSecond": 425', '"perSecond": %s' % sys.argv[1]))
a = '"moreLeastDropM": 0.25, '
assert s.count(a) == 1
up, sc, ps, life, size, half, over = sys.argv[2:9]
note = open(sys.argv[9]).read().strip().replace('\\', '\\\\').replace('"', '\\"').replace('\n', ' ') if len(sys.argv) > 9 else 'A trial.'
s = s.replace(a, a + '"boil": {"surface": "torrent-water", "upMps": %s, "scatterMps": %s, "perSecond": %s, "lifeS": %s, "sizeM": %s, "halfWidthM": %s, "overM": %s}, "boilNote": "%s", ' % (up, sc, ps, life, size, half, over, note))
open(p, 'w').write(s)
