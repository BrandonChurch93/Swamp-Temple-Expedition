import sys; sys.path.insert(0,'/tmp')
import numpy as np, viewmask as V, split8 as S
view,a,b,rec=sys.argv[1:5]
import io, contextlib
with contextlib.redirect_stdout(io.StringIO()): left,d,thing,mirror=S.split(view,a,b,rec)
big=left&(d>8)
print(view,'rest over 8 levels by cells of 160 x 120 (columns x 0..1279, rows y 0..719):')
for r in range(6):
    print('  y %3d-%3d: '%(r*120,r*120+119)+' '.join('%5d'%int(big[r*120:(r+1)*120,c*160:(c+1)*160].sum()) for c in range(8)))
print('rest at 1 to 8 levels:',int((left&(d<=8)).sum()),' at 1 or 2 levels:',int((left&(d<=2)).sum()))
