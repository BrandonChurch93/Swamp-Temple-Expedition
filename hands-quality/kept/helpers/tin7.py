import json,sys
p='pipeline/blender/hands/tools.json'
t=json.load(open(p)); w=t['swatches']['tin']['wear']
def one(pred):
    r=[l for l in w if pred(l)]; assert len(r)==1,len(r); return r[0]
l=one(lambda l: l.get('perMetre')==320.0 and 'stretch' in l); l['from']=0.66; l['to']=0.69
l=one(lambda l: l.get('perMetre')==95.0 and l['colour']==[0.15,0.07,0.035]); l['from']=0.7; l['to']=0.8
l=one(lambda l: l.get('perMetre')==140.0); l['from']=0.7; l['to']=0.77
l=one(lambda l: l.get('perMetre')==240.0); l['from']=0.69; l['to']=0.72
open(p,'w').write(json.dumps(t,indent=1,ensure_ascii=False)+'\n')
