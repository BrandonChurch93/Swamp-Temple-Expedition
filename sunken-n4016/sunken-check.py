import json,struct,sys,hashlib
import numpy as np
L=json.load(open('world/layout.json')); area=[a for a in L['areas'] if str(a['id'])=='7'][0]
D=json.load(open('pipeline/blender/flooded/sunken.json'))
def acc(j,bin,i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]
    ct={5126:'f4',5123:'u2',5121:'u1',5125:'u4'}[a['componentType']]; nc={'VEC4':4,'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
    stride=bv.get('byteStride')
    arr=np.frombuffer(bin,dtype=ct,count=a['count']*nc,offset=bv.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,nc).astype(float)
    if a.get('normalized'): arr/= {'u2':65535,'u1':255}[ct]
    return arr
for tier in ['full','rough']:
    rec=json.load(open(f'out/work/sunken/{tier}/record.json'))
    for row in rec['parts']:
        b=open(f"out/work/sunken/{tier}/{row['file']}",'rb').read()
        assert hashlib.sha256(b).hexdigest()==row['sha256'] and len(b)==row['bytes']
        n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin=b[20+n+8:]
        solid=[s for s in area['solids'] if s['name']==row['thing']][0]
        posed=any(k in nd for nd in j['nodes'] for k in ('translation','rotation','scale','matrix'))
        out=0; tris=0; vol=0; bad=0; mins=[];maxs=[]
        for m in j['meshes']:
            for p in m['primitives']:
                P=acc(j,bin,p['attributes']['POSITION']); N=acc(j,bin,p['attributes']['NORMAL']); I=acc(j,bin,p['indices']).astype(int).reshape(-1,3)
                C=acc(j,bin,p['attributes']['COLOR_0'])
                assert np.isfinite(P).all() and np.isfinite(N).all()
                tris+=len(I); mins.append(P.min(0)); maxs.append(P.max(0))
                a,bb,c=P[I[:,0]],P[I[:,1]],P[I[:,2]]
                ar=np.linalg.norm(np.cross(bb-a,c-a),axis=1)/2; bad+=int((ar<1e-10).sum())
                cen=np.array(solid['centre'])
                vol+=float(np.einsum('ij,ij->i',a-cen,np.cross(bb-cen,c-cen)).sum()/6)
                print('   ',m['name'][-30:],'attrs',sorted(p['attributes']),'pts',len(P),'tris',len(I),'mask mean',np.round(C.mean(0)[:3],2),'normal len',round(float(np.linalg.norm(N,axis=1).min()),3))
        mn=np.min(mins,0); mx=np.max(maxs,0); cen=np.array(solid['centre']); h=np.array(solid['size'])/2
        out=max(0,*(cen-h-mn),*(mx-(cen+h)))
        print(tier,row['file'][:30],'tris',tris,row['triangles'],'bytes',len(b),'mats',[m['name'] for m in j['materials']],'posed',posed,'out',round(float(out),4),'size',np.round(mx-mn,3),'layout',solid['size'],'volume',round(vol,4),'flat tris',bad,'tex',len(j.get('textures',[])),'turn',row['facts']['layoutTurnDeg'],row['facts']['turnDeg'])
