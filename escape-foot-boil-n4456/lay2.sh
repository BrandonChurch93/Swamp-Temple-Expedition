#!/bin/sh
# Use, in a tree's root: lay2.sh <spray perSecond> <boil perSecond>. Fills the note's numbers and lays both.
D=/home/user/workspace/Swamp-Temple-Expedition/out/work/escape-boil
python3 - "$1" "$2" <<'P' > $D/boil-note-2.filled.txt
import sys
sp, bp = float(sys.argv[1]), float(sys.argv[2])
f = lambda v: ('%g' % v)
s = open('/home/user/workspace/Swamp-Temple-Expedition/out/work/escape-boil/boil-note-2.txt').read()
total = 1536 + 2 * sp * 0.6 + 2 * bp * 0.25
for a, b in (('BOIL_PER_SECOND', f(bp)), ('BOIL_A_SIDE', f(bp * 0.25)), ('SPRAY_PER_SECOND', f(sp)), ('SPRAY_A_SIDE', f(sp * 0.6)), ('LIST_HOLDS', '{:,}'.format(round(total, 1)).replace('.0', ''))):
    s = s.replace(a, b)
print(s.strip())
P
python3 $D/lay-boil2.py "$1" "$2" $D/boil-note-2.filled.txt
