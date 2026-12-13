import sys, json, numpy as np
sys.path.insert(0,'/tmp'); sys.path.insert(0,'pipeline/blender/boardwalk')
import viewmask as V, weather_vines as wv
from comps import comps
sys.dont_write_bytecode=True
sh=V.shapes('public/models/boardwalk/torn-planks-at-the-break.glb'); pos=np.concatenate([s[0] for s in sh]); off=np.cumsum([0]+[len(s[0]) for s in sh]); idx=np.concatenate([s[1]+o for s,o in zip(sh,off)])
ups=[]
for r,vi in comps(pos,idx).items():
    p=pos[vi]
    if p[:,1].max()>-0.2:
        sel=np.zeros(len(pos),bool); sel[vi]=True; ups.append((pos,idx[sel[idx].all(1)])); print('board top y %.2f at x %.2f z %.2f, foot x %.2f z %.2f'%(p[:,1].max(),p[p[:,1].argmax()][0],p[p[:,1].argmax()][2],p[p[:,1].argmin()][0],p[p[:,1].argmin()][2]))
cams={'test':(np.array([0.508,0.55,42.6]),np.array([0.537,-0.583,37.73]),42.72),'look':(np.array([-0.032,0.55,46]),np.array([-0.031,0.044,41.026]),31.07)}
doc,blob=wv.read_glb('out/work/bw/laid/lianas.glb'); prim=doc['meshes'][0]['primitives'][0]
st=wv.strands_of(wv.accessor(doc,blob,prim['attributes']['POSITION']),wv.accessor(doc,blob,prim['indices']).reshape(-1))
# vine 3 is the 4th group: strands 0 (one), 1-3, 4-6, 7-9
m0=(st[7]['centres']+st[8]['centres']+st[9]['centres'])/3
print('vine top',m0[0] if m0[0][1]>m0[-1][1] else m0[-1],'bottom',m0[-1] if m0[0][1]>m0[-1][1] else m0[0])
def pr(cam,x):
    P,L,vf=cam; f=(L-P)/np.linalg.norm(L-P); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); t=np.tan(np.radians(vf/2))
    d=x-P; z=d@f; return 640+360*(d@r)/(z*t), 360-360*(d@u)/(z*t), z
for dx,dz in ((0,0),(0.6,0),(-0.5,0),(-0.35,0),(0.9,0),(1.1,0),(0.6,-0.8),(0.3,0.6),(0.2,0.8),(0.6,0.6),(0.9,0.5)):
    m=m0.copy(); s=wv.lengths_of(m); t=s/s[-1]
    if m[0][1]<m[-1][1]: t=1-t
    m=m+wv.smooth(0.2,1,t)[:,None]*np.array([dx,0,dz])
    fine=wv.finer_line(m,4); out=[]
    for name,cam in cams.items():
        bm=V.grow(V.mask_of(cam,ups),14)  # the pair's half width and a little
        x,y,z=pr(cam,fine); above=(fine[:,1]>-1.2)&(y>=0)&(y<720)&(x>=0)&(x<1280)
        hit=bm[y[above].astype(int),x[above].astype(int)]
        wl=np.argmin(np.abs(fine[:,1]+1.2))
        out.append('%s: hid %d of %d pts, water at (%.0f,%.0f)'%(name,int(hit.sum()),int(above.sum()),x[wl],y[wl]))
    print((dx,dz),' | '.join(out))
