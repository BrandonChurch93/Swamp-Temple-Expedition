import json,struct,sys,numpy as np
from PIL import Image
d=sys.argv[1]
f=open(d+'/lantern.glb','rb').read()
jl=struct.unpack('<I',f[12:16])[0]; g=json.loads(f[20:20+jl]); B=f[20+jl+8:]
def acc(i):
    a=g['accessors'][i]; bv=g['bufferViews'][a['bufferView']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]
    return np.frombuffer(B,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n)
img=np.asarray(Image.open(d+'/lantern-tin.colour.png').convert('RGB')).astype(int); Hh,W=img.shape[:2]
for m in g['meshes']:
    for p in m['primitives']:
        if g['materials'][p['material']]['name']!='lantern-tin': continue
        P=acc(p['attributes']['POSITION']); UV=acc(p['attributes']['TEXCOORD_0']); I=acc(p['indices']).reshape(-1,3)
        r=np.hypot(P[:,0],P[:,2]); h=(P[:,1]+0.3)/0.3
        sel=(abs(r-0.0302)<0.0006)&(h>0.64)&(h<0.737)
        tri=I[sel[I].all(axis=1)]
        out={}
        for t in tri:
            for wts in ((.8,.1,.1),(.1,.8,.1),(.1,.1,.8),(1/3,1/3,1/3)):
                w=np.array(wts); pc=(P[t]*w[:,None]).sum(0); uv=(UV[t]*w[:,None]).sum(0)
                a=int(round(np.degrees(np.arctan2(pc[2],pc[0]))/18))*18; hb=round(((pc[1]+0.3)/0.3-0.642)/0.093*4)/4
                c=img[min(Hh-1,int((1-uv[1])*Hh)) if len(sys.argv)<3 else min(Hh-1,int(uv[1]*Hh)),min(W-1,int(uv[0]*W))]
                out.setdefault((hb,a),[]).append(c.mean())
        for hb in sorted({k[0] for k in out},reverse=True):
            print(f"{hb:4.2f}", ' '.join(f"{int(np.mean(out[(hb,a)])):3d}" if (hb,a) in out else '  .' for a in range(-180,180,18)))
