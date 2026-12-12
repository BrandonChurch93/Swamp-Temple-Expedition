# Lays the second take's numbers of the boil into config/showcase.json by text, keeping the file's own layout
# (note n4456). Use, in the tree's root: python3 lay-boil2.py <spray perSecond> <boil perSecond> <note file>
# Works on the first take's file (59ebaf746) and on its own result.
import re, sys
p = 'config/showcase.json'
s = open(p).read()
spray = re.compile(r'("spray": \{"surface": "torrent-water", "upMps": 3\.6, "scatterMps": 0\.1, "perSecond": )[0-9.]+(, )')
assert len(spray.findall(s)) == 1
s = spray.sub(lambda m: m.group(1) + sys.argv[1] + m.group(2), s)
boil = re.compile(r'("boil": \{"surface": ")torrent-water(?:\.soft)?(", "upMps": 1\.0, "scatterMps": 0\.5, "perSecond": )[0-9.]+(, "lifeS": 0\.25, "sizeM": 0\.035, )')
assert len(boil.findall(s)) == 1
s = boil.sub(lambda m: m.group(1) + 'torrent-water.soft' + m.group(2) + sys.argv[2] + m.group(3), s)
note = open(sys.argv[3]).read().strip().replace('\\', '\\\\').replace('"', '\\"').replace('\n', ' ')
old = re.compile(r'("boilNote": ")((?:[^"\\]|\\.)*)(", )')
assert len(old.findall(s)) == 1
s = old.sub(lambda m: m.group(1) + note + m.group(3), s)
open(p, 'w').write(s)
