import json, math, numpy as np
L=json.load(open('world/layout.json')); A=[x for x in L['areas'] if x['id']=='8'][0]; C=A['cameras'][0]
W,H=1280,720
def proj(pt,p=C['p'],la=C['look_at'],vf=C['vfov_deg']):
    p=np.array(p,float); f=np.array(la,float)-p; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f)
    d=np.array(pt,float)-p; z=d@f; th=math.tan(math.radians(vf)/2)
    return (W/2+ (d@r)/z/th*(H/2), H/2-(d@u)/z/th*(H/2), z)
if __name__=='__main__':
    f=np.array(C['look_at'])-np.array(C['p']); print('aim: yaw %.2f deg from -z toward +x, pitch %.2f deg'%(math.degrees(math.atan2(f[0],-f[2])), math.degrees(math.atan2(f[1],math.hypot(f[0],f[2])))))
    print('hfov %.2f deg'%(2*math.degrees(math.atan(math.tan(math.radians(C['vfov_deg'])/2)*16/9))))
    P={'altar front top left':[-0.925,-0.53,-46.2],'altar front top right':[0.725,-0.53,-46.2],'altar front foot left':[-0.925,-1.0,-46.2],'altar front foot right':[0.725,-1.0,-46.2],
       'idol centre':[-0.1,0.25,-46.9],'trunk left edge y1.5':[-0.85,1.5,-47.7],'trunk right edge y1.5':[0.65,1.5,-47.7],
       'left pier right-front edge mid':[-2.81,0.4,-47.11],'left pier foot':[-2.81,-1.0,-47.11],'left pier top':[-2.81,1.8,-47.11],'left pier left-front edge':[-3.71,0.4,-47.11],
       'right pier left-front edge mid':[3.06,0.6,-47.11],'right pier top':[3.06,2.2,-47.11],'right pier foot':[3.06,-1.0,-47.11],
       'wall top behind trunk (run 8 inner)':[0,2.2,-51.6],'wall top run 7 mid':[2.028-0.115,2.2,-51.497+0.277],'wall top run 9 mid':[-2.028+0.115,2.2,-51.22],'wall top run 6 mid':[3.748-0.21,2.2,-50.348+0.21],'wall top run 10 mid':[-3.748+0.21,2.2,-50.138],
       'slabs centre':[0.1,-0.94,-45.0],'slabs near left':[-1.2,-0.94,-44.4],'slabs near right':[1.4,-0.94,-44.4],'puddle centre':[0.05,-0.99,-43.9],
       'fallen slab near left centre':[-2.6,-0.5,-43.6],'fallen fragment near right centre':[2.9,-0.7,-43.4]}
    for k,v in P.items():
        x,y,z=proj(v); print('%-38s x %6.0f y %5.0f  depth %.2f m'%(k,x,y,z))
