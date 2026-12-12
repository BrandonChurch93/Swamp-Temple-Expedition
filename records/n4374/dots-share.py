# note n4374 (the murals, the dots): for each counting dot of the order's stone, the share of its disc that is pale, by code from
# a made file of the full set and its table; no picture is read. Two readings a dot:
#   laid: the area of the pale paint's triangles in the dot's disc over the disc's area (a whole disc of 20 sides gives 0.984);
#   seen: of places spread over the disc, the share at which a ray from the eye of the view roots.murals meets pale paint first
#         (the stone's own cut may stand before it).
# A dot is found by its cup as cut in the stone; its middle is the point its pale pieces share; its disc's radius is the
# farthest reach of pale paint from any dot's middle (the paint's own radius, read from the file). Reads only.   python3 dots-share.py <ABS folder of a full set> [out json]
import json, struct, sys, math
import numpy as np
T='/home/user/workspace/ste/out/work/wt-far2'; F=sys.argv[1]
C=json.load(open(T+'/config/showcase.json')); L=json.load(open(T+'/world/layout.json')); M=json.load(open(F+'/models.json'))
LINK=0.015
def prims(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin_=b[20+n+8:]; out={}
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0)
        comp={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]; dt={5126:np.float32,5121:np.uint8,5123:np.uint16,5125:np.uint32}[a['componentType']]; w=comp*np.dtype(dt).itemsize; st=v.get('byteStride') or w
        raw=np.frombuffer(bin_,dtype=np.uint8,count=(a['count']-1)*st+w,offset=o)
        if st==w: return raw.view(dt).reshape(a['count'],comp).astype(float)
        return np.stack([raw[k*st:k*st+w].view(dt) for k in range(a['count'])]).astype(float)
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        assert 'rotation' not in nd and 'scale' not in nd; t=np.array(nd.get('translation',[0,0,0]),float)
        for pr in j['meshes'][nd['mesh']]['primitives']:
            name=j['materials'][pr['material']]['name']; P=acc(pr['attributes']['POSITION'])+t; I=acc(pr['indices']).astype(int).reshape(-1,3)
            out.setdefault(name,[]).append({'P':P,'I':I,**{k:acc(pr['attributes'][k])[:,0] for k in ('_TINT','_TONE') if k in pr['attributes']}})
    return out
area=[a for a in L['areas'] if a.get('unit')=='roots'][0]; V=C['views']['roots.murals']['place']
eye=np.array([V['p'][0],area['floor_y']+C['walk']['eyeHeightM'],V['p'][1]])
G=prims(F+'/murals-on-the-right-wall.glb'); paint=M['stone']['murals']['paint']; S=paint['stone']
mid=np.array(S['middle'],float); right=np.array(S['right'],float); up=np.array([0,1,0.]); into=np.cross(up,right)
def frame(P): d=P-mid; return d@right, d@up, d@into
st=G['wet-wall-block-stone']; SP=np.concatenate([g['P'] for g in st]); off=np.cumsum([0]+[len(g['P']) for g in st]); SI=np.concatenate([g['I']+off[k] for k,g in enumerate(st)])
pa=G[paint['surface']]; PP=np.concatenate([g['P'] for g in pa]); off=np.cumsum([0]+[len(g['P']) for g in pa]); PI=np.concatenate([g['I']+off[k] for k,g in enumerate(pa)]); TINT=np.concatenate([g['_TINT'] for g in pa]); TONE=np.concatenate([g['_TONE'] for g in pa])
a,b,dep=frame(SP); cut=(dep>=S['cutM']/2)&(dep<=S['cutM']*1.25); R=S['signM']/2
# the cups, as the test finds them: the stone's cut points within 0.6 of a sign's radius, joined where nearer than LINK
dots=[]
for g in paint['signs']:
    rho=np.hypot(a-g['rightM'],b-g['upM']); c=cut&(rho<=0.6*R); xs=np.stack([a[c],b[c]],1); n=len(xs); lab=-np.ones(n,int); k=0
    for i in range(n):
        if lab[i]>=0: continue
        lab[i]=k; todo=[i]
        while todo:
            j=todo.pop(); near=np.where((lab<0)&(np.hypot(xs[:,0]-xs[j,0],xs[:,1]-xs[j,1])<LINK))[0]; lab[near]=k; todo+=list(near)
        k+=1
    for q in range(k):
        cu=xs[lab==q]
        if len(cu)>=5: dots.append({'ring':g['ring'],'turn':g['turn'],'a':float((cu[:,0].max()+cu[:,0].min())/2),'b':float((cu[:,1].max()+cu[:,1].min())/2)})
