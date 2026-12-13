import json,sys
p='pipeline/blender/hands/tools.json'
t=json.load(open(p)); s=t['swatches']['tin']; old=s['wear']
s['toneNoteQ1']="Dec 12, 2026, quality round 1 (the readers' lines of that day: 'blue-grey with painted-on rust dabs', 'blotchy blue-grey with white flecks, like dabbed paint', 'white smears like paint, not worn dull steel with rust at the joints'). The bare tin and every grey layer are a neutral grey a little to the warm, as T-B's steel is (MEASURED on T-B: the tank's wall 81, 78, 75 of 255, the hood 102, 99, 96); the three pale layers (the pale band of the hood, the pale patches, the pale streaks at 0.62 to 0.7) are gone or brought down to a light rub; the bright rim keeps to the ridges; a dark grime lies in the creases; the rust specks in the tubes' planes are fewer. The swatch before: bare 0.5, 0.45, 0.54."
def L(**k): return k
G=lambda v,w=(1.0,1.0,1.2): [round(v*w[0],4),round(v*w[1],4),round(v*w[2],4)]
s['colour']=G(0.33)
new=[
 L(colour=G(0.16),rough=0.72,metal=0.55,perMetre=9.0,**{'from':0.38,'to':0.62}),
 L(colour=G(0.26),rough=0.55,perMetre=70.0,detail=7.0,**{'from':0.48,'to':0.68}),
 L(colour=G(0.45),rough=0.5,perMetre=150.0,detail=4.0,stretch=[1.0,1.0,0.07],**{'from':0.58,'to':0.76}),
 L(colour=G(0.115),rough=0.7,metal=0.5,perMetre=35.0,detail=6.0,**{'from':0.56,'to':0.72}),
 old[5]|{'colour':G(0.1)},
 old[6]|{'colour':G(0.085)},
 old[7]|{'colour':G(0.125)},
 old[8]|{'colour':G(0.2,(1.0,0.96,1.05))},
 L(colour=[0.05,0.042,0.035],rough=0.9,metal=0.2,perMetre=40.0,detail=5.0,hollow=[0.012,0.55],**{'from':0.62,'to':0.9}),
 L(colour=G(0.52),rough=0.35,perMetre=60.0,detail=6.0,edge=[0.53,0.6,0.3],**{'from':0.76,'to':0.9}),
]
rust=[dict(w) for w in old[10:24]]
rust[10]['from']=0.66; rust[10]['to']=0.7      # old 20: the specks of the tubes' planes
rust[13]['from']=0.735; rust[13]['to']=0.76    # old 23
new+=rust+[old[24],old[25],old[26]]
s['wear']=new
open(p,'w').write(json.dumps(t,indent=1,ensure_ascii=False)+'\n')
print(len(old),len(new))
