# The murals (note n4299): whether the order of the rings reads from the stone at phone size, by code from a made file and its table:
# each ring sign's cut and each counting cup's cut, in px at 640 wide from the view roots.murals. The same reading as the test's
# (src/scenes/roots/dressing.test.ts), written first here. Reads only.   python3 signs-read.py <ABS folder of a full set> [out json]
import json, struct, sys, math
import numpy as np
T='/home/user/workspace/ste/out/work/wt-far2'; F=sys.argv[1]
C=json.load(open(T+'/config/showcase.json')); L=json.load(open(T+'/world/layout.json')); M=json.load(open(F+'/models.json'))
PHONE=640; SIGN_PX=90; MARK_PX=14; LINK=0.015
def pts_of(p, mat):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin_=b[20+n+8:]; out=[]
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        t=np.array(nd.get('translation',[0,0,0]),float); assert 'rotation' not in nd
        for pr in j['meshes'][nd['mesh']]['primitives']:
            if j['materials'][pr['material']]['name']!=mat: continue
            a=j['accessors'][pr['attributes']['POSITION']]; v=j['bufferViews'][a['bufferView']]; st=v.get('byteStride',12); o=v.get('byteOffset',0)+a.get('byteOffset',0)
            out.append(np.array([struct.unpack_from('<3f',bin_,o+i*st) for i in range(a['count'])],float)+t)
    return np.concatenate(out)
area=[a for a in L['areas'] if a.get('unit')=='roots'][0]; V=C['views']['roots.murals']['place']
eye=np.array([V['p'][0],area['floor_y']+C['walk']['eyeHeightM'],V['p'][1]]); look=np.array(V['lookAt'],float)
fw=look-eye; fw/=np.linalg.norm(fw); r=np.cross(fw,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,fw); fl=(PHONE/2)/math.tan(math.radians(C['formats']['captureFovDegrees']/2)); HI=PHONE*C['formats']['sceneStill']['height']/C['formats']['sceneStill']['width']
def px(q, eye_=None):
    d=np.array(q,float)-(eye if eye_ is None else eye_); z=d@fw; return np.array([PHONE/2+fl*(d@r)/z, HI/2-fl*(d@u)/z])
def reading(points, paint, eye_=None):
    S=paint.get('stone')
    if not S: return ['the bake\'s table does not say where the stone of the order stands (stone.murals.paint.stone)'], []
    mid=np.array(S['middle'],float); right=np.array(S['right'],float); up=np.array([0,1,0.]); into=np.cross(up,right); d=points-mid; a=d@right; b=d@up; dep=d@into
    cut=(dep>=S['cutM']/2)&(dep<=S['cutM']*1.25); a=a[cut]; b=b[cut]; R=S['signM']/2; faults=[]; rows=[]
    at=lambda x,y: px(mid+x*right+y*up, eye_)
    for g in paint['signs']:
        ca,cb=g['rightM'],g['upM']; rho=np.hypot(a-ca,b-cb); m=rho<=R+0.012
        if not m.any(): faults.append(f"turn {g['turn']}: no cut of a sign in the stone"); continue
        w=np.linalg.norm(at(a[m].max(),cb)-at(a[m].min(),cb)); h=np.linalg.norm(at(ca,b[m].max())-at(ca,b[m].min()))
        box=[at(a[m].min(),b[m].min()),at(a[m].max(),b[m].max()),at(a[m].min(),b[m].max()),at(a[m].max(),b[m].min())]
        if min(w,h)<SIGN_PX: faults.append(f"turn {g['turn']}: the sign is {w:.0f} by {h:.0f} px at {PHONE} wide, under {SIGN_PX}")
        if any(q[0]<0 or q[0]>PHONE or q[1]<0 or q[1]>HI for q in box): faults.append(f"turn {g['turn']}: the sign is not whole in the frame")
        c=rho<=0.6*R; xs=np.stack([a[c],b[c]],1); n=len(xs); lab=-np.ones(n,int); k=0
        for i in range(n):
            if lab[i]>=0: continue
            lab[i]=k; todo=[i]
            while todo:
                j=todo.pop(); near=np.where((lab<0)&(np.hypot(xs[:,0]-xs[j,0],xs[:,1]-xs[j,1])<LINK))[0]; lab[near]=k; todo+=list(near)
            k+=1
        cups=[xs[lab==q] for q in range(k) if (lab==q).sum()>=5]; marks=[]
        for cu in cups:
            mw=np.linalg.norm(at(cu[:,0].max(),cb)-at(cu[:,0].min(),cb)); mh=np.linalg.norm(at(ca,cu[:,1].max())-at(ca,cu[:,1].min())); marks.append([round(float(mw),1),round(float(mh),1)])
        if len(cups)!=g['turn']: faults.append(f"turn {g['turn']}: {len(cups)} counting marks are cut in its sign")
        if any(min(q)<MARK_PX for q in marks): faults.append(f"turn {g['turn']}: a counting mark is under {MARK_PX} px at {PHONE} wide: {marks}")
        rows.append({'ring':g['ring'],'turn':g['turn'],'signPx':[round(float(w),1),round(float(h),1)],'marks':len(cups),'markPx':marks})
    return faults, rows
if __name__=='__main__':
    P=pts_of(F+'/murals-on-the-right-wall.glb','wet-wall-block-stone'); paint=M['stone']['murals']['paint']
    faults,rows=reading(P,paint); res={'folder':F,'eye':eye.tolist(),'lookAt':look.tolist(),'wide':PHONE,'stone':paint.get('stone'),'faults':faults,'signs':rows}
    if paint.get('stone'):
        back=eye-3*fw; f2,_=reading(P,paint,back); res['brokenCopies']={'the eye 3 m further back':f2}
        S=paint['stone']; mid=np.array(S['middle'],float); right=np.array(S['right'],float); into=np.cross([0,1,0.],right); g=paint['signs'][2]; d=P-mid
        fill=(np.hypot(d@right-(g['rightM']+0.0),d@np.array([0,1,0.])-(g['upM']+0.055))<0.045); P2=P.copy(); P2[fill]-=np.outer((d@into)[fill],into); f3,_=reading(P2,paint); res['brokenCopies']['the upper cup of turn 3 filled']=f3
    s=json.dumps(res,indent=1); print(s)
    if len(sys.argv)>2: open(sys.argv[2],'w').write(s+'\n')
