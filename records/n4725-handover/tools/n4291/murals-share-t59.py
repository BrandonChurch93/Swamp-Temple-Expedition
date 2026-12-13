# notes n4291 point 1 and n4299 point 3 (the same shares again, after take 59): the share of the judged frame that each carved stone of the murals and each of the four ring signs
# takes, by code: the made file's own points laid into the camera of a view, nothing hid by any other thing (the hanging
# roots are cut in the view's state). A reading; no picture is drawn and no file is changed.   python3 murals-share.py [out json]
import json, struct, sys, math
import numpy as np
T='/home/user/workspace/ste/out/work/wt-far2'
C=json.load(open(T+'/config/showcase.json')); L=json.load(open(T+'/world/layout.json')); M=json.load(open(T+'/public/models/roots/models.json'))
def glb(p):
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin_=b[20+n+8:]; out={}
    for m in j['meshes']:
        for pr in m['primitives']:
            a=j['accessors'][pr['attributes']['POSITION']]; v=j['bufferViews'][a['bufferView']]; st=v.get('byteStride',12); o=v.get('byteOffset',0)+a.get('byteOffset',0)
            pts=np.array([struct.unpack_from('<3f',bin_,o+i*st) for i in range(a['count'])],dtype=np.float64)
            ia=j['accessors'][pr['indices']]; iv=j['bufferViews'][ia['bufferView']]; io=iv.get('byteOffset',0)+ia.get('byteOffset',0)
            idx=np.frombuffer(bin_,dtype={5125:'<u4',5123:'<u2',5121:'u1'}[ia['componentType']],count=ia['count'],offset=io)
            name=j['materials'][pr['material']]['name']; tri=pts[idx].reshape(-1,3,3); out[name]=np.concatenate([out[name],tri]) if name in out else tri
    return out, [n_.get('name') for n_ in j['nodes']], [n_.get('translation') for n_ in j['nodes']]
area=[a for a in L['areas'] if a.get('unit')=='roots'][0]; box=[s for s in area['solids'] if s['name']=='Murals on the right wall'][0]
G,nodes,trans=glb(T+'/public/models/roots/murals-on-the-right-wall.glb')
stone=G['wet-wall-block-stone'].reshape(-1,3); paint=G['mural-paint'].reshape(-1,3)
# the three stones: the stone's points fall into three runs along the wall (z)
# take 59 (n4299): the stone of the order is larger than the other two. Its place is the table's (stone.murals.paint.stone); the other two
# share the run of the wall before it in two equal parts, as they did in thirds before.
PS=M['stone']['murals']['paint']['stone']; zlo=stone[:,2].min(); zo=PS['middle'][2]-PS['acrossM']/2; cuts=[zlo,(zlo+zo)/2,zo,PS['middle'][2]+PS['acrossM']/2]
SHP=json.load(open('/home/user/workspace/ste/out/work/wt-bake/pipeline/blender/roots/shapes.json'))['murals']['on']['Murals on the right wall']['stones']
zbox=box['centre'][2]-box['size'][2]/2
stones=[]
for a,b in zip(cuts[:-1],cuts[1:]):
    m=(stone[:,2]>=a-1e-6)&(stone[:,2]<=b+1e-6); q=stone[m]; mid=(a+b)/2
    fig=min(SHP,key=lambda f: abs(zbox+f['along01']*box['size'][2]-mid))['figure']
    stones.append({'min':np.array([q[:,0].min(),q[:,1].min(),a]),'max':np.array([q[:,0].max(),q[:,1].max(),b]),'figure':fig})
def cam_of(p,la,vfov,W,H):
    p=np.array(p,float); f=np.array(la,float)-p; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f); fl=(H/2)/math.tan(math.radians(vfov/2))
    def px(q):
        d=np.array(q,float)-p; zz=d@f; return np.array([W/2+fl*(d@r)/zz, H/2-fl*(d@u)/zz]), zz
    return px
def clip(poly,W,H):
    for ax,lim,keep in ((0,0,1),(0,W,-1),(1,0,1),(1,H,-1)):
        out=[]
        for i in range(len(poly)):
            a,b=poly[i],poly[(i+1)%len(poly)]; ia=(a[ax]-lim)*keep>=0; ib=(b[ax]-lim)*keep>=0
            if ia: out.append(a)
            if ia!=ib: t=(lim-a[ax])/(b[ax]-a[ax]); out.append(a+t*(b-a))
        poly=out
        if not poly: return []
    return poly
