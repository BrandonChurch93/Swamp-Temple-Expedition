# A strip that stands out: a run of 15 rows or more whose pale (or white) share is HI or more, with a row of share LO
# or less within 40 rows above its top and within 40 rows under its foot (so: pale between two darker parts).
import json,sys
HI=float(sys.argv[2]) if len(sys.argv)>2 else 0.75; LO=float(sys.argv[3]) if len(sys.argv)>3 else 0.4
o=json.load(open(sys.argv[1]))
hits=0
for p in o['pictures']:
    if 'fault' in p: continue
    for name in ('pale','white'):
        a=p[name]; H=len(a); y=0
        while y<H:
            if a[y]>=HI:
                z=y
                while z+1<H and a[z+1]>=HI: z+=1
                if z-y+1>=15:
                    up=[v for v in a[max(0,y-40):y]]; dn=[v for v in a[z+1:z+41]]
                    if up and dn and min(up)<=LO and min(dn)<=LO:
                        hits+=1; print(p['n'], round(p['atMs']/1000,1), p.get('labelAtArrival',''), name, 'rows %d-%d'%(y,z), 'share %.2f-%.2f'%(min(a[y:z+1]),max(a[y:z+1])), 'least above %.2f under %.2f'%(min(up),min(dn)))
                y=z+1
            else: y+=1
print('strips standing out (share >= %.2f between rows <= %.2f):'%(HI,LO), hits, 'in', len(o['pictures']), 'pictures')
