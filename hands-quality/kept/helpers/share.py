from PIL import Image
import numpy as np, sys, json
a=np.asarray(Image.open(f'{sys.argv[1]}/lantern-tin.colour.png').convert('RGB')).astype(float)/255
m=~np.all(a==a[0,0],axis=2)
lin=np.where(a<=0.04045,a/12.92,((a+0.055)/1.055)**2.4)*np.array([0.47,0.53,0.62])
p=lin[m]; rust=p[:,0]>1.5*p[:,2]
print('rust share',round(rust.mean(),3),'rust mean',p[rust].mean(axis=0).round(3),'grey mean',p[~rust].mean(axis=0).round(3))
