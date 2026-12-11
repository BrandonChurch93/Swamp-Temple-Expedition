import csv, sys, collections
def read(p):
    rows=list(csv.reader(open(p), delimiter='\t')); h=rows[0]
    ih=[i for i,c in enumerate(h) if c.startswith('head deg')][0]; iw=h.index('how')
    return h, rows[1:], ih, iw
h, rows, ih, iw = read(sys.argv[1])
by=collections.defaultdict(lambda: [0,0,0,0])
for r in rows:
    d=float(r[ih]); b=by[d]; b[0]+=1
    b[1]+= r[iw]=='through'; b[2]+= r[iw]=='stands'; b[3]+= r[iw] not in ('through','stands')
print('all', len(rows), 'through', sum(b[1] for b in by.values()), 'stands', sum(b[2] for b in by.values()), 'moving', sum(b[3] for b in by.values()))
print(' '.join(f"{int(d):+d}:{by[d][1]}/{by[d][0]}" for d in sorted(by)))
for lim in (10,30,45):
    print('within', lim, sum(by[d][1] for d in by if abs(d)<=lim), 'of', sum(by[d][0] for d in by if abs(d)<=lim), '| minus', sum(by[d][1] for d in by if -lim<=d<0), 'of', sum(by[d][0] for d in by if -lim<=d<0),'| plus', sum(by[d][1] for d in by if 0<d<=lim), 'of', sum(by[d][0] for d in by if 0<d<=lim))
if len(sys.argv)>2:
    h2, rows2, ih2, iw2 = read(sys.argv[2])
    lost=[(a[:4],a[ih],a[iw],b[iw]) for a,b in zip(rows,rows2) if a[iw]=='through' and b[iw]!='through']
    print('through in the first and not in the second:', len(lost)); print(lost[:8])
