# n4213: did a whole-width band stand on rows 694 to 746 with darker rows above and below it?
# Per picture: the mean share of a row that is pale (all channels >= 200) and white (>= 240), and the mean least
# channel, on the 53 rows 694-746, on the 53 rows above (641-693) and on the 53 rows under (747-799); the rows of
# 694-746 over half pale. BAND = the named rows' pale share is over a half and both neighbours' is under a half.
import json,sys
o=json.load(open(sys.argv[1]))
def m(a,f,t): return sum(a[f:t+1])/(t-f+1)
print('\t'.join(['picture','seconds','answers come','asked as it arrived','pale share above|694-746|under','white share above|694-746|under','least channel above|694-746|under','rows of 694-746 over half pale','BAND']))
n=0
for p in o['pictures']:
    if 'fault' in p: continue
    P=[m(p['pale'],641,693),m(p['pale'],694,746),m(p['pale'],747,799)]; Wt=[m(p['white'],641,693),m(p['white'],694,746),m(p['white'],747,799)]; L=[m(p['least'],641,693),m(p['least'],694,746),m(p['least'],747,799)]
    band = P[1]>0.5 and P[0]<0.5 and P[2]<0.5; n+=band
    print('\t'.join([str(p['n']), '%.1f'%(p['atMs']/1000), str(p['finished']), p['labelAtArrival'], '|'.join('%.2f'%v for v in P), '|'.join('%.2f'%v for v in Wt), '|'.join('%d'%round(v) for v in L), str(sum(1 for v in p['pale'][694:747] if v>0.5)), 'YES' if band else 'no']))
print('pictures', len(o['pictures']), 'with a band by that measure:', n, '; most pale share of the named rows where both neighbours are under a half:', '%.2f'%max([m(p['pale'],694,746) for p in o['pictures'] if 'fault' not in p and m(p['pale'],641,693)<0.5 and m(p['pale'],747,799)<0.5] or [0]))
