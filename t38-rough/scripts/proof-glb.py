# Scratch, not in the repo: what differs between two copies of one model file (glb), read as numbers. Text alone.
import json, struct, sys
import numpy as np
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(p):
    b=open(p,'rb').read(); assert b[:4]==b'glTF'
    n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n
    m=struct.unpack('<I',b[o:o+4])[0]; return j,b[o+8:o+8+m],len(b)
def acc(j,bin_,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; dt=np.dtype(CT[a['componentType']]); nc=NC[a['type']]
    off=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',dt.itemsize*nc)
    raw=np.frombuffer(bin_,dtype=np.uint8,count=st*(a['count']-1)+dt.itemsize*nc,offset=off)
    idx=(np.arange(a['count'])[:,None]*st+np.arange(dt.itemsize*nc)[None,:])
    return raw[idx].copy().view(dt).reshape(a['count'],nc)
A,B=sys.argv[1],sys.argv[2]; out=[]
ja,ba,la=load(A); jb,bb,lb=load(B)
out.append(f"before {A}: {la} bytes; after {B}: {lb} bytes")
out.append(f"meshes {len(ja['meshes'])} / {len(jb['meshes'])}; extensions used {ja.get('extensionsUsed')} / {jb.get('extensionsUsed')}")
for mi,(ma,mb) in enumerate(zip(ja['meshes'],jb['meshes'])):
    for pi,(pa,pb) in enumerate(zip(ma['primitives'],mb['primitives'])):
        mat=ja['materials'][pa['material']]['name'] if 'material' in pa else None
        ia,ib=acc(ja,ba,pa['indices']),acc(jb,bb,pb['indices'])
        out.append(f"mesh {mi} primitive {pi}: material {mat}; indices {len(ia)} / {len(ib)}, {'the same' if ia.shape==ib.shape and (ia==ib).all() else 'DIFFER'}")
        names=sorted(set(pa['attributes'])|set(pb['attributes'])); arr={}
        for k in names:
            if k not in pa['attributes'] or k not in pb['attributes']: out.append(f"  {k}: in one file alone"); continue
            xa,xb=acc(ja,ba,pa['attributes'][k]),acc(jb,bb,pb['attributes'][k]); arr[k]=(xa,xb)
            if xa.shape!=xb.shape: out.append(f"  {k}: shapes differ {xa.shape} {xb.shape}"); continue
            d=(xa!=xb).any(axis=1); n=int(d.sum())
            line=f"  {k}: {xa.shape[0]} points, {xa.dtype}; differing points {n}"
            if n: line+=f"; largest change {float(np.abs(xa.astype(float)-xb.astype(float)).max()):.6g}; before there {float(xa[d].min()):.6g}..{float(xa[d].max()):.6g}, after {float(xb[d].min()):.6g}..{float(xb[d].max()):.6g}"
            out.append(line)
        if '_TONE' in arr and '_COAT' in arr:
            d=(arr['_TONE'][0]!=arr['_TONE'][1]).any(axis=1); c=arr['_COAT'][1][d][:,0]
            vals,cnt=np.unique(np.round(c.astype(float),4),return_counts=True)
            out.append("  _COAT (after) at the points whose _TONE differs: "+', '.join(f"{v:g} at {k} points" for v,k in zip(vals,cnt)))
            sg=arr['_TONE'][1][d].astype(float)-arr['_TONE'][0][d].astype(float)
            out.append(f"  _TONE after minus before there: least {sg.min():.6g}, most {sg.max():.6g}, mean {sg.mean():.6g}")
            if 'JOINTS_0' in arr and 'WEIGHTS_0' in arr:
                J=arr['JOINTS_0'][1][d]; Wt=arr['WEIGHTS_0'][1][d].astype(float); top=J[np.arange(len(J)),Wt.argmax(axis=1)]
                nodes=ja['skins'][0]['joints']; nm=lambda i: ja['nodes'][nodes[int(i)]].get('name','?')
                vals,cnt=np.unique(top,return_counts=True)
                out.append("  the bone of largest weight at those points: "+', '.join(f"{nm(v)} {k}" for v,k in zip(vals,cnt)))
open(sys.argv[3],'w').write('\n'.join(out)+'\n'); print('\n'.join(l[:600] for l in out))
