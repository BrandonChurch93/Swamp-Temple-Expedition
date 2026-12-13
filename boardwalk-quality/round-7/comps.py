import sys; sys.path.insert(0,'/tmp')
import numpy as np, json
from viewmask import shapes, camera_of, W, H
def comps(pos, idx):
    # weld by position, union-find over triangles
    key=np.round(pos,4); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.ravel()
    par=np.arange(inv.max()+1)
    def find(a):
        while par[a]!=a:
            par[a]=par[par[a]]; a=par[a]
        return a
    for t in idx:
        a,b,c=find(inv[t[0]]),find(inv[t[1]]),find(inv[t[2]])
        par[b]=a; par[c]=a
    root=np.array([find(i) for i in inv])
    out={}
    for r in np.unique(root):
        out[r]=np.nonzero(root==r)[0]
    return out
def proj(cam,pos):
    P,L,vfov=cam
    f=(L-P)/np.linalg.norm(L-P); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); t=np.tan(np.radians(vfov/2))
    q=pos-P; z=q@f
    x=W/2+W/2*(q@r)/(np.maximum(z,1e-6)*t*W/H); y=H/2-H/2*(q@u)/(np.maximum(z,1e-6)*t)
    return x,y,z
if __name__=='__main__':
    cam=camera_of('out/work/bw/r6/mine-boardwalk.test.json')
    for f in sys.argv[1:]:
        sh=shapes(f)
        pos=np.concatenate([s[0] for s in sh]); off=np.cumsum([0]+[len(s[0]) for s in sh])
        idx=np.concatenate([s[1]+o for s,o in zip(sh,off)])
        C=comps(pos,idx)
        print(f.split('/')[-1],'components',len(C))
        rows=[]
        for r,vi in C.items():
            p=pos[vi]; c=p.mean(0); q=p-c
            w,v=np.linalg.eigh(q.T@q/len(q)); ax=v[:,2]; nrm=v[:,0]
            ext=[(q@v[:,k]).max()-(q@v[:,k]).min() for k in (2,1,0)]
            x,y,z=proj(cam,p); vis=(z>0.05)
            rows.append((c[2],len(vi),c.round(2),np.round(ext,2),np.degrees(np.arcsin(abs(ax[1]))).round(0),np.degrees(np.arccos(abs(nrm[1]))).round(0),p[:,1].min().round(2),p[:,1].max().round(2),(int(x[vis].min()),int(x[vis].max()),int(y[vis].min()),int(y[vis].max())) if vis.any() else None))
        for r in sorted(rows,key=lambda r:-r[0]):
            print('  v=%4d c=%s len/wid/thk=%s pitch=%s roll/tilt=%s y=%s..%s screen=%s'%r[1:])
