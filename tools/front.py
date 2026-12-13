# front.py <id buffer .npz> <still .png>: what the dark pixels of the front (y 560-720, x 330-1100) are: by file, by height, by facing.
import sys; sys.path.insert(0,'out/work/measure-shape')
import numpy as np, world
from PIL import Image
Z=np.load(sys.argv[1]); ids=Z['ids']; names=list(Z['names']); P=world.points(Z)
im=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float); lum=im@[0.2126,0.7152,0.0722]
reg=(slice(560,720),slice(330,1100)); Y=P[reg][...,1]; L=lum[reg]; I=ids[reg]; n=L.size
print('dark (<25) %.1f%% of the region; <12: %.1f%%; mean lum %.1f'%(100*(L<25).mean(),100*(L<12).mean(),L.mean()))
for i in np.unique(I):
    m=I==i
    if m.sum()>0.01*n: print('  %-46s %5.1f%% of region, lum %5.1f, dark share of it %3.0f%%, of all dark %3.0f%%'%(names[i] if i>=0 else 'nothing',100*m.mean(),L[m].mean(),100*(L[m]<25).mean(),100*((L<25)&m).sum()/max(1,(L<25).sum())))
pv=I==names.index('chamber-paving.glb'); core=pv&(Y<-1.055)
print('paving at or under y -1.055 (the core under the stones): %d px = %.1f%% of region, dark %.0f%%'%(core.sum(),100*core.mean(),100*(L[core]<25).mean() if core.sum() else 0))
ss=I==names.index('stepping-slabs-in-front-of-the-altar.glb'); side=ss&(Y<-0.972)&(Y>-1.0)
print('stepping slabs between y -1.0 and -0.972 (their sides): %d px, lum %.1f, dark %.0f%%'%(side.sum(),L[side].mean() if side.sum() else 0,100*(L[side]<25).mean() if side.sum() else 0))
dx=P[1:-1,2:]-P[1:-1,:-2]; dy=P[2:,1:-1]-P[:-2,1:-1]; N=np.cross(dx,dy); N/=(np.linalg.norm(N,axis=2,keepdims=True)+1e-12)
same=(ids[1:-1,2:]==ids[1:-1,:-2])&(ids[2:,1:-1]==ids[:-2,1:-1]); ny=np.abs(N[...,1]); r2=(slice(559,718),slice(329,1099)); I2=ids[1:-1,1:-1][r2]; L2=lum[1:-1,1:-1][r2]; Y2=P[1:-1,1:-1,1][r2]
for nm in ('chamber-paving.glb','stepping-slabs-in-front-of-the-altar.glb'):
    m=(I2==names.index(nm)); d=m&(L2<25)
    for lab,k in (('looks up, on a stone top (y > -1.05)',same[r2]&(ny[r2]>0.85)&(Y2>-1.05)),('looks up, deeper',same[r2]&(ny[r2]>0.85)&(Y2<=-1.05)),('looks sideways or slanted',same[r2]&(ny[r2]<=0.85)),('at a rim between two things',~same[r2])):
        print('  %s dark: %-38s %4.1f%% of the region'%(nm[:8],lab,100*(d&k).sum()/L2.size))