def area_of(poly): return 0.0 if len(poly)<3 else abs(sum(poly[i][0]*poly[(i+1)%len(poly)][1]-poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly))))/2
W,H=C['formats']['sceneStill']['width'],C['formats']['sceneStill']['height']; eyeH=C['walk']['eyeHeightM']; floor=area['floor_y']
vf=math.degrees(2*math.atan(math.tan(math.radians(C['formats']['captureFovDegrees']/2))/(W/H)))
V=C['views']['roots.murals']['place']; s07=[c for c in area['cameras'] if c['scene'].startswith('07 ')][0]
views={'roots.murals':{'p':[V['p'][0],floor+eyeH,V['p'][1]],'look_at':V['lookAt'],'vfov_deg':round(vf,3)},
       'roots.test (the camera of S07)':{'p':s07['p'],'look_at':s07['look_at'],'vfov_deg':s07['vfov_deg']},
       'roots.walker':{'p':[s07['p'][0],floor+eyeH,s07['p'][2]],'look_at':[s07['look_at'][0],floor+eyeH,s07['look_at'][2]],'vfov_deg':round(vf,3)}}
P=M['stone']['murals']['paint']; res={'frame':[W,H],'stonesInTheFile':len(stones),'views':{}}
face_x=min(s['min'][0] for s in stones)   # the carved faces look toward the hall's middle line (lower x)
for name,v in views.items():
    px=cam_of(v['p'],v['look_at'],v['vfov_deg'],W,H); rows=[]
    for i,s in enumerate(stones):
        lo,hi=s['min'],s['max']; corners=[[lo[0],lo[1],lo[2]],[lo[0],lo[1],hi[2]],[lo[0],hi[1],hi[2]],[lo[0],hi[1],lo[2]]]
        pr=[px(c) for c in corners]; front=all(zz>0.05 for _,zz in pr); poly=clip([q for q,_ in pr],W,H) if front else []
        whole=area_of([q for q,_ in pr]) if front else None; mid=(lo+hi)/2; d=float(np.linalg.norm(mid-np.array(v['p'])))
        rows.append({'stone':i+1,'figure':s['figure'],'z':[round(float(lo[2]),3),round(float(hi[2]),3)],'y':[round(float(lo[1]),3),round(float(hi[1]),3)],'acrossM':round(float(hi[2]-lo[2]),3),'highM':round(float(hi[1]-lo[1]),3),
          'fromTheEyeM':round(d,3),'shareOfTheFrame':round(area_of(poly)/(W*H),4),'shareOfItInTheFrame':round(area_of(poly)/whole,3) if whole else 0.0,'allBeforeTheCamera':front})
    v['stones']=rows; res['views'][name]=v
# the four ring signs: on the stone of the order, each counted from that stone's middle (right: the right hand of one who faces the stone, +z here)
order=[s for s in stones if s['figure']=='patches'][0]; mid=np.array([order['min'][0],PS['middle'][1],PS['middle'][2]]); HW=PS['signM']/2+0.005   # the signs are counted from the stone's middle as the table has it
for name,v in res['views'].items():
    px=cam_of(v['p'],v['look_at'],v['vfov_deg'],W,H); rows=[]
    for g in P['signs']:
        c=np.array([mid[1]+g['upM'],mid[2]+g['rightM']]); m=(np.abs(paint[:,1]-c[0])<HW)&(np.abs(paint[:,2]-c[1])<HW); q=paint[m]
        lo,hi=q.min(axis=0),q.max(axis=0); corners=[[lo[0],lo[1],lo[2]],[lo[0],lo[1],hi[2]],[lo[0],hi[1],hi[2]],[lo[0],hi[1],lo[2]]]
        pr=[px(cc) for cc in corners]; front=all(zz>0.05 for _,zz in pr); poly=clip([q_ for q_,_ in pr],W,H) if front else []
        xs=[q_[0] for q_ in poly]; ys=[q_[1] for q_ in poly]
        rows.append({'ring':g['ring'],'turn':g['turn'],'dots':g['dots'],'at':[round(float((lo[0]+hi[0])/2),3),round(float(c[0]),3),round(float(c[1]),3)],'acrossM':round(float(hi[2]-lo[2]),3),'highM':round(float(hi[1]-lo[1]),3),'paintPoints':int(m.sum()),
          'shareOfTheFrame':round(area_of(poly)/(W*H),5),'pxAt2720':[round(max(xs)-min(xs),1),round(max(ys)-min(ys),1)] if poly else None,'pxAt640':[round((max(xs)-min(xs))*640/W,1),round((max(ys)-min(ys))*640/W,1)] if poly else None,
          'fromTheEyeM':round(float(np.linalg.norm(np.array([lo[0],c[0],c[1]])-np.array(v['p']))),3)})
    v['signs']=rows
res['order']=P['order']; res['stoneOfTheOrder']=PS
s=json.dumps(res,indent=1); print(s)
if len(sys.argv)>1: open(sys.argv[1],'w').write(s+'\n')
