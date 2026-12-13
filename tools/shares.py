import numpy as np, sys
def rep(f):
    Z=np.load(f); ids=Z['ids']; names=list(Z['names'])
    def sh(n,sl=(slice(None),slice(None))):
        if n=='sky': return 100*(ids[sl]<0).mean()
        return 100*(ids[sl]==names.index(n)).mean() if n in names else 0.0
    L=(slice(None),slice(0,250))
    print(f.split('/')[-1])
    rows=sorted(((100*(ids==i).mean(),n) for i,n in enumerate(names)),reverse=True)
    print('  whole frame:', '; '.join('%s %.2f'%(n.replace('.glb','')[:34],v) for v,n in rows if v>=1.0), '; sky %.2f'%sh('sky'))
    rowsL=sorted(((100*(ids[L]==i).mean(),n) for i,n in enumerate(names)),reverse=True)
    print('  left 250 columns:', '; '.join('%s %.0f'%(n.replace('.glb','')[:34],v) for v,n in rowsL if v>=1.5), '; sky %.0f'%sh('sky',L))
    for n in ('chamber-wall-run-15.glb','passage-wall-left.glb','fluted-pier-near-left.glb'):
        m=ids==names.index(n)
        if m.any():
            ys,xs=np.nonzero(m); print('  %s: %.2f%% of frame, x %d-%d, y %d-%d'%(n,100*m.mean(),xs.min(),xs.max(),ys.min(),ys.max()))
        else: print('  %s: not seen'%n)
for f in sys.argv[1:]: rep(f)
