import json,struct,sys,numpy as np
def load(p):
    b=open(p,'rb').read()
    jl=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+jl]); bin0=b[20+jl+8:]
    return j,bin0
CT={5126:('f4',4),5123:('u2',2),5125:('u4',4),5121:('u1',1),5120:('i1',1),5122:('i2',2)}
NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def acc(j,bin0,i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]
    dt,sz=CT[a['componentType']]; n=NC[a['type']]
    off=bv.get('byteOffset',0)+a.get('byteOffset',0); stride=bv.get('byteStride',0)
    if stride and stride!=sz*n:
        raw=np.frombuffer(bin0,dtype='u1',count=stride*a['count'],offset=off).reshape(a['count'],stride)[:,:sz*n].copy()
        return raw.view(dt).reshape(a['count'],n),a
    return np.frombuffer(bin0,dtype=dt,count=a['count']*n,offset=off).reshape(a['count'],n),a
if __name__=='__main__':
    for p in sys.argv[1:]:
        j,bin0=load(p); print(p.split('/')[-1], 'nodes',len(j['nodes']),'meshes',len(j['meshes']), 'ext',j.get('extensionsUsed'))
        for m in j['meshes']:
            for pr in m['primitives']:
                at=pr['attributes']; pos,_=acc(j,bin0,at['POSITION']); 
                line=f"  {m['name'][:40]} mat={j['materials'][pr['material']]['name']} v={len(pos)} min={pos.min(0).round(2)} max={pos.max(0).round(2)} attrs={list(at)}"
                if 'COLOR_0' in at:
                    c,a=acc(j,bin0,at['COLOR_0']); c=c.astype('f8')/(65535 if a['componentType']==5123 else 255 if a['componentType']==5121 else 1)
                    line+=f" col type={a['componentType']} {a['type']} mean={c.mean(0).round(3)} max={c.max(0).round(3)}"
                print(line)
