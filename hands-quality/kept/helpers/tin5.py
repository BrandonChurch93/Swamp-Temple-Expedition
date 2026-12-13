import json,sys
p='pipeline/blender/hands/tools.json'
t=json.load(open(p)); s=t['swatches']['tin']; old=s['wear']
W=tuple(float(x) for x in (sys.argv[1:4] or (1.0,1.0,1.3))); K=float(sys.argv[4]) if len(sys.argv)>4 else 1.0; SC=float(sys.argv[5]) if len(sys.argv)>5 else 1.6
def L(**k): return k
G=lambda v,w=W: [round(K*v*w[0],4),round(K*v*w[1],4),round(K*v*w[2],4)]
R=lambda f,t: {'from':f,'to':t}
s['colour']=G(0.33)
new=[
 L(colour=G(0.16),rough=0.72,metal=0.55,perMetre=9.0,**R(0.38,0.62)),
 L(colour=G(0.21),rough=0.55,perMetre=70.0,detail=4.0,**R(0.5,0.64)),
 L(colour=G(0.43),rough=0.5,perMetre=55.0,detail=4.0,**R(0.57,0.67)),
 L(colour=G(0.45),rough=0.5,perMetre=150.0,detail=4.0,stretch=[1.0,1.0,0.07],**R(0.58,0.76)),
 L(colour=G(0.115),rough=0.7,metal=0.5,perMetre=35.0,detail=6.0,**R(0.56,0.72)),
 old[5]|{'colour':G(0.1)},
 old[6]|{'colour':G(0.085)},
 old[7]|{'colour':G(0.125)},
 old[8]|{'colour':G(0.2)},
 L(colour=[0.05,0.042,0.04],rough=0.9,metal=0.2,perMetre=40.0,detail=5.0,hollow=[0.012,0.6],**R(0.6,0.88)),
 L(colour=G(0.52),rough=0.35,perMetre=60.0,detail=6.0,edge=[0.53,0.6,0.3],**R(0.76,0.9)),
]
rust=[dict(w) for w in old[10:24]]
rust[6]['from']=0.57; rust[6]['to']=0.78; rust[6]['hollow']=[0.012,0.65]      # old 16: the creases over the tank
rust[7]['from']=0.66; rust[7]['to']=0.86; rust[7]['hollow']=[0.012,0.65]      # old 17: the tank's creases
rust[8]['from']=0.59; rust[8]['to']=0.76                                       # old 18: the ridges
rust[10]['from']=0.66; rust[10]['to']=0.7      # old 20: the specks of the tubes' planes
rust[13]['from']=0.735; rust[13]['to']=0.76    # old 23
rust.insert(6, L(colour=[0.2,0.09,0.04],rough=0.92,metal=0.05,perMetre=34.0,detail=8.0,band01=[0.2,0.215,0.265,0.29],notOn='worn',**R(0.46,0.62)))   # where the tubes stand on the tank
rust.append(L(colour=[0.075,0.032,0.018],rough=0.95,metal=0.05,perMetre=60.0,detail=6.0,hollow=[0.012,0.5],notOn='worn',**R(0.7,0.84)))               # the dark heart of the rust in the creases
for w in rust: w['detail']=min(w.get('detail',6.0),5.0)
new+=rust+[old[24]|{'perMetre':170.0,'from':0.7,'to':0.74},old[25]|{'scuff':SC,'colour':[0.035,0.028,0.024]},old[26]]
s['wear']=new
open(p,'w').write(json.dumps(t,indent=1,ensure_ascii=False)+'\n')
print(len(old),len(new))
