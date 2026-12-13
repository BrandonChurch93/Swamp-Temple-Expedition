import sys; sys.path.insert(0,'/home/user/workspace/Swamp-Temple-Expedition/out/work/measure-shape')
import glb, numpy as np
from collections import defaultdict
it=glb.read(f'/dev/shm/heart-shape/{sys.argv[1]}/altar-under-the-tree.glb')[0]
P=it['P']; I=it['I'].reshape(-1,3); key={}; idx=np.empty(len(P),int)
for i,p in enumerate(np.round(P,4)): idx[i]=key.setdefault(tuple(p),len(key))
par=list(range(len(key)))
def f(a):
    while par[a]!=a: par[a]=par[par[a]]; a=par[a]
    return a
for t in I:
    a,b,c=(f(idx[t[0]]),f(idx[t[1]]),f(idx[t[2]])); par[b]=a; par[c]=a
comp=defaultdict(list)
for i in range(len(P)): comp[f(idx[i])].append(i)
rows=[(P[v].min(0),P[v].max(0),len(v)) for v in comp.values()]
print('stones over 80 points (x, y, front z):', '; '.join('%.2f..%.2f, %.2f..%.2f, %.3f (%d)'%(a[0],b[0],a[1],b[1],b[2],n) for a,b,n in sorted(rows,key=lambda r:(-round(r[1][1],1),r[0][0])) if n>=80))
