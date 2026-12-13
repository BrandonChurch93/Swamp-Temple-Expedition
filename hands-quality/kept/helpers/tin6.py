import json,sys
p='pipeline/blender/hands/tools.json'
t=json.load(open(p)); s=t['swatches']['tin']; w=s['wear']
W=(1.0,0.95,1.2); Wold=(1.0,0.93,1.12)
def regrey(c):
    v=c[0]/Wold[0]
    if abs(c[1]/Wold[1]-v)<2e-3 and abs(c[2]/Wold[2]-v)<2e-3: return [round(v*W[0],4),round(v*W[1],4),round(v*W[2],4)]
    return c
s['colour']=regrey(s['colour'])
n=0
for l in w:
    c=regrey(l['colour']); n+= c!=l['colour']; l['colour']=c
print('greys moved',n)
# the rust: less of it in the planes
def find(pred): return [l for l in w if pred(l)]
big=find(lambda l: l.get('perMetre')==26.0 and l['colour'][0]>l['colour'][2]*2)[0]; big['from']=0.63; big['to']=0.73
rim=find(lambda l: l.get('band01')==[0.7,0.735,0.765,0.79])[0]; rim['from']=0.5; rim['to']=0.66
for l in find(lambda l: 'hollow' in l and l['colour'][0]>l['colour'][2]*2 and l.get('perMetre')==48.0):
    if l['band01'][0]>0: l['from']=0.6; l['to']=0.8
    else: l['from']=0.7; l['to']=0.88
ed=find(lambda l: l.get('edge')==[0.51,0.58,0.22] and l['band01'][0]>0)[0]; ed['from']=0.62; ed['to']=0.8
open(p,'w').write(json.dumps(t,indent=1,ensure_ascii=False)+'\n')