# the pale paint: triangles all of whose points are the second tint (1), in the stone's own frame
pa_,pb_,pd_=frame(PP); pale=(TINT[PI]>=0.5).all(1); TA=np.stack([pa_[PI],pb_[PI]],2)[pale]; TD=pd_[PI][pale].mean(1); TT=TONE[PI][pale].mean(1)
cen=TA.mean(1); own=np.array([np.argmin([math.hypot(c[0]-d['a'],c[1]-d['b']) for d in dots]) for c in cen]); far=np.array([math.hypot(c[0]-dots[o]['a'],c[1]-dots[o]['b']) for c,o in zip(cen,own)])
near=far<0.06
# a dot's own middle: the point its pieces share (each piece of the disc is a wedge from the middle), where its cup's middle was taken first
for k,d in enumerate(dots):
    t=TA[(own==k)&near].reshape(-1,2)
    if len(t)>=6:
        u,c=np.unique(np.round(t,5),axis=0,return_counts=True); d['a'],d['b']=float(u[c.argmax()][0]),float(u[c.argmax()][1]); d['shared']=int(c.max())
reach=max(np.hypot(TA[near][:,:,0]-np.array([dots[o]['a'] for o in own[near]])[:,None],TA[near][:,:,1]-np.array([dots[o]['b'] for o in own[near]])[:,None]).max(1)); r=float(reach)
def tri_area(t): return abs((t[:,1,0]-t[:,0,0])*(t[:,2,1]-t[:,0,1])-(t[:,2,0]-t[:,0,0])*(t[:,1,1]-t[:,0,1]))/2
def inside(t,x,y):
    def s(p,q): return (x-t[:,q,0])*(t[:,p,1]-t[:,q,1])-(t[:,p,0]-t[:,q,0])*(y-t[:,q,1])
    d1,d2,d3=s(0,1),s(1,2),s(2,0); return ~(((d1<0)|(d2<0)|(d3<0))&((d1>0)|(d2>0)|(d3>0)))
# the stone's triangles, in the world, for the rays
W0,W1,W2=SP[SI[:,0]],SP[SI[:,1]],SP[SI[:,2]]
def hid(o,target,box):
    """whether a triangle of the stone near the dot stands on the ray from o to target, before it"""
    d=target-o; ln=np.linalg.norm(d); d/=ln; e1=W1[box]-W0[box]; e2=W2[box]-W0[box]; h=np.cross(d,e2); det=(e1*h).sum(1); ok=np.abs(det)>1e-12; inv=np.where(ok,1/np.where(ok,det,1),0)
    s=o-W0[box]; u=(s*h).sum(1)*inv; q=np.cross(s,e1); v=(q@d)*inv; t=(e2*q).sum(1)*inv
    return bool((ok&(u>=0)&(v>=0)&(u+v<=1)&(t>1e-6)&(t<ln-2e-3)).any())
N=600; rows=[]
for k,d in enumerate(dots):
    m=(own==k)&near; t=TA[m]; laid=float(tri_area(t).sum()/(math.pi*r*r)); depth=float(TD[m].mean()) if m.any() else None
    cw=mid+d['a']*right+d['b']*up; sc=(np.abs((SP[SI].mean(1)-cw)@right)<0.08)&(np.abs((SP[SI].mean(1)-cw)@up)<0.12); box=np.where(sc)[0]; seen=0
    for i in range(N):
        rr=r*math.sqrt((i+0.5)/N); th=i*2.399963229728653; x,y=d['a']+rr*math.cos(th),d['b']+rr*math.sin(th)
        if not m.any() or not inside(t,x,y).any(): continue
        if not hid(eye,mid+x*right+y*up+depth*into,box): seen+=1
    rows.append({'ring':d['ring'],'turn':d['turn'],'rightM':round(d['a'],4),'upM':round(d['b'],4),'pieces':int(m.sum()),'laid01':round(laid,4),'seen01':round(seen/N,4),'tone':round(float(TT[m].mean()),3) if m.any() else None})
res={'folder':F,'eye':eye.tolist(),'discRadiusM':round(r,4),'aWholeDiscOf20SidesLaid01':round(20/2*math.sin(2*math.pi/20)/math.pi,4),'places':N,'dots':rows,'leastLaid01':min(q['laid01'] for q in rows),'leastSeen01':min(q['seen01'] for q in rows)}
s=json.dumps(res,indent=1); print(s)
if len(sys.argv)>2: open(sys.argv[2],'w').write(s+'\n')
