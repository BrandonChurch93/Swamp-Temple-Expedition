# Sets colour and darkColour of the row heart-leaf-litter in config/look.json of the scratch tree, the file's own layout kept (six numbers alone change).
#   python3 set-row.py r,g,b dr,dg,db      (cwd: out/work/wt-far2)
import sys, re, json
p = 'config/look.json'; t = open(p).read(); i = t.index('      "heart-leaf-litter": {'); j = t.index('"roughness01"', i); blk = t[i:j]
def put(b, key, vals):
    m = re.search(r'("%s": \[\n)(\s+)[-0-9.e]+,\n\s+[-0-9.e]+,\n\s+[-0-9.e]+\n' % key, b); assert m, key
    ind = m.group(2); return b[:m.start()] + m.group(1) + ',\n'.join(ind + v for v in vals) + '\n' + b[m.end():]
blk = put(blk, 'colour', sys.argv[1].split(',')); blk = put(blk, 'darkColour', sys.argv[2].split(','))
open(p, 'w').write(t[:i] + blk + t[j:]); r = json.load(open(p))['surfaces']
def find(o):
    if isinstance(o, dict):
        if 'heart-leaf-litter' in o and isinstance(o['heart-leaf-litter'], dict) and 'colour' in o['heart-leaf-litter']: return o['heart-leaf-litter']
        for v in o.values():
            q = find(v)
            if q: return q
row = find(r); print('heart-leaf-litter colour', row['colour'], 'darkColour', row['darkColour'])
