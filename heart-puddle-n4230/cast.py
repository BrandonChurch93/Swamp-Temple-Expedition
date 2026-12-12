# The rim of the pool in S12 (references/approved/Swamp Temple Expedition - SR3 12 Heart Fix - 2720x1530.png): 26 points
# of its edge, in pixels of the picture, read by eye (to about 20 px) from two unmarked crops of it (x 760..1440 and
# 1440..2120, y 1250..1530, each shown at twice its size; crop px / 2 + the crop's corner = picture px). Each point is
# cast through the layout's camera of S12 (world/layout.json, area 8, cameras[0]: p, look_at, vfov_deg, picture_size;
# up is +y) onto the plane of the puddle's sheet (y -0.99, the top of the layout's box), which gives its x and z in the
# world. The ring is then put in the measure of its own box (x and z from -1 to 1): those are the 26 points of RIM in
# src/scenes/heart/puddle.ts. Run: python3 cast.py (it needs nothing but this file; the camera's numbers are copied
# below from world/layout.json as it stands at main 4ab7a43ef). It prints the pool's reach in plan and the 26 points,
# and writes cast.json beside the place it is run from.
import json, math
W,H=2720,1530
p=(-0.301,0.225,-39.8); la=(-0.175,0.179,-44.798); vfov=34.62; Y=-0.99
ring=[(885,1380),(910,1342),(1020,1337),(1140,1332),(1225,1340),(1310,1335),(1440,1340),(1540,1345),(1655,1357),(1720,1367),(1820,1380),(1940,1395),(2065,1417),(2070,1427),(1990,1442),(1890,1450),(1760,1452),(1690,1460),(1565,1467),(1440,1470),(1290,1470),(1210,1462),(1140,1455),(1060,1437),(1000,1425),(910,1415)]
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def norm(a):
    l=math.sqrt(sum(x*x for x in a)); return tuple(x/l for x in a)
f=norm(sub(la,p)); r=norm(cross(f,(0,1,0))); u=cross(r,f)
fl=(H/2)/math.tan(math.radians(vfov/2))
pts=[]
for (px,py) in ring:
    d=tuple(f[i]*fl+r[i]*(px-W/2)+u[i]*(H/2-py) for i in range(3))
    t=(Y-p[1])/d[1]
    pts.append((p[0]+d[0]*t,p[2]+d[2]*t))
xs=[a for a,_ in pts]; zs=[b for _,b in pts]
print('plan x %.2f..%.2f (%.2f m), z %.2f..%.2f (%.2f m)'%(min(xs),max(xs),max(xs)-min(xs),min(zs),max(zs),max(zs)-min(zs)))
cx=(min(xs)+max(xs))/2; cz=(min(zs)+max(zs))/2
unit=[(round((a-cx)/((max(xs)-min(xs))/2),3),round((b-cz)/((max(zs)-min(zs))/2),3)) for a,b in pts]
print(json.dumps(unit))
json.dump({'pixels':ring,'plan_x_z':[[round(a,4),round(b,4)] for a,b in pts],'unit':unit,'centre_x_z':[round(cx,4),round(cz,4)]},open('cast.json','w'),indent=1)
