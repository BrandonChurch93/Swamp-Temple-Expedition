import json, re, sys
# set3.py '<json of root keys>' '<json of altar rule keys>' '<json of altar of-keys>' : rewrites single values in place in the shapes file by text, keeping its layout
G='pipeline/blender/heart/stone-shapes.json'; S=json.load(open(G,encoding='utf8'))
root=json.loads(sys.argv[1]); rule=json.loads(sys.argv[2]); of=json.loads(sys.argv[3])
K=S['tree']['lying']['Thick root across the altar front']
for k,v in root.items():
    if v is None: K.pop(k,None)
    else: K[k]=v
A=[r for r in S['stone']['faces'] if r['match']=='^Altar'][0]
for k,v in rule.items(): A[k]=v
for k,v in of.items():
    if isinstance(v,dict) and isinstance(A['of'].get(k),dict): A['of'][k].update(v)
    else: A['of'][k]=v
del S['wallGrowth']['rootTone']
json.dump(S,open('/tmp/shapes-try.json','w',encoding='utf8'))
