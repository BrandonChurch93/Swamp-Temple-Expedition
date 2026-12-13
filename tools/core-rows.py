# The heart shape round, the paper on stone.backM: run in the bake worktree (cwd). Reads only world/layout.json, config/showcase.json and pipeline/blender/heart/stone-shapes.json; prints, for each solid the stone script lays, its numbers that stand before the box behind its stones. Nothing is baked, laid or drawn; /tmp/core-rows.json is written.
import json, re, sys, os
ROOT='.'; CFG=json.load(open('config/showcase.json')); LAY=json.load(open(CFG['world']['layout']['path']))
SH=json.load(open('pipeline/blender/heart/stone-shapes.json')); ST=SH['stone']; AREA=[a for a in LAY['areas'] if a.get('unit')=='heart'][0]
slug=lambda n: re.sub(r'[^a-z0-9]+','-',n.lower()).strip('-')
def facing(s):
    for row in ST.get('faces',()):
        if re.search(row['match'],s['name']): return row
    return {}
kindof={'wall':'wall','pillar':'pier','floor':'floor','ceiling':'ceil'}
rows=[]
for s in AREA['solids']:
    if SH.get('only') is not None and s['name'] not in SH['only']: continue
    ov=facing(s); k=ov.get('as',s['kind']); kind=kindof.get(k)
    if not kind or kind=='ceil': rows.append((s['name'],s['kind'],'not laid')); continue
    K={**ST[kind],**ov.get('of',{})} if ov else ST[kind]
    thin=ov.get('thin',min(range(3),key=lambda a:s['size'][a]))
    proud=K.get('proudM',ST['proudM']); lean=K.get('leanM',ST['leanM']); wear=K.get('wearM',ST['wearM']); chip=K.get('chipM',ST['chipM']); brk=K.get('brokenM',ST['brokenM']) if K.get('brokenShare01',ST['brokenShare01'])>0 else 0
    cap=K['cap']['backM'] if K.get('cap') else 0
    rings=K.get('rings'); fl=K.get('flutes'); carve=(rings or {}).get('deepM',0); pit=((rings or {}).get('pit') or {}).get('deepM',0)
    setback=max(0,-proud[0])+cap
    rows.append(dict(name=s['name'],file=slug(s['name'])+'.glb',kind=kind,size=s['size'],thin=thin,proud=proud,cap=cap,lean=lean,wear=wear,chip=chip,broken=brk,ring=carve,pit=pit,flute=(fl or {}).get('deepM',0),fluteEnds=bool(fl and fl.get('ends')),brokenTop=bool(K.get('brokenTop')),ruin=bool(K.get('ruin') and kind=='wall' and re.search(K['ruin']['match'],s['name'])),endBreak=bool(K.get('endBreak') and re.search(K['endBreak']['match'],s['name'])),seen=ov.get('seen'),
        worstFace=round(setback+lean+wear+max(carve+pit,0),4), worstFlute=round(lean*0+wear+(fl or {}).get('deepM',0),4) if fl else 0))
json.dump(rows,open('/tmp/core-rows.json','w'),indent=1)
for r in rows:
    if isinstance(r,tuple): print(r); continue
    print(f"{r['file'][:52]:52} {r['kind']:5} size {r['size']} thin {r['thin']} proud {r['proud']} cap {r['cap']} lean {r['lean']} wear {r['wear']} chip {r['chip']} brk {r['broken']} ring {r['ring']} pit {r['pit']} flute {r['flute']}{' ends' if r['fluteEnds'] else ''} bt {int(r['brokenTop'])} ruin {int(r['ruin'])} eb {int(r['endBreak'])} | worst face {r['worstFace']} flute {r['worstFlute']}")
print(len(rows), 'solids named in only:', len(SH['only']), 'voids', sum(1 for s in AREA['solids'] if s['kind']=='void'), 'all solids', len(AREA['solids']))
print('wallRings', {k:v for k,v in ST.get('wallRings',{}).items() if not k.lower().endswith('note')} if isinstance(ST.get('wallRings'),dict) else ST.get('wallRings'))
