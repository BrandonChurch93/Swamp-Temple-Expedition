import json,struct,sys,numpy as np
from PIL import Image
d=sys.argv[1]
f=open(d+'/lantern.glb','rb').read()
jl=struct.unpack('<I',f[12:16])[0]; g=json.loads(f[20:20+jl]); B=f[20+jl+8:]
def acc(i):
    a=g['accessors'][i]; bv=g['bufferViews'][a['bufferView']]; off=bv.get('byteOffset',0)+a.get('byteOffset',0)
    n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]
    return np.frombuffer(B,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n)
for m in g['meshes']:
    for p in m['primitives']:
        if g['materials'][p['material']]['name']!='lantern-tin': continue
        P=acc(p['attributes']['POSITION']); UV=acc(p['attributes']['TEXCOORD_0']); I=acc(p['indices']).reshape(-1,3)
        print({k:(g['accessors'][v]['type'],g['accessors'][v]['componentType']) for k,v in p['attributes'].items()})
        C=acc(p['attributes']['COLOR_0']).astype(float) if 'COLOR_0' in p['attributes'] else None
        r=np.hypot(P[:,0],P[:,2]); h=(P[:,1]+0.3)/0.3
        sel=(abs(r-0.0302)<0.0006)&(h>0.64)&(h<0.737)
        tri=I[sel[I].all(axis=1)]
        print('wall tris',len(tri))
        img=Image.open(d+'/lantern-tin.colour.png').convert('RGB'); W,Hh=img.size
        uv=UV[np.unique(tri)]
        u0,u1,v0,v1=uv[:,0].min(),uv[:,0].max(),uv[:,1].min(),uv[:,1].max(); print('uv box',u0,u1,v0,v1)
        box=(int(u0*W)-4,int(v0*Hh)-4,int(u1*W)+4,int(v1*Hh)+4); print(box)
        c=img.crop(box); c=c.resize((c.width*3,c.height*3),Image.NEAREST); c.save(sys.argv[2])
        # which side is up: h of vertices vs v
        vv=UV[np.unique(tri)][:,1]; hh=h[np.unique(tri)]; uu=UV[np.unique(tri)][:,0]
        print('corr h~v',np.corrcoef(hh,vv)[0,1],'corr h~u',np.corrcoef(hh,uu)[0,1])
        if C is not None: print('COLOR_0 on wall: mean',C[np.unique(tri)].mean(axis=0), 'elsewhere', C.mean(axis=0))
