import json,sys
o=json.load(open(sys.argv[1]))
print('pictures',len(o['pictures']),'facts',len(o['facts']),'swapped',o.get('swapped'))
def runs(r): return ' '.join('%d-%d'%(a,b) for a,b in r) or '-'
for p in o['pictures']:
    if 'fault' in p: print(p['n'],'FAULT'); continue
    b=p['band']
    print(p['n'], round(p['atMs']/1000,1), 'ans',p['finished'], '|', p['labelAtArrival'][:44], '| band pale',b['pale'],'white',b['white'],'rows>half pale',b['rowsOverHalfPale'],'white',b['rowsOverHalfWhite'],'least',b['least'],'| pale rows:',runs(p['overHalfPale']),'| white rows:',runs(p['overHalfWhite']))
for e in o['events']:
    if e['what'].startswith(('held','let go','the plan')): print('EVENT',round(e['atMs']/1000,1),e['picture'],e['finished'],e['what'])
