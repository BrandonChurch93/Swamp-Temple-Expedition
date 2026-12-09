# Scratch, never committed: (b) against the batch's base. Compares the head's files (made on the morning of Dec 9, head not moved, the same tools)
# with the base's, line by line, and writes the differing lines raw. Nothing is drawn. The morning's lists are not written over.
import hashlib, subprocess, os
W='/home/user/workspace/Swamp-Temple-Expedition/out/work/hands/'
R='/home/user/workspace/Swamp-Temple-Expedition'
def sha(p): return hashlib.sha256(open(p,'rb').read()).hexdigest()
def lines(p): return open(p).read().split('\n')
head=subprocess.check_output(['git','-C',R,'rev-parse','HEAD']).decode().strip()
base=subprocess.check_output(['git','-C',R,'rev-parse','origin/lead/batch16']).decode().strip()
def diff(a,b,out,tool,what):
    la,lb=lines(W+a),lines(W+b)
    rows=[]
    for i in range(max(len(la),len(lb))):
        x=la[i] if i<len(la) else ''
        y=lb[i] if i<len(lb) else ''
        if x!=y: rows.append((i+1,x,y))
    o=['# '+what,
       '# tool: '+tool+' (run by vitest in each tree; no draw); compared line by line by /tmp/next/differ-base.py',
       '# base: '+base+' (lead/batch16) file '+b+' bytes '+str(os.path.getsize(W+b))+' lines '+str(len(lb)-1)+' sha256 '+sha(W+b),
       '# head: '+head+' file '+a+' bytes '+str(os.path.getsize(W+a))+' lines '+str(len(la)-1)+' sha256 '+sha(W+a),
       '# differing lines: '+str(len(rows)),
       'line\ttree\trow']
    for i,x,y in rows:
        o.append(str(i)+'\tbase\t'+y); o.append(str(i)+'\thead\t'+x)
    open(W+out,'w').write('\n'.join(o)+'\n')
    return rows,la,lb
r1,la,lb=diff('places-head.tsv','places-base.tsv','places-differ-base.tsv','/tmp/next/zz-places.test.ts','(b) the places of the pick-up messages at every tick of the whole take and at the state of each row under views that names a state, the head against the base of the batch')
r2,ca,cb=diff('control-head.tsv','control-base.tsv','control-differ-base.tsv','/tmp/next/zz-control.test.ts','CONTROL for (b): at the start of every unit preset where a hand holds a thing, each hand lets its thing go; the things and words when the dropped words show; the head against the base of the batch')
print('places differing', len(r1), 'of head', len(la)-1, 'base', len(lb)-1, '| control differing', len(r2), 'of head', len(ca)-1, 'base', len(cb)-1)
print('tails head:', [x for x in la if x.startswith('# ')][:2]); print('tails base:', [x for x in lb if x.startswith('# ')][:2])
for i,x,y in r2[:20]:
    fx=x.split('\t'); fy=y.split('\t')
    print(i, fx[:4], 'base', fy[6:7], 'head', fx[6:7])
