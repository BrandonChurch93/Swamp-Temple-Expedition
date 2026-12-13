# The world point under every pixel of an id buffer (idbuf.py), from its camera and its distances along the ray.
import numpy as np, math
def points(Z):
    cam=Z['cam']; p=cam[:3]; f=cam[3:6]-p; f/=np.linalg.norm(f); r=np.cross(f,[0,1,0]); r/=np.linalg.norm(r); u=np.cross(r,f)
    H,W=Z['ids'].shape; th=math.tan(math.radians(cam[6])/2)
    xs=((np.arange(W)+0.5)-W/2)/(H/2)*th; ys=(H/2-(np.arange(H)+0.5))/(H/2)*th
    D=f[None,None,:]+xs[None,:,None]*r[None,None,:]+ys[:,None,None]*u[None,None,:]; D/=np.linalg.norm(D,axis=2,keepdims=True)
    return p[None,None,:]+D*Z['dist'][:,:,None]
