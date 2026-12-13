from PIL import Image
import numpy as np, sys
for f,t in (('lantern-tin',[0.47,0.53,0.62]),('rusted-tin',[2.6,3,3.9])):
    a=np.asarray(Image.open(f'{sys.argv[1]}/{f}.colour.png').convert('RGB')).astype(float)/255
    g=a[0,0]; m=~np.all(a==g,axis=2)
    lin=np.where(a<=0.04045,a/12.92,((a+0.055)/1.055)**2.4)
    mean=lin[m].mean(axis=0)*np.array(t); print(f, 'laid mean', mean.round(4), 'blue-red', round(mean[2]-mean[0],4))
