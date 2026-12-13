import json,sys
p='pipeline/blender/hands/tools.json'
t=json.load(open(p)); s=t['swatches']['tin']; w=s['wear']
Wold=(1.0,0.95,1.2); W=(1.0,0.95,float(sys.argv[1]))
def regrey(c):
    v=c[0]/Wold[0]
    if abs(c[1]/Wold[1]-v)<2e-3 and abs(c[2]/Wold[2]-v)<2e-3: return [round(v*W[0],4),round(v*W[1],4),round(v*W[2],4)]
    return c
s['colour']=regrey(s['colour'])
for l in w: l['colour']=regrey(l['colour'])
l=[l for l in w if l.get('edge')==[0.51,0.58,0.22] and l['band01'][0]>0][0]; l['from']=float(sys.argv[2]); l['to']=float(sys.argv[3])
open(p,'w').write(json.dumps(t,indent=1,ensure_ascii=False)+'\n')
