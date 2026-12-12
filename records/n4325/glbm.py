import json,struct,sys,numpy as np
def read(path):
    raw=open(path,'rb').read(); n=struct.unpack('<I',raw[12:16])[0]; doc=json.loads(raw[20:20+n]); body=raw[20+n+8:]
    prim=doc['meshes'][0]['primitives'][0]; out={}
    T={5126:('f4',4),5123:('u2',2),5125:('u4',4),5121:('u1',1)}; C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    for name,i in prim['attributes'].items():
        a=doc['accessors'][i]; v=doc['bufferViews'][a['bufferView']]; t,sz=T[a['componentType']]; c=C[a['type']]
        off=v.get('byteOffset',0)+a.get('byteOffset',0); stride=v.get('byteStride',sz*c)
        arr=np.frombuffer(body,dtype=np.uint8,count=stride*(a['count']-1)+sz*c,offset=off)
        out[name]=np.lib.stride_tricks.as_strided(arr,shape=(a['count'],sz*c),strides=(stride,1)).copy().view(t).reshape(a['count'],c)
    return out
if __name__=='__main__':
    a=read(sys.argv[1]); b=read(sys.argv[2])
    print('attributes',sorted(a.keys())); print('points old',len(a['POSITION']),'new',len(b['POSITION']))
    if len(a['POSITION'])==len(b['POSITION']):
        d=np.linalg.norm(a['POSITION']-b['POSITION'],axis=1)*1000
        print('same count; moved by more than 0.05 mm:',int((d>0.05).sum()),'greatest mm %.2f'%d.max(),'mean of the moved mm %.2f'%d[d>0.05].mean())
